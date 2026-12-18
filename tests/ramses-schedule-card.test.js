import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  parseOverlayTargets,
  entityTempToC,
  timeToMinutes,
  minutesToTime,
  snapMinutes,
  parseRrule,
  buildRrule,
  formatRruleBadge,
  formatDurationLabel,
  isTransientRfError,
  enqueueRfTask,
  callRfWithRetry,
  _resetRfQueueForTest,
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
    _resetRfQueueForTest();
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

  it("retries transient RF fragment fetch errors on pull and succeeds", async () => {
    const card = new RamsesScheduleCard();
    document.body.appendChild(card);
    card.setConfig({ entity: "climate.living_room" });
    card._rfConfig = { maxAttempts: 3, retryDelayMs: 5, cooldownMs: 0, postPullDelayMs: 0 };
    const hass = makeMockHass();
    hass.callService
      .mockRejectedValueOnce(new Error("Failed to get zone schedule: Exceeded max fragment fetch attempts for zone 02"))
      .mockRejectedValueOnce(new Error("Failed to get zone schedule: Exceeded max fragment fetch attempts for zone 02"))
      .mockResolvedValueOnce({});
    card.hass = hass;

    await card._pullFromController();

    expect(hass.callService).toHaveBeenCalledTimes(3);
    expect(hass.callService).toHaveBeenCalledWith("ramses_cc", "get_zone_schedule", {
      entity_id: "climate.living_room",
    });
    expect(card._busy).toBeNull();
    expect(card._statusMsg).toEqual({
      type: "ok",
      text: I18N.en.pulledOk,
    });
  });

  it("surfaces a clear RF retry error when all fragment fetch attempts fail", async () => {
    const card = new RamsesScheduleCard();
    document.body.appendChild(card);
    card.setConfig({ entity: "climate.living_room" });
    card._rfConfig = { maxAttempts: 3, retryDelayMs: 5, cooldownMs: 0, postPullDelayMs: 0 };
    const hass = makeMockHass();
    hass.callService.mockRejectedValue(
      new Error("Failed to get zone schedule: Exceeded max fragment fetch attempts for zone 02")
    );
    card.hass = hass;

    await card._pullFromController();

    expect(hass.callService).toHaveBeenCalledTimes(3);
    expect(card._busy).toBeNull();
    expect(card._statusMsg.type).toBe("err");
    expect(card._statusMsg.text).toContain("3 attempt(s)");
    expect(card._statusMsg.text).toContain("Exceeded max fragment fetch attempts for zone 02");
  });

  it("respects rf_retries: 0 to disable automatic retries", async () => {
    const card = new RamsesScheduleCard();
    document.body.appendChild(card);
    card.setConfig({ entity: "climate.living_room", rf_retries: 0 });
    card._rfConfig = { retryDelayMs: 5, cooldownMs: 0, postPullDelayMs: 0 };
    const hass = makeMockHass();
    hass.callService.mockRejectedValue(
      new Error("Failed to get zone schedule: Exceeded max fragment fetch attempts for zone 02")
    );
    card.hass = hass;

    await card._pullFromController();

    expect(hass.callService).toHaveBeenCalledTimes(1);
    expect(card._statusMsg.type).toBe("err");
    expect(card._statusMsg.text).toContain("1 attempt(s)");
  });

  it("does not retry non-RF errors (e.g. missing service)", async () => {
    const card = new RamsesScheduleCard();
    document.body.appendChild(card);
    card.setConfig({ entity: "climate.living_room" });
    card._rfConfig = { maxAttempts: 3, retryDelayMs: 5, cooldownMs: 0, postPullDelayMs: 0 };
    const hass = makeMockHass();
    hass.callService.mockRejectedValue(new Error("Service ramses_cc.get_zone_schedule not found"));
    card.hass = hass;

    await card._pullFromController();

    expect(hass.callService).toHaveBeenCalledTimes(1);
    expect(card._statusMsg).toEqual({
      type: "err",
      text: "Service ramses_cc.get_zone_schedule not found",
    });
  });

  it("serializes concurrent RF pulls across multiple card instances", async () => {
    const events = [];
    let releaseFirst;
    const firstGate = new Promise((r) => {
      releaseFirst = r;
    });

    const card1 = new RamsesScheduleCard();
    const card2 = new RamsesScheduleCard();
    document.body.appendChild(card1);
    document.body.appendChild(card2);
    card1.setConfig({ entity: "climate.living_room" });
    card2.setConfig({ entity: "climate.bedroom" });
    card1._rfConfig = { maxAttempts: 2, retryDelayMs: 5, cooldownMs: 10, postPullDelayMs: 0 };
    card2._rfConfig = { maxAttempts: 2, retryDelayMs: 5, cooldownMs: 10, postPullDelayMs: 0 };

    const hass = makeMockHass();
    hass.callService.mockImplementation(async (_domain, _service, data) => {
      events.push(`start:${data.entity_id}`);
      if (data.entity_id === "climate.living_room") await firstGate;
      events.push(`end:${data.entity_id}`);
      return {};
    });
    card1.hass = hass;
    card2.hass = hass;

    const p1 = card1._pullFromController();
    const p2 = card2._pullFromController();

    // Second card must wait while first card's RF pull is still in flight and show queued status
    expect(events).toEqual(["start:climate.living_room"]);
    expect(card2._statusMsg).toEqual({
      type: "ok",
      text: I18N.en.pullQueued,
    });

    releaseFirst();
    await Promise.all([p1, p2]);

    expect(events).toEqual([
      "start:climate.living_room",
      "end:climate.living_room",
      "start:climate.bedroom",
      "end:climate.bedroom",
    ]);
    expect(card2._statusMsg).toEqual({
      type: "ok",
      text: I18N.en.pulledOk,
    });
  });

  it("ignores stale pull completion when user switches zones mid-pull", async () => {
    let releasePull;
    const pullGate = new Promise((r) => {
      releasePull = r;
    });

    const card = new RamsesScheduleCard();
    document.body.appendChild(card);
    card.setConfig({ entities: ["climate.living_room", "climate.bedroom"] });
    card._rfConfig = { maxAttempts: 2, retryDelayMs: 5, cooldownMs: 0, postPullDelayMs: 0 };
    const hass = makeMockHass();
    hass.callService.mockImplementation(() => pullGate);
    card.hass = hass;

    const pullPromise = card._pullFromController();
    card._selectZone("climate.bedroom");
    expect(card._activeEntity).toBe("climate.bedroom");
    expect(card._busy).toBeNull();

    releasePull();
    await pullPromise;

    // Stale pull for living_room must not display pulledOk on bedroom
    expect(card._activeEntity).toBe("climate.bedroom");
    expect(card._statusMsg).toBeNull();
  });

  it("retries transient RF errors on schedule save and succeeds", async () => {
    const card = new RamsesScheduleCard();
    document.body.appendChild(card);
    card.setConfig({ entity: "climate.living_room", mode: "sync" });
    card._rfConfig = { maxAttempts: 3, retryDelayMs: 5, cooldownMs: 0, postPullDelayMs: 0 };
    const hass = makeMockHass();
    hass.callService
      .mockRejectedValueOnce(new Error("Failed to set zone schedule: Exceeded max fragment fetch attempts for zone 02"))
      .mockResolvedValueOnce({});
    card.hass = hass;

    card.shadowRoot.querySelector('[data-temp-inc="0"]').click();
    await card._saveToController();

    expect(hass.callService).toHaveBeenCalledTimes(2);
    expect(hass.callService).toHaveBeenCalledWith(
      "ramses_cc",
      "set_zone_schedule",
      expect.objectContaining({ entity_id: "climate.living_room" })
    );
    expect(card._busy).toBeNull();
    expect(card._statusMsg).toEqual({
      type: "ok",
      text: I18N.en.savedOk,
    });
  });

  it("handles Fahrenheit HA installations without double conversion or broken min/max limits", () => {
    const card = new RamsesScheduleCard();
    document.body.appendChild(card);
    card.setConfig({ entity: "climate.living_room", mode: "sync" });
    const hass = makeMockHass();
    hass.config.unit_system.temperature = "°F";
    hass.states["climate.living_room"].attributes.current_temperature = 68.0;
    hass.states["climate.living_room"].attributes.temperature = 70.0;
    hass.states["climate.living_room"].attributes.min_temp = 41.0;
    hass.states["climate.living_room"].attributes.max_temp = 95.0;
    card.hass = hass;

    // 68°F -> 70°F must not be double-converted to 154.4°F
    expect(card.shadowRoot.querySelector(".meta-pill").textContent).toBe("68.0°F → 70.0°F");
    expect(card._minTempC()).toBe(5);
    expect(card._maxTempC()).toBe(35);

    // Subsequent hass update (_updateHeaderMeta fast path) must also avoid double conversion
    hass.states["climate.living_room"].attributes.current_temperature = 72.0;
    card.hass = hass;
    expect(card.shadowRoot.querySelector(".meta-pill").textContent).toBe("72.0°F → 70.0°F");

    // Display override to °C on a °F HA install converts 72°F -> 22.2°C cleanly
    card.setConfig({ entity: "climate.living_room", mode: "sync", temperature_unit: "°C" });
    card.hass = hass;
    expect(card.shadowRoot.querySelector(".meta-pill").textContent).toBe("22.2°C → 21.1°C");
    expect(card._minTempC()).toBe(5);
    expect(card._maxTempC()).toBe(35);

    // Stepping +0.5°C on a 20.0°C switchpoint must yield 20.5°C, not clamp to 41°C
    card.shadowRoot.querySelector('[data-temp-inc="0"]').click();
    expect(card._draftSchedule[card._selectedDay].switchpoints[0].heat_setpoint).toBe(20.5);
  });

  it("prefills DHW overlay target and restore temp from params.config.setpoint", () => {
    const card = new RamsesScheduleCard();
    document.body.appendChild(card);
    card.setConfig({ entity: "water_heater.stored_hw", mode: "overlay" });
    const hass = makeMockHass();
    hass.states["water_heater.stored_hw"].attributes.params = {
      config: { setpoint: 55.0, overrun: 0, differential: 9.0 },
    };
    card.hass = hass;

    card.shadowRoot.getElementById("btn-add-ov-toggle").click();
    expect(card._overlayForm.dhwTempC).toBe(55);
    expect(card._overlayForm.restoreDhwTempC).toBe(55);
  });

  it("escapes schedule time_of_day attribute in Sync mode innerHTML", () => {
    const card = new RamsesScheduleCard();
    document.body.appendChild(card);
    card.setConfig({ entity: "climate.living_room", mode: "sync" });
    const hass = makeMockHass({
      climateSchedule: makeWeekSchedule([
        { time_of_day: '07:00" onmouseover="alert(1)', heat_setpoint: 20.0 },
      ]),
    });
    card.hass = hass;

    const input = card.shadowRoot.querySelector('input[data-time-idx="0"]');
    expect(input).toBeTruthy();
    expect(input.getAttribute("onmouseover")).toBeNull();
  });

  it("creates, renders, warns on clashes, and edits multi-zone HA overlays", async () => {
    expect(parseOverlayTargets({ entity: "climate.living_room" })).toEqual(["climate.living_room"]);
    expect(parseOverlayTargets({ entities: ["climate.living_room", "climate.bedroom", "climate.living_room"] })).toEqual([
      "climate.living_room",
      "climate.bedroom",
    ]);
    expect(parseOverlayTargets({})).toEqual([]);

    const card = new RamsesScheduleCard();
    document.body.appendChild(card);
    card.setConfig({
      entities: ["climate.living_room", "climate.bedroom", "water_heater.stored_hw"],
      calendar_entity: "calendar.evohome_schedules",
      mode: "overlay",
    });
    const hass = makeMockHass();
    card.hass = hass;

    // Open Add Overlay form: heating zones picker appears, DHW excluded
    card.shadowRoot.getElementById("btn-add-ov-toggle").click();
    const zoneChips = [...card.shadowRoot.querySelectorAll("[data-ov-zone]")].map((el) => el.dataset.ovZone);
    expect(zoneChips).toEqual(["climate.living_room", "climate.bedroom"]);

    // Click "All zones" and set 20:00–22:00 (overlaps Bedroom's 21:30 Evohome switchpoint)
    card.shadowRoot.getElementById("ov-zones-all").click();
    card._overlayForm.name = "WFH Warmth";
    card._overlayForm.startDate = "2026-12-17";
    card._overlayForm.start = "20:00";
    card._overlayForm.stop = "22:00";
    card._overlayForm.tempC = 21.0;
    card._overlayForm.recPreset = "weekly";
    card._overlayForm.days = new Set([3]);
    card._render();

    expect(card.shadowRoot.querySelector(".clash-warn").textContent).toContain("Bedroom");
    expect(card.shadowRoot.querySelector(".clash-warn").textContent).toContain("21:30");
    expect(card.shadowRoot.querySelector(".hint-note").textContent).toContain("Re-import");

    await card._submitOverlayForm();
    expect(hass.callWS).toHaveBeenCalledWith({
      type: "calendar/event/create",
      entity_id: "calendar.evohome_schedules",
      event: {
        summary: "WFH Warmth",
        description: JSON.stringify({
          entities: ["climate.living_room", "climate.bedroom"],
          temp: 21,
        }),
        dtstart: "2026-12-17T20:00:00",
        dtend: "2026-12-17T22:00:00",
        rrule: "FREQ=WEEKLY;BYDAY=TH",
      },
    });

    // Shared multi-zone event renders on both Living Room and Bedroom with a "2 zones" badge
    const sharedEv = {
      uid: "multi-1",
      summary: "WFH Warmth",
      description: JSON.stringify({ entities: ["climate.living_room", "climate.bedroom"], temp: 21 }),
      start: { dateTime: "2026-12-17T20:00:00" },
      end: { dateTime: "2026-12-17T22:00:00" },
      rrule: "FREQ=WEEKLY;BYDAY=TH",
    };
    card._calendarEvents = [sharedEv];
    card._selectedDay = 3;
    card._render();
    expect(card.shadowRoot.querySelector(".badge.zones").textContent).toBe("2 zones");

    card._selectZone("climate.bedroom");
    expect(card.shadowRoot.querySelector(".badge.zones").textContent).toBe("2 zones");

    // Editing and unchecking Living Room downgrades cleanly to single-zone "entity" format
    hass.callWS.mockClear();
    card._openEditOverlayForm("multi-1");
    card.shadowRoot.querySelector('[data-ov-zone="climate.living_room"]').click();
    await card._submitOverlayForm();
    expect(hass.callWS).toHaveBeenCalledWith(
      expect.objectContaining({
        type: "calendar/event/update",
        uid: "multi-1",
        event: expect.objectContaining({
          description: JSON.stringify({ entity: "climate.bedroom", temp: 21 }),
        }),
      })
    );
  });

  it("deduplicates expanded recurring calendar occurrences when uid/rrule are missing or per-instance", () => {
    const card = new RamsesScheduleCard();
    document.body.appendChild(card);
    card.setConfig({
      entities: ["climate.living_room", "climate.bedroom"],
      calendar_entity: "calendar.evohome_schedules",
      mode: "overlay",
    });
    const hass = makeMockHass();
    card.hass = hass;

    const fridays = [
      "2026-12-18",
      "2026-12-25",
      "2027-01-01",
      "2027-01-08",
      "2027-01-15",
      "2027-01-22",
      "2027-01-29",
    ];
    const desc = JSON.stringify({ entities: ["climate.living_room", "climate.bedroom"], temp: 20 });

    // Case 1: Google Calendar / per-instance UID with rrule: null
    card._calendarEvents = fridays.map((d) => ({
      uid: `gcal123_${d.replace(/-/g, "")}T200000Z`,
      summary: "20.0°C Boost",
      description: desc,
      start: { dateTime: `${d}T20:00:00` },
      end: { dateTime: `${d}T21:00:00` },
      rrule: null,
    }));
    card._selectedDay = 4; // Friday
    card._render();
    expect(card.shadowRoot.querySelectorAll(".ha-row").length).toBe(1);
    expect(card.shadowRoot.querySelector(".badge.rec").textContent).toBe("Weekly");

    // Case 2: CalDAV / missing uid and rrule: null
    card._calendarEvents = fridays.map((d) => ({
      uid: null,
      summary: "20.0°C Boost",
      description: desc,
      start: { dateTime: `${d}T20:00:00` },
      end: { dateTime: `${d}T21:00:00` },
      rrule: null,
    }));
    card._render();
    expect(card.shadowRoot.querySelectorAll(".ha-row").length).toBe(1);
    expect(card.shadowRoot.querySelector(".badge.rec").textContent).toBe("Weekly");

    // Case 3: Genuine single one-off occurrence stays "Once"
    card._calendarEvents = [
      {
        uid: "single-1",
        summary: "One-off Boost",
        description: desc,
        start: { dateTime: "2026-12-18T20:00:00" },
        end: { dateTime: "2026-12-18T21:00:00" },
        rrule: null,
      },
    ];
    card._render();
    expect(card.shadowRoot.querySelectorAll(".ha-row").length).toBe(1);
    expect(card.shadowRoot.querySelector(".badge.rec").textContent).toBe("Once");
  });
});

describe("RF retry & serialization helpers", () => {
  beforeEach(() => {
    _resetRfQueueForTest();
  });

  it("classifies transient RF errors accurately", () => {
    expect(isTransientRfError(new Error("Exceeded max fragment fetch attempts for zone 02"))).toBe(true);
    expect(isTransientRfError(new Error("ProtocolSendFailed: timeout"))).toBe(true);
    expect(isTransientRfError(new Error("Service ramses_cc.get_zone_schedule not found"))).toBe(false);
  });

  it("runs queued RF tasks sequentially even if an earlier task rejects", async () => {
    const order = [];
    const p1 = enqueueRfTask(async () => {
      order.push("t1");
      throw new Error("boom");
    }, 5);
    const p2 = enqueueRfTask(async () => {
      order.push("t2");
      return "ok";
    }, 5);

    await expect(p1).rejects.toThrow("boom");
    await expect(p2).resolves.toBe("ok");
    expect(order).toEqual(["t1", "t2"]);
  });

  it("invokes onRetry callback between transient failures", async () => {
    const retries = [];
    let calls = 0;
    const result = await callRfWithRetry(
      async () => {
        calls += 1;
        if (calls < 2) throw new Error("Exceeded max fragment fetch attempts for zone 03");
        return "loaded";
      },
      {
        maxAttempts: 3,
        retryDelayMs: 5,
        cooldownMs: 0,
        onRetry: (nextAttempt, max) => retries.push(`${nextAttempt}/${max}`),
      }
    );
    expect(result).toBe("loaded");
    expect(retries).toEqual(["2/3"]);
  });
});

describe("RamsesBoostCard component integration", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
    _resetRfQueueForTest();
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
    await new Promise((r) => setTimeout(r, 0));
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

  it("retries transient RF errors on boost and queues behind an in-flight schedule pull", async () => {
    const events = [];
    let releasePull;
    const pullGate = new Promise((r) => {
      releasePull = r;
    });

    const schedCard = new RamsesScheduleCard();
    const boostCard = new RamsesBoostCard();
    document.body.appendChild(schedCard);
    document.body.appendChild(boostCard);
    schedCard.setConfig({ entity: "climate.living_room" });
    boostCard.setConfig({ entity: "climate.living_room", boost_temp: 22.0, durations: [60] });
    schedCard._rfConfig = { maxAttempts: 2, retryDelayMs: 5, cooldownMs: 0, postPullDelayMs: 0 };
    boostCard._rfConfig = { maxAttempts: 3, retryDelayMs: 5, cooldownMs: 0 };

    let boostAttempts = 0;
    const hass = makeMockHass();
    hass.callService.mockImplementation(async (_domain, service) => {
      events.push(service);
      if (service === "get_zone_schedule") {
        await pullGate;
        return {};
      }
      if (service === "set_zone_mode") {
        boostAttempts += 1;
        if (boostAttempts === 1) throw new Error("Failed to set zone mode: ProtocolSendFailed");
        return {};
      }
      return {};
    });
    schedCard.hass = hass;
    boostCard.hass = hass;

    const pullPromise = schedCard._pullFromController();
    const boostPromise = boostCard._triggerBoost(60);

    // Boost must queue behind the active schedule pull
    expect(events).toEqual(["get_zone_schedule"]);
    expect(boostCard._statusMsg).toEqual({ type: "ok", text: I18N.en.pullQueued });

    releasePull();
    await Promise.all([pullPromise, boostPromise]);

    expect(events).toEqual(["get_zone_schedule", "set_zone_mode", "set_zone_mode"]);
    expect(boostCard._busy).toBe(false);
    expect(boostCard._statusMsg).toEqual({
      type: "ok",
      text: I18N.en.boostedOk.replace("{dur}", "1h"),
    });
  });

  it("passes controller overrun and differential on DHW set_dhw_params and skips when unavailable", async () => {
    const card = new RamsesBoostCard();
    document.body.appendChild(card);
    card.setConfig({
      entity: "water_heater.stored_hw",
      boost_temp: 60.0,
      show_dhw_temp: true,
      durations: [60],
    });
    card._rfConfig = { maxAttempts: 1, retryDelayMs: 0, cooldownMs: 0 };
    const hass = makeMockHass();
    hass.states["water_heater.stored_hw"].attributes.params = {
      config: { setpoint: 52.0, overrun: 0, differential: 9.0 },
    };
    card.hass = hass;

    await card._triggerBoost(60);
    expect(hass.callService).toHaveBeenCalledWith("ramses_cc", "set_dhw_params", {
      entity_id: "water_heater.stored_hw",
      setpoint: 60,
      overrun: 0,
      differential: 9,
    });
    expect(hass.callService).toHaveBeenCalledWith("ramses_cc", "set_dhw_mode", {
      entity_id: "water_heater.stored_hw",
      mode: "temporary_override",
      active: true,
      duration: { minutes: 60 },
    });

    // When overrun/differential are unavailable, skip set_dhw_params but still call set_dhw_mode
    hass.callService.mockClear();
    hass.states["water_heater.stored_hw"].attributes.params = { config: null };
    await card._triggerBoost(60);
    expect(hass.callService).not.toHaveBeenCalledWith("ramses_cc", "set_dhw_params", expect.anything());
    expect(hass.callService).toHaveBeenCalledWith("ramses_cc", "set_dhw_mode", expect.anything());
  });

  it("formats Fahrenheit entity attributes correctly in RamsesBoostCard", () => {
    expect(entityTempToC(68, { config: { unit_system: { temperature: "°F" } } })).toBe(20);
    expect(entityTempToC(20, { config: { unit_system: { temperature: "°C" } } })).toBe(20);
    expect(entityTempToC(null, { config: { unit_system: { temperature: "°F" } } })).toBeNull();

    const card = new RamsesBoostCard();
    document.body.appendChild(card);
    card.setConfig({ entity: "climate.living_room", durations: [60] });
    const hass = makeMockHass();
    hass.config.unit_system.temperature = "°F";
    hass.states["climate.living_room"].attributes.current_temperature = 68.0;
    hass.states["climate.living_room"].attributes.temperature = 70.0;
    hass.states["climate.living_room"].attributes.min_temp = 41.0;
    hass.states["climate.living_room"].attributes.max_temp = 95.0;
    card.hass = hass;

    expect(card.shadowRoot.querySelector(".meta-pill").textContent).toBe("68.0°F → 70.0°F");
    expect(card._minTempC()).toBe(5);
    expect(card._maxTempC()).toBe(35);
  });
});
