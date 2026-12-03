# RAMSES Schedule Card

A **zero-dependency** Home Assistant Lovelace card for **Honeywell Evohome / RAMSES-II** heating and hot water schedules via [`ramses_cc`](https://github.com/ramses-rf/ramses_cc).

## Features

- **Two Modes in One Card:**
  - **🧩 HA Overlay** *(default)*: Keeps your resilient Evohome controller 7-day schedule read-only as the baseline and overlays **Home Assistant Local Calendar** schedules on a dual 24h timeline — with full **Google Calendar / RFC-5545 Custom Recurrence** (Does not repeat, Daily, Weekly, Monthly, Yearly, Every *N* days/weeks/months/years, weekday picker, End date / Occurrence count).
  - **⇄ Evohome Sync**: Direct two-way editing of your Evohome controller's 7-day flash schedule (`set_zone_schedule` / `set_dhw_schedule`) with Copy Day (Weekdays, Weekends, All Days, individual days), 10-minute snapping, Draft vs Controller diff bar, and Save / Discard.
- **Hot Water (DHW) Temperature Support:** Evohome's native DHW schedule only stores `ON`/`OFF` times; HA Overlays also support **Target Temp** and **Restore Temp at End** (e.g. a fortnightly 60°C Legionella cycle that automatically restores 52°C and returns to Evohome's schedule).
- **Single-Zone or Multi-Zone:** Use one card per zone (`entity:`) or combine multiple zones + Hot Water into a single card with zone tabs (`entities:`).
- **Clash Detection & Smart Mode-Switch Dialog:** Flags HA overlays that overlap Evohome switchpoints and offers to merge compatible weekly overlays into Evohome when switching to Sync mode.
- **i18n & Units:** Built-in English, Dutch, German, and French (`en`, `nl`, `de`, `fr`) + automatic `°C` / `°F` conversion.
- **Zero Runtime Dependencies:** Pure vanilla Web Component (`ramses-schedule-card.js`) + HA's built-in Local Calendar.

---

## Installation (HACS)

1. In Home Assistant, open **HACS → Frontend → ⋮ → Custom repositories**.
2. Add `https://github.com/scubadam/ramses-schedule-card` with category **Dashboard** (Lovelace).
3. Install **RAMSES Schedule Card** and reload your browser.

### Optional: Enable HA Overlay Mode (Local Calendar + 1-Click Blueprint)

1. Add Home Assistant's built-in **Local Calendar** integration (**Settings → Devices & Services → Add Integration → Local Calendar**), e.g. named `Evohome Schedules` (`calendar.evohome_schedules`).
2. Import the single generic runner Blueprint (handles unlimited heating zones + hot water):

[![Open your Home Assistant instance and show the blueprint import dialog.](https://my.home-assistant.io/badges/blueprint_import.svg)](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2Fscubadam%2Framses-schedule-card%2Fblob%2Fmain%2Fblueprints%2Fautomation%2Framses_calendar_overlay_runner.yaml)

3. Create one automation from the Blueprint pointing to `calendar.evohome_schedules`.

---

## Dashboard Configuration

### Single Zone
```yaml
type: custom:ramses-schedule-card
entity: climate.living_room
title: Living Room Schedule
calendar_entity: calendar.evohome_schedules
runner_entity: automation.ramses_calendar_overlay_runner
mode: overlay # overlay | sync
```

### Hot Water (DHW)
```yaml
type: custom:ramses-schedule-card
entity: water_heater.stored_hw
title: Hot Water Schedule
calendar_entity: calendar.evohome_schedules
runner_entity: automation.ramses_calendar_overlay_runner
```

### Multi-Zone (Single Card with Zone Tabs)
```yaml
type: custom:ramses-schedule-card
entities:
  - entity: climate.living_room
    name: Living Room
  - entity: climate.bedroom
    name: Bedroom
  - entity: water_heater.stored_hw
    name: Hot Water
calendar_entity: calendar.evohome_schedules
runner_entity: automation.ramses_calendar_overlay_runner
```

---

## Local Development & Contributing

Open this repository in **VS Code Dev Containers** or **GitHub Codespaces** (`.devcontainer/devcontainer.json`), or run locally with Node 22+ and Python 3.12+:

```bash
# JavaScript unit & component tests + lint
npm install
npm test
npm run lint

# Blueprint tests
pip install -r requirements-test.txt
pytest -v tests/test_blueprint.py

# Live browser preview with mock Evohome + Calendar data (no hardware needed)
npx serve .
# Open http://localhost:3000/preview/
```

## License

MIT
