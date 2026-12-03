import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  timeToMinutes,
  minutesToTime,
  snapMinutes,
  parseRrule,
  buildRrule,
  formatRruleBadge,
  formatDurationLabel,
  RamsesScheduleCard,
  RamsesBoostCard,
  I18N,
} from "../ramses-schedule-card.js";

function makeWeekSchedule(sps) {
  return Array.from({ length: 7 }, (_, i) => ({
    day_of_week: i,
    switchpoints: sps.map((s) => ({ ...s })),
  }));
}

function makeMockHass({ climateSchedule, dhwSchedule, calEvents = [] } = {}) {
  return {
    language: "en",
    locale: { language: "en" },
    config: { unit_system: { temperature: "°C" } },
    states: {
      "climate.living_room": {
        entity_id: "climate.living_room",
        state: "heat",
        attributes: {
          friendly_name: "Living Room",
          current_temperature: 19.5,
          temperature: 20.0,
          min_temp: 5,
          max_temp: 35,
          target_temp_step: 0.5,
          schedule:
            climateSchedule ||
            makeWeekSchedule([
              { time_of_day: "07:00", heat_setpoint: 20.0 },
              { time_of_day: "22:00", heat_setpoint: 17.0 },
            ]),
        },
      },
      "climate.bedroom": {
        entity_id: "climate.bedroom",
        state: "heat",
        attributes: {
          friendly_name: "Bedroom",
          current_temperature: 18.0,
          temperature: 18.0,
          schedule: makeWeekSchedule([
            { time_of_day: "07:30", heat_setpoint: 19.0 },
            { time_of_day: "21:30", heat_setpoint: 16.0 },
          ]),
        },
      },
      "water_heater.stored_hw": {
        entity_id: "water_heater.stored_hw",
        state: "auto",
        attributes: {
          friendly_name: "Stored HW",
          current_temperature: 53.5,
          min_temp: 35,
          max_temp: 85,
          schedule:
            dhwSchedule ||
            makeWeekSchedule([
              { time_of_day: "07:30", enabled: true },
              { time_of_day: "08:00", enabled: false },
              { time_of_day: "19:30", enabled: true },
              { time_of_day: "20:20", enabled: false },
            ]),
        },
      },
      "calendar.evohome_schedules": {
        entity_id: "calendar.evohome_schedules",
        state: "off",
        last_updated: "2026-12-03T16:00:00Z",
        attributes: { friendly_name: "Evohome Schedules" },
      },
      "automation.ramses_calendar_overlay_runner": {
        entity_id: "automation.ramses_calendar_overlay_runner",
        state: "on",
        attributes: { friendly_name: "RAMSES Calendar Overlay Runner" },
      },
    },
    callService: vi.fn().mockResolvedValue({}),
    callWS: vi.fn().mockResolvedValue({}),
    callApi: vi.fn().mockResolvedValue(calEvents),
  };
}

describe("Pure utility functions", () => {
  it("converts times and snaps to step cleanly", () => {
    expect(timeToMinutes("07:30")).toBe(450);
    expect(minutesToTime(450)).toBe("07:30");
    expect(minutesToTime(1440)).toBe("24:00");
    expect(snapMinutes(454, 10)).toBe(450);
    expect(snapMinutes(456, 10)).toBe(460);
  });

  it("parses and builds RFC-5545 RRULE strings", () => {
    const parsed = parseRrule("FREQ=WEEKLY;INTERVAL=2;BYDAY=TH;COUNT=10");
    expect(parsed).toEqual({
      freq: "WEEKLY",
      interval: 2,
      byday: [3],
      until: "",
      count: 10,
    });

    const built = buildRrule({
      recPreset: "custom",
      customUnit: "WEEKLY",
      customInterval: 2,
      days: new Set([3]),
      endsMode: "after",
      endsCount: 10,
    });
    expect(built).toBe("FREQ=WEEKLY;INTERVAL=2;BYDAY=TH;COUNT=10");

    expect(
      buildRrule({ recPreset: "none", days: new Set([0]) })
    ).toBeNull();

    expect(
      buildRrule({
        recPreset: "custom",
        customUnit: "MONTHLY",
        customInterval: 1,
        endsMode: "on",
        endsDate: "2027-01-02",
      })
    ).toBe("FREQ=MONTHLY;UNTIL=20270102T235959Z");
  });

  it("formats human-readable recurrence badges", () => {
    const t = (k) => I18N.en[k];
    expect(formatRruleBadge(null, t)).toBe("Once");
    expect(formatRruleBadge("FREQ=DAILY", t)).toBe("Daily");
    expect(formatRruleBadge("FREQ=WEEKLY;INTERVAL=2;BYDAY=TH", t)).toBe("Every 2w");
    expect(formatRruleBadge("FREQ=MONTHLY;COUNT=6", t)).toBe("Monthly · 6x");
  });
});

describe("RamsesScheduleCard component integration", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
  });

  it("renders heating schedule and saves edits in Evohome Sync mode", async () => {
    const card = new RamsesScheduleCard();
    document.body.appendChild(card);
    card.setConfig({ entity: "climate.living_room", mode: "sync" });
    const hass = makeMockHass();
    card.hass = hass;

    // Increment first switchpoint temperature by +0.5°C
    const incBtn = card.shadowRoot.querySelector('[data-temp-inc="0"]');
    expect(incBtn).toBeTruthy();
    incBtn.click();

    const saveBtn = card.shadowRoot.getElementById("btn-save");
    expect(saveBtn).toBeTruthy();
    saveBtn.click();

    expect(hass.callService).toHaveBeenCalledWith(
      "ramses_cc",
      "set_zone_schedule",
      expect.objectContaining({ entity_id: "climate.living_room" })
    );
  });

  it("supports multi-zone switching via entities config", () => {
    const card = new RamsesScheduleCard();
    document.body.appendChild(card);
    card.setConfig({
      entities: ["climate.living_room", "climate.bedroom", "water_heater.stored_hw"],
    });
    card.hass = makeMockHass();

    const zoneBtns = card.shadowRoot.querySelectorAll("[data-zone]");
    expect(zoneBtns.length).toBe(3);

    zoneBtns[2].click();
    expect(card._activeEntity).toBe("water_heater.stored_hw");
    expect(card._isDhw()).toBe(true);
  });

  it("creates a fortnightly DHW calendar overlay with target & restore temp", async () => {
    const card = new RamsesScheduleCard();
    document.body.appendChild(card);
    card.setConfig({
      entity: "water_heater.stored_hw",
      calendar_entity: "calendar.evohome_schedules",
      mode: "overlay",
    });
    const hass = makeMockHass();
    card.hass = hass;

    card.shadowRoot.getElementById("btn-add-ov-toggle").click();
    card._overlayForm.name = "Legionella 60°C";
    card._overlayForm.startDate = "2026-12-03";
    card._overlayForm.start = "20:30";
    card._overlayForm.stop = "22:00";
    card._overlayForm.dhwTempC = 60;
    card._overlayForm.restoreDhwTempC = 52;
    card._overlayForm.recPreset = "custom";
    card._overlayForm.customInterval = 2;
    card._overlayForm.customUnit = "WEEKLY";
    card._overlayForm.days = new Set([3]);

    await card._submitOverlayForm();

    expect(hass.callWS).toHaveBeenCalledWith({
      type: "calendar/event/create",
      entity_id: "calendar.evohome_schedules",
      event: {
        summary: "Legionella 60°C",
        description: JSON.stringify({
          entity: "water_heater.stored_hw",
          mode: "on",
          temp: 60,
          restore_temp: 52,
        }),
        dtstart: "2026-12-03T20:30:00",
        dtend: "2026-12-03T22:00:00",
        rrule: "FREQ=WEEKLY;INTERVAL=2;BYDAY=TH",
      },
    });
  });

  it("hides DHW temperature inputs when OFF mode is selected", () => {
    const card = new RamsesScheduleCard();
    document.body.appendChild(card);
    card.setConfig({ entity: "water_heater.stored_hw", mode: "overlay" });
    card.hass = makeMockHass();

    card.shadowRoot.getElementById("btn-add-ov-toggle").click();
    expect(card.shadowRoot.getElementById("ov-use-temp")).toBeTruthy();

    card.shadowRoot.querySelector('[data-ov-dhw="off"]').click();
    expect(card.shadowRoot.getElementById("ov-use-temp")).toBeNull();
  });
});

describe("RamsesBoostCard component integration", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
  });

  it("formats duration labels cleanly", () => {
    expect(formatDurationLabel(30)).toBe("30m");
    expect(formatDurationLabel(60)).toBe("1h");
    expect(formatDurationLabel(90)).toBe("1h 30m");
    expect(formatDurationLabel(120)).toBe("2h");
  });

  it("triggers timed heating boost and Resume Schedule", async () => {
    const card = new RamsesBoostCard();
    document.body.appendChild(card);
    card.setConfig({
      entity: "climate.living_room",
      boost_temp: 24.0,
      durations: [60, 120],
    });
    const hass = makeMockHass();
    card.hass = hass;

    // Step boost temp up to 24.5°C
    card.shadowRoot.getElementById("b-inc").click();
    expect(card._boostTempC).toBe(24.5);

    // Click 1h boost button
    card.shadowRoot.querySelector('[data-boost-min="60"]').click();
    expect(hass.callService).toHaveBeenCalledWith("ramses_cc", "set_zone_mode", {
      entity_id: "climate.living_room",
      mode: "temporary_override",
      setpoint: 24.5,
      duration: { minutes: 60 },
    });

    // Wait for busy flag to clear then click Resume Schedule
    await Promise.resolve();
    card.shadowRoot.getElementById("b-resume").click();
    expect(hass.callService).toHaveBeenCalledWith("ramses_cc", "reset_zone_mode", {
      entity_id: "climate.living_room",
    });
  });

  it("triggers timed DHW boost and displays override banner", async () => {
    const card = new RamsesBoostCard();
    document.body.appendChild(card);
    card.setConfig({
      entity: "water_heater.stored_hw",
      durations: [60],
    });
    const hass = makeMockHass();
    hass.states["water_heater.stored_hw"].attributes.mode = {
      mode: "temporary_override",
      active: true,
      until: "2026-12-03T18:30:00",
    };
    card.hass = hass;

    expect(card.shadowRoot.querySelector(".ov-bar.active").textContent).toContain("18:30");

    card.shadowRoot.querySelector('[data-boost-min="60"]').click();
    expect(hass.callService).toHaveBeenCalledWith("ramses_cc", "set_dhw_mode", {
      entity_id: "water_heater.stored_hw",
      mode: "temporary_override",
      active: true,
      duration: { minutes: 60 },
    });
  });
});
