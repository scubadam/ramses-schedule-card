<p align="center">
  <img src="docs/images/logo.png" width="260" alt="RAMSES Schedule Card — Evohome · RAMSES-II · Home Assistant">
</p>

# RAMSES Schedule Card

[![hacs_badge](https://img.shields.io/badge/HACS-Default-41BDF5.svg)](https://github.com/hacs/integration)

A **zero-dependency** Home Assistant Lovelace card for **Honeywell Evohome / RAMSES-II** heating and hot water schedules via [`ramses_cc`](https://github.com/ramses-rf/ramses_cc).

## Screenshots

| Heating Schedule | Hot Water + Fortnightly Legionella Overlay |
| :---: | :---: |
| ![Heating Schedule](docs/images/heating-schedule.png) | ![Hot Water Schedule with Legionella Overlay](docs/images/hot-water-overlay.png) |

| Google Calendar-Style Custom Recurrence | Smart Mode-Switch Warning |
| :---: | :---: |
| ![Custom Recurrence](docs/images/custom-recurrence.png) | ![Mode-Switch Dialog](docs/images/mode-switch-dialog.png) |

| Multi-Zone HA Overlay Form | Shared Multi-Zone Schedule |
| :---: | :---: |
| ![Multi-Zone HA Overlay Form](docs/images/multi-zone-overlay-form.png) | ![Shared Multi-Zone Schedule](docs/images/multi-zone-schedule.png) |

## Features

- **Two Modes in One Card:**
  - **🧩 HA Overlay** *(default)*: Keeps your resilient Evohome controller 7-day schedule read-only as the baseline and overlays **Home Assistant Local Calendar** schedules on a dual 24h timeline — with full **Google Calendar / RFC-5545 Custom Recurrence** (Does not repeat, Daily, Weekly, Monthly, Yearly, Every *N* days/weeks/months/years, weekday picker, End date / Occurrence count).
  - **⇄ Evohome Sync**: Direct two-way editing of your Evohome controller's 7-day flash schedule (`set_zone_schedule` / `set_dhw_schedule`) with Copy Day (Weekdays, Weekends, All Days, individual days), 10-minute snapping, Draft vs Controller diff bar, and Save / Discard.
- **Hot Water (DHW) Temperature Support:** Evohome's native DHW schedule only stores `ON`/`OFF` times; HA Overlays also support **Target Temp** and **Restore Temp at End** (e.g. a fortnightly 60°C Legionella cycle that automatically restores 52°C and returns to Evohome's schedule).
- **Single-Zone or Multi-Zone:** Use one card per zone (`entity:`) or combine multiple zones + Hot Water into a single card with zone tabs (`entities:`), including **multi-zone HA Overlays** (apply one shared setpoint overlay across selected or all heating zones with live cross-zone clash warnings).
- **Resilient RF Handling:** Cross-card RF request queuing & backoff in the UI (`rf_retries`), plus configurable exponential backoff retries, multi-zone RF pacing, and failure notifications in the runner Blueprint.
- **Clash Detection & Smart Mode-Switch Dialog:** Flags HA overlays that overlap Evohome switchpoints and offers to merge compatible weekly overlays into Evohome when switching to Sync mode.
- **i18n & Units:** Built-in English, Dutch, German, and French (`en`, `nl`, `de`, `fr`) + automatic `°C` / `°F` conversion.
- **Zero Runtime Dependencies:** Pure vanilla Web Component (`ramses-schedule-card.js`) + HA's built-in Local Calendar.

---

## Installation (HACS)

1. In Home Assistant, open **HACS** and search for **RAMSES Schedule Card**.
2. Click **Download**, then reload your browser.

*(If it does not appear in your HACS catalog yet, you can add `https://github.com/scubadam/ramses-schedule-card` via **HACS → ⋮ → Custom repositories** with category **Dashboard**.)*

### Optional: Enable HA Overlay Mode (Local Calendar + 1-Click Blueprint)

1. Add Home Assistant's built-in **Local Calendar** integration (**Settings → Devices & Services → Add Integration → Local Calendar**), e.g. named `Evohome Schedules` (`calendar.evohome_schedules`).
2. Import the single generic runner Blueprint (handles unlimited heating zones + hot water):

[![Open your Home Assistant instance and show the blueprint import dialog.](https://my.home-assistant.io/badges/blueprint_import.svg)](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2Fscubadam%2Framses-schedule-card%2Fblob%2Fmain%2Fblueprints%2Fautomation%2Framses_calendar_overlay_runner.yaml)

3. Create one automation from the Blueprint pointing to `calendar.evohome_schedules` (optional Blueprint inputs let you tune RF retry count, exponential backoff, confirmation timeout, multi-zone RF pacing, and failure notifications).
4. **Upgrading:** HACS updates the card automatically, while Blueprints are updated via **Settings → Automations & Scenes → Blueprints → ⋮ → Re-import blueprint**.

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

### Linking Your `ramses_cc` Entities & Configuration Reference

1. Find your zone and hot water entity IDs under **Settings → Devices & Services → RAMSES RF → Entities**:
   - **Heating zones:** `climate.<controller>_<zone>` (e.g. `climate.controller_01_190681_living_room`)
   - **Hot water (DHW):** `water_heater.stored_hw`
   - Do **not** point the card at the top-level controller entity (`climate.controller_01_xxxxxx`) — schedules belong to individual zones and DHW.
2. Put that entity ID in `entity:` (or list multiple under `entities:`). If you use HA Overlay mode, set `calendar_entity:` to your Local Calendar (e.g. `calendar.evohome_schedules`) and `runner_entity:` to the automation created from our Blueprint.

| Option | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `entity` | `string` | *(required unless `entities` set)* | Single `ramses_cc` `climate.*` or `water_heater.*` entity ID. |
| `entities` | `list` | — | Optional list of entities (strings or `{ entity, name }`) to switch zones inside one card. |
| `title` | `string` | Entity friendly name | Custom card header title. |
| `mode` | `overlay` \| `sync` | `overlay` | Initial mode (`overlay` = Evohome read-only + HA calendar overlays; `sync` = direct Evohome edit). |
| `calendar_entity` | `string` | `calendar.evohome_schedules` | Local Calendar entity storing HA overlays. |
| `runner_entity` | `string` | `automation.ramses_calendar_overlay_runner` | Blueprint automation entity (enables the Pause/Active pill & Mode-Switch pause). |
| `language` | `en` \| `nl` \| `de` \| `fr` | Auto (`hass.locale.language`) | UI language override (falls back to English). |
| `temperature_unit` | `°C` \| `°F` | Auto (`hass.config.unit_system`) | Display unit override. Evohome & calendar storage always use `°C` internally for consistency. |
| `time_step` | `number` | `10` | Switchpoint time snap in minutes (Evohome uses 10-minute increments). |
| `max_switchpoints` | `number` | `6` | Maximum switchpoints per day in Evohome Sync mode. |
| `min_temp` / `max_temp` / `temp_step` | `number` | From entity attributes | Optional setpoint limits and stepper increment (`°C`). |
| `rf_retries` | `number` | `2` | Automatic retries (with 2s backoff) on transient `ramses_cc` RF fragment/timeout errors. Set `0` to disable. |

### Companion Card: Quick Boost (`custom:ramses-boost-card`)

Bundled in the same HACS plugin — gives you 1-tap timed heating or hot water boosts (`temporary_override` with `duration`), inline boost temperature adjustment, live override end-time banner, and 1-tap **Resume Schedule** (`reset_zone_mode` / `reset_dhw_mode`):

```yaml
type: custom:ramses-boost-card
entity: climate.living_room # or water_heater.stored_hw, or entities: [...]
title: Living Room Boost
boost_temp: 22.0
durations: [30, 60, 120] # minutes
show_temp_control: true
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
