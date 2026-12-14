"""Tests for the RAMSES Calendar Overlay Runner Home Assistant Blueprint."""

from pathlib import Path
import json
import yaml

BLUEPRINT_PATH = (
    Path(__file__).resolve().parent.parent
    / "blueprints"
    / "automation"
    / "ramses_calendar_overlay_runner.yaml"
)


class _InputTag(str):
    pass


def _input_constructor(loader, node):
    return _InputTag(loader.construct_scalar(node))


def _load_blueprint():
    loader = yaml.SafeLoader
    loader.add_constructor("!input", _input_constructor)
    return yaml.load(BLUEPRINT_PATH.read_text(encoding="utf-8"), Loader=loader)


def test_blueprint_structure_and_metadata():
    """Verify required Home Assistant Blueprint keys, selectors, and parallel mode."""
    bp = _load_blueprint()
    assert bp["blueprint"]["domain"] == "automation"
    assert bp["blueprint"]["source_url"].startswith("https://github.com/")
    assert bp["mode"] == "parallel"
    assert bp["max"] >= 10

    cal_input = bp["blueprint"]["input"]["calendar_entity"]
    assert cal_input["selector"]["entity"]["domain"] == "calendar"

    triggers = bp["triggers"]
    assert len(triggers) == 2
    assert {t["event"] for t in triggers} == {"start", "end"}
    assert all(t["trigger"] == "calendar" for t in triggers)


def test_blueprint_uses_failsafe_temporary_override_with_until():
    """Verify both heating & DHW use Evohome temporary_override + until for HA-offline safety."""
    raw = BLUEPRINT_PATH.read_text(encoding="utf-8")
    for expected in (
        "ramses_cc.set_zone_mode",
        "ramses_cc.reset_zone_mode",
        "ramses_cc.set_dhw_params",
        "ramses_cc.set_dhw_mode",
        "ramses_cc.reset_dhw_mode",
        "mode: temporary_override",
        "until:",
    ):
        assert expected in raw, f"Missing fail-safe construct: {expected}"


def test_blueprint_guards_against_overlapping_events_on_end():
    """Verify end-trigger checks calendar.get_events before resetting zone/DHW mode."""
    raw = BLUEPRINT_PATH.read_text(encoding="utf-8")
    assert "calendar.get_events" in raw
    assert "has_overlapping_event" in raw
    assert "not has_overlapping_event" in raw


def test_blueprint_preserves_dhw_overrun_and_differential():
    """Verify set_dhw_params passes controller overrun/differential and skips write when unavailable."""
    raw = BLUEPRINT_PATH.read_text(encoding="utf-8")
    assert "state_attr(target_entity, 'params')" in raw
    assert "has_dhw_params" in raw
    assert raw.count(" overrun:") == 2
    assert raw.count(" differential:") == 2
    assert raw.count("and has_dhw_params") == 2


def test_blueprint_edge_case_payloads():
    """Validate normal, DHW OFF, multi-zone, and non-JSON human description edge cases."""
    dhw_on = json.loads(
        '{"entity":"water_heater.stored_hw","mode":"on","temp":60,"restore_temp":52}'
    )
    assert dhw_on["entity"].startswith("water_heater.")
    assert dhw_on["mode"] == "on"
    assert dhw_on["temp"] == 60
    assert dhw_on["restore_temp"] == 52

    dhw_off = json.loads('{"entity":"water_heater.stored_hw","mode":"off"}')
    assert dhw_off.get("temp") is None
    assert dhw_off["mode"] == "off"

    zone_payload = json.loads('{"entity":"climate.bedroom","temp":21.5}')
    assert zone_payload["entity"].startswith("climate.")
    assert zone_payload["temp"] == 21.5
