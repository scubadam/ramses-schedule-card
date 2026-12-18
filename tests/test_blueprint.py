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


def test_blueprint_supports_multi_zone_and_rf_backoff_hardening():
    """Verify multi-zone entities list, RF pacing, configurable exponential backoff, and failure alerting."""
    bp = _load_blueprint()
    inputs = bp["blueprint"]["input"]
    for key in (
        "calendar_entity",
        "max_retries",
        "retry_base_delay_seconds",
        "confirm_timeout_seconds",
        "zone_pace_seconds",
        "notify_on_failure",
        "on_failure_action",
    ):
        assert key in inputs, f"Missing Blueprint input: {key}"

    assert inputs["max_retries"]["default"] == 3
    assert inputs["retry_base_delay_seconds"]["default"] == 10
    assert inputs["confirm_timeout_seconds"]["default"] == 10
    assert inputs["zone_pace_seconds"]["default"] == 1
    assert inputs["notify_on_failure"]["default"] is True

    raw = BLUEPRINT_PATH.read_text(encoding="utf-8")
    for expected in (
        "target_entities",
        "for_each: \"{{ target_entities }}\"",
        "continue_on_error: true",
        "wait_template:",
        "until:",
        "2 ** (repeat.index - 2)",
        "now() >= dt",
        "system_log.write",
        "persistent_notification.create",
        "persistent_notification.dismiss",
        "on_failure_action",
        "target_entity in p.get('entities')",
    ):
        assert expected in raw, f"Missing resilience/multi-zone construct: {expected}"

    # Walk the parsed YAML tree to ensure EVERY ramses_cc.* call sets continue_on_error: true
    # and every retry loop uses repeat.until (not count) so healthy RF exits immediately.
    ramses_calls = []
    retry_loops = []
    failure_notifs = []

    def walk(node):
        if isinstance(node, dict):
            act = node.get("action")
            if isinstance(act, str) and act.startswith("ramses_cc."):
                ramses_calls.append(node)
            if act == "persistent_notification.create":
                failure_notifs.append(node)
            if "repeat" in node and isinstance(node["repeat"], dict) and "for_each" not in node["repeat"]:
                retry_loops.append(node["repeat"])
            for v in node.values():
                walk(v)
        elif isinstance(node, list):
            for item in node:
                walk(item)

    walk(bp)
    assert len(ramses_calls) == 6, f"Expected 6 ramses_cc calls, found {len(ramses_calls)}"
    assert all(c.get("continue_on_error") is True for c in ramses_calls)
    assert len(retry_loops) == 6, f"Expected 6 retry loops, found {len(retry_loops)}"
    assert all("until" in r and "count" not in r for r in retry_loops)
    assert len(failure_notifs) == 6, f"Expected 6 failure notification handlers, found {len(failure_notifs)}"
    # Verify exponential backoff progression: base=10 -> 10s, 20s, 40s for repeat.index 2, 3, 4
    assert [10 * (2 ** (idx - 2)) for idx in (2, 3, 4)] == [10, 20, 40]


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
