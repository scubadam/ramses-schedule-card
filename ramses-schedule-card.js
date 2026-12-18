/**
 * RAMSES Schedule Card (ramses-schedule-card) v0.5.1
 * Generic, zero-dependency Home Assistant Lovelace card for Honeywell Evohome /
 * RAMSES-II controllers via `ramses_cc`:
 * - Single-zone (`entity:`) or Multi-zone (`entities: [...]`) support
 * - Two-way Evohome Sync (direct 7-day controller edit, Copy Day, Draft diff)
 * - HA Overlay mode backed by HA's native Local Calendar (`calendar_entity`)
 *   with full Google Calendar / RFC-5545 Custom Recurrence, DHW target &
 *   restore temperatures, clash detection, and inline Add/Edit/Delete.
 * - Multi-language i18n (en, nl, de, fr) & automatic °C / °F conversion.
 */

export const CARD_VERSION = "0.5.1";
const RRULE_DAYS = ["MO", "TU", "WE", "TH", "FR", "SA", "SU"];

export const I18N = {
  en: {
    days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    dayLetters: ["M", "T", "W", "T", "F", "S", "S"],
    pull: "Pull from Evohome", pulling: "Pulling...", save: "Save to Evohome", saving: "Saving...",
    discard: "Discard", overlayMode: "HA Overlay", syncMode: "Evohome Sync",
    addSlot: "+ Add Switchpoint", addOverlay: "+ Add HA Overlay", editOverlay: "Edit HA Overlay",
    copyDay: "Copy Day", copyTo: "Copy {day} to:", weekdays: "Weekdays", weekends: "Weekends",
    allDays: "All Days", applyCopy: "Apply Copy", cancel: "Cancel",
    create: "Add Overlay", update: "Save Overlay", creating: "Saving...",
    on: "ON", off: "OFF", noSchedule: "No schedule loaded from controller yet.",
    loadNow: "Load from Evohome", unsaved: "{n} day(s) modified — not yet saved to Evohome",
    savedOk: "Saved to Evohome controller", pulledOk: "Loaded latest schedule from Evohome",
    pullQueued: "Waiting for another RF request...",
    pullRetrying: "Evohome RF busy — retrying ({n}/{max})...",
    pullRfFailed: "Evohome RF timed out / dropped packets after {n} attempt(s). Tap ↻ to retry. ({err})",
    overlayAdded: "Added HA schedule overlay", overlayUpdated: "Updated HA schedule overlay",
    overlayRemoved: "Removed HA schedule overlay",
    controllerOverlay: "Evohome controller:", draftTimeline: "Draft:",
    effectiveTimeline: "Effective (Evohome + HA):", evohomeBadge: "Evohome", haBadge: "HA",
    entityMissing: "Entity not found: {entity}",
    configRequired: "Please configure entity (or entities) for a ramses_cc climate or water_heater.",
    backendMissing: "Configure calendar_entity (Local Calendar) to add HA overlays.",
    overlayName: "Label (optional)", startDate: "Start date", startTime: "Start", stopTime: "End",
    targetTemp: "Target temp", setDhwTemp: "Set DHW temperature", restoreTemp: "Restore temp at end",
    repeat: "Repeat", recNone: "Does not repeat", recDaily: "Every day", recWeekly: "Every week",
    recMonthly: "Every month", recYearly: "Every year", recCustom: "Custom…",
    repeatsEvery: "Repeats every", repeatsOn: "Repeats on", ends: "Ends",
    unitDay: "day(s)", unitWeek: "week(s)", unitMonth: "month(s)", unitYear: "year(s)",
    endsNever: "Never", endsOn: "On", endsAfter: "After", occurrences: "occurrences",
    onceBadge: "Once", dailyBadge: "Daily", weeklyBadge: "Weekly", monthlyBadge: "Monthly", yearlyBadge: "Yearly",
    switchWarnTitle: "Active HA overlays detected ({n})",
    switchWarnBody: "Switching to Evohome Sync while Home Assistant overlays are active can cause them to fight.",
    switchWarnNonEvo: "Note: Evohome cannot store Hot Water temperatures or multi-week/monthly calendar recurrences — those will not be pushed to Evohome.",
    switchPush: "Push compatible HA → Evohome & pause HA", switchKeep: "Keep Evohome & pause HA",
    mergedDraftMsg: "Merged compatible HA slots into draft. Review and click Save to Evohome.",
    disabledHaMsg: "Paused HA overlays — now editing Evohome schedule directly.",
    clashBadge: "⚠ Overlaps {time}",
    applyToZones: "Apply to zones", allZones: "All zones", sharedZonesBadge: "{n} zones",
    multiZoneClash: "{zone} overlaps Evohome switchpoint at {time}",
    multiZoneBlueprintHint: "Multi-zone overlays require the latest runner Blueprint (Re-import in HA → Blueprints).",
    boostTitle: "Quick Boost", boostTarget: "Boost temp", resumeSchedule: "Resume Schedule",
    overrideUntil: "Override active until {time}", overridePerm: "Permanent override active",
    followingSchedule: "Following schedule", boostedOk: "Boosted for {dur}", resumedOk: "Resumed Evohome schedule",
  },
  nl: {
    days: ["Ma", "Di", "Wo", "Do", "Vr", "Za", "Zo"],
    dayLetters: ["M", "D", "W", "D", "V", "Z", "Z"],
    pull: "Ophalen van Evohome", pulling: "Ophalen...", save: "Opslaan op Evohome", saving: "Opslaan...",
    discard: "Annuleren", overlayMode: "HA Overlay", syncMode: "Evohome Sync",
    addSlot: "+ Schakelpunt", addOverlay: "+ HA Overlay", editOverlay: "HA Overlay bewerken",
    copyDay: "Dag kopiëren", copyTo: "Kopieer {day} naar:", weekdays: "Werkdagen", weekends: "Weekend",
    allDays: "Alle dagen", applyCopy: "Kopiëren", cancel: "Sluiten",
    create: "Toevoegen", update: "Opslaan", creating: "Opslaan...",
    on: "AAN", off: "UIT", noSchedule: "Nog geen schema geladen van de regelaar.",
    loadNow: "Laden van Evohome", unsaved: "{n} dag(en) gewijzigd — nog niet opgeslagen",
    savedOk: "Opgeslagen op Evohome-regelaar", pulledOk: "Laatste schema geladen van Evohome",
    pullQueued: "Wachten op een ander RF-verzoek...",
    pullRetrying: "Evohome RF bezet — opnieuw proberen ({n}/{max})...",
    pullRfFailed: "Evohome RF-time-out/pakketverlies na {n} poging(en). Tik op ↻ om opnieuw te proberen. ({err})",
    overlayAdded: "HA-overlay toegevoegd", overlayUpdated: "HA-overlay bijgewerkt",
    overlayRemoved: "HA-overlay verwijderd",
    controllerOverlay: "Evohome-regelaar:", draftTimeline: "Concept:",
    effectiveTimeline: "Gecombineerd (Evohome + HA):", evohomeBadge: "Evohome", haBadge: "HA",
    entityMissing: "Entiteit niet gevonden: {entity}",
    configRequired: "Configureer entity (of entities) voor ramses_cc climate of water_heater.",
    backendMissing: "Configureer calendar_entity (Lokale kalender) om HA-overlays toe te voegen.",
    overlayName: "Naam (optioneel)", startDate: "Startdatum", startTime: "Start", stopTime: "Einde",
    targetTemp: "Temperatuur", setDhwTemp: "Warmwatertemperatuur instellen", restoreTemp: "Hersteltemp bij einde",
    repeat: "Herhaling", recNone: "Herhaalt niet", recDaily: "Elke dag", recWeekly: "Elke week",
    recMonthly: "Elke maand", recYearly: "Elk jaar", recCustom: "Aangepast…",
    repeatsEvery: "Herhaalt elke", repeatsOn: "Herhaalt op", ends: "Eindigt",
    unitDay: "dag(en)", unitWeek: "we(e)k(en)", unitMonth: "maand(en)", unitYear: "jaar",
    endsNever: "Nooit", endsOn: "Op", endsAfter: "Na", occurrences: "keer",
    onceBadge: "Eenmalig", dailyBadge: "Dagelijks", weeklyBadge: "Wekelijks", monthlyBadge: "Maandelijks", yearlyBadge: "Jaarlijks",
    switchWarnTitle: "Actieve HA-overlays gevonden ({n})",
    switchWarnBody: "Overschakelen naar Evohome Sync terwijl HA-overlays actief zijn kan conflicten veroorzaken.",
    switchWarnNonEvo: "Let op: Evohome kan geen warmwatertemperaturen of aangepaste herhalingen opslaan.",
    switchPush: "Compatibele HA → Evohome & HA pauzeren", switchKeep: "Behoud Evohome & HA pauzeren",
    mergedDraftMsg: "Compatibele HA-slots samengevoegd in concept. Controleer en sla op naar Evohome.",
    disabledHaMsg: "HA-overlays gepauzeerd — je bewerkt nu het Evohome-schema.",
    clashBadge: "⚠ Overlapt {time}",
    applyToZones: "Toepassen op zones", allZones: "Alle zones", sharedZonesBadge: "{n} zones",
    multiZoneClash: "{zone} overlapt Evohome-schakelpunt om {time}",
    multiZoneBlueprintHint: "Multi-zone overlays vereisen de nieuwste runner Blueprint (Opnieuw importeren in HA → Blueprints).",
    boostTitle: "Snel boosten", boostTarget: "Boosttemp", resumeSchedule: "Schema hervatten",
    overrideUntil: "Overschrijving actief tot {time}", overridePerm: "Permanente overschrijving actief",
    followingSchedule: "Volgt schema", boostedOk: "Geboost voor {dur}", resumedOk: "Evohome-schema hervat",
  },
  de: {
    days: ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"],
    dayLetters: ["M", "D", "M", "D", "F", "S", "S"],
    pull: "Von Evohome laden", pulling: "Laden...", save: "Auf Evohome speichern", saving: "Speichern...",
    discard: "Verwerfen", overlayMode: "HA-Overlay", syncMode: "Evohome-Sync",
    addSlot: "+ Schaltpunkt", addOverlay: "+ HA-Overlay", editOverlay: "HA-Overlay bearbeiten",
    copyDay: "Tag kopieren", copyTo: "{day} kopieren nach:", weekdays: "Werktage", weekends: "Wochenende",
    allDays: "Alle Tage", applyCopy: "Übernehmen", cancel: "Abbrechen",
    create: "Hinzufügen", update: "Speichern", creating: "Speichern...",
    on: "EIN", off: "AUS", noSchedule: "Noch kein Zeitplan vom Regler geladen.",
    loadNow: "Von Evohome laden", unsaved: "{n} Tag(e) geändert — noch nicht gespeichert",
    savedOk: "Auf Evohome-Regler gespeichert", pulledOk: "Aktueller Zeitplan von Evohome geladen",
    pullQueued: "Warte auf eine andere Funkanfrage...",
    pullRetrying: "Evohome-Funk beschäftigt — erneuter Versuch ({n}/{max})...",
    pullRfFailed: "Evohome-Funk-Timeout/Paketverlust nach {n} Versuch(en). Tippe ↻ zum Wiederholen. ({err})",
    overlayAdded: "HA-Overlay hinzugefügt", overlayUpdated: "HA-Overlay aktualisiert",
    overlayRemoved: "HA-Overlay entfernt",
    controllerOverlay: "Evohome-Regler:", draftTimeline: "Entwurf:",
    effectiveTimeline: "Effektiv (Evohome + HA):", evohomeBadge: "Evohome", haBadge: "HA",
    entityMissing: "Entität nicht gefunden: {entity}",
    configRequired: "Bitte entity (oder entities) für ramses_cc climate oder water_heater konfigurieren.",
    backendMissing: "Konfiguriere calendar_entity (Lokaler Kalender) um HA-Overlays hinzuzufügen.",
    overlayName: "Name (optional)", startDate: "Startdatum", startTime: "Start", stopTime: "Ende",
    targetTemp: "Zieltemperatur", setDhwTemp: "Warmwassertemperatur setzen", restoreTemp: "Rücksetztemp. am Ende",
    repeat: "Wiederholung", recNone: "Wiederholt sich nicht", recDaily: "Täglich", recWeekly: "Wöchentlich",
    recMonthly: "Monatlich", recYearly: "Jährlich", recCustom: "Benutzerdefiniert…",
    repeatsEvery: "Wiederholt alle", repeatsOn: "Wiederholt am", ends: "Endet",
    unitDay: "Tag(e)", unitWeek: "Woche(n)", unitMonth: "Monat(e)", unitYear: "Jahr(e)",
    endsNever: "Nie", endsOn: "Am", endsAfter: "Nach", occurrences: "Terminen",
    onceBadge: "Einmalig", dailyBadge: "Täglich", weeklyBadge: "Wöchentlich", monthlyBadge: "Monatlich", yearlyBadge: "Jährlich",
    switchWarnTitle: "Aktive HA-Overlays erkannt ({n})",
    switchWarnBody: "Das Wechseln zu Evohome-Sync bei aktiven HA-Overlays kann zu Konflikten führen.",
    switchWarnNonEvo: "Hinweis: Evohome speichert keine Warmwassertemperaturen oder Kalender-Serien.",
    switchPush: "Kompatible HA → Evohome & HA pausieren", switchKeep: "Evohome behalten & HA pausieren",
    mergedDraftMsg: "Kompatible HA-Slots in Entwurf übernommen. Prüfen und auf Evohome speichern.",
    disabledHaMsg: "HA-Overlays pausiert — direkte Evohome-Bearbeitung aktiv.",
    clashBadge: "⚠ Überschneidet {time}",
    applyToZones: "Auf Zonen anwenden", allZones: "Alle Zonen", sharedZonesBadge: "{n} Zonen",
    multiZoneClash: "{zone} überschneidet Evohome-Schaltpunkt um {time}",
    multiZoneBlueprintHint: "Multi-Zonen-Overlays erfordern den neuesten Runner-Blueprint (In HA → Blueprints erneut importieren).",
    boostTitle: "Schnell-Boost", boostTarget: "Boost-Temp", resumeSchedule: "Zeitplan fortsetzen",
    overrideUntil: "Übersteuerung aktiv bis {time}", overridePerm: "Dauerhafte Übersteuerung aktiv",
    followingSchedule: "Folgt Zeitplan", boostedOk: "Geboostet für {dur}", resumedOk: "Evohome-Zeitplan fortgesetzt",
  },
  fr: {
    days: ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"],
    dayLetters: ["L", "M", "M", "J", "V", "S", "D"],
    pull: "Lire depuis Evohome", pulling: "Lecture...", save: "Enregistrer sur Evohome", saving: "Enregistrement...",
    discard: "Annuler", overlayMode: "Surcouche HA", syncMode: "Sync Evohome",
    addSlot: "+ Ajouter un point", addOverlay: "+ Surcouche HA", editOverlay: "Modifier surcouche HA",
    copyDay: "Copier le jour", copyTo: "Copier {day} vers :", weekdays: "Semaine", weekends: "Week-end",
    allDays: "Tous les jours", applyCopy: "Appliquer", cancel: "Fermer",
    create: "Ajouter", update: "Enregistrer", creating: "Enregistrement...",
    on: "ON", off: "OFF", noSchedule: "Aucun programme chargé depuis le contrôleur.",
    loadNow: "Charger depuis Evohome", unsaved: "{n} jour(s) modifié(s) — non enregistré",
    savedOk: "Enregistré sur le contrôleur Evohome", pulledOk: "Programme chargé depuis Evohome",
    pullQueued: "En attente d'une autre requête RF...",
    pullRetrying: "RF Evohome occupé — nouvelle tentative ({n}/{max})...",
    pullRfFailed: "Expiration/perte RF Evohome après {n} tentative(s). Appuyez sur ↻ pour réessayer. ({err})",
    overlayAdded: "Surcouche HA ajoutée", overlayUpdated: "Surcouche HA mise à jour",
    overlayRemoved: "Surcouche HA supprimée",
    controllerOverlay: "Contrôleur Evohome :", draftTimeline: "Brouillon :",
    effectiveTimeline: "Effectif (Evohome + HA) :", evohomeBadge: "Evohome", haBadge: "HA",
    entityMissing: "Entité introuvable : {entity}",
    configRequired: "Veuillez configurer entity (ou entities) pour ramses_cc climate ou water_heater.",
    backendMissing: "Configurez calendar_entity (Calendrier local) pour ajouter des surcouches HA.",
    overlayName: "Nom (optionnel)", startDate: "Date début", startTime: "Début", stopTime: "Fin",
    targetTemp: "Température", setDhwTemp: "Définir température ECS", restoreTemp: "Temp. de retour",
    repeat: "Répétition", recNone: "Ne se répète pas", recDaily: "Tous les jours", recWeekly: "Toutes les semaines",
    recMonthly: "Tous les mois", recYearly: "Tous les ans", recCustom: "Personnalisé…",
    repeatsEvery: "Répéter tous les", repeatsOn: "Répéter le", ends: "Se termine",
    unitDay: "jour(s)", unitWeek: "semaine(s)", unitMonth: "mois", unitYear: "an(s)",
    endsNever: "Jamais", endsOn: "Le", endsAfter: "Après", occurrences: "occurrences",
    onceBadge: "1 fois", dailyBadge: "Quotidien", weeklyBadge: "Hebdo", monthlyBadge: "Mensuel", yearlyBadge: "Annuel",
    switchWarnTitle: "Surcouches HA actives ({n})",
    switchWarnBody: "Passer en Sync Evohome avec des surcouches HA actives peut provoquer des conflits.",
    switchWarnNonEvo: "Note : Evohome ne stocke pas les températures ECS ni les récurrences calendrier.",
    switchPush: "Envoyer HA compatibles → Evohome & mettre en pause", switchKeep: "Garder Evohome & mettre en pause",
    mergedDraftMsg: "Points HA fusionnés dans le brouillon. Vérifiez et enregistrez sur Evohome.",
    disabledHaMsg: "Surcouches HA en pause — édition directe d'Evohome.",
    clashBadge: "⚠ Chevauche {time}",
    applyToZones: "Appliquer aux zones", allZones: "Toutes les zones", sharedZonesBadge: "{n} zones",
    multiZoneClash: "{zone} chevauche le point Evohome à {time}",
    multiZoneBlueprintHint: "Les surcouches multi-zones nécessitent le dernier Blueprint (Réimporter dans HA → Blueprints).",
    boostTitle: "Boost rapide", boostTarget: "Temp. boost", resumeSchedule: "Reprendre programme",
    overrideUntil: "Forçage actif jusqu'à {time}", overridePerm: "Forçage permanent actif",
    followingSchedule: "Suit le programme", boostedOk: "Boosté pour {dur}", resumedOk: "Programme Evohome repris",
  },
};

export const RF_DEFAULTS = {
  maxAttempts: 3,
  retryDelayMs: 2000,
  cooldownMs: 750,
  postPullDelayMs: 600,
};

const TRANSIENT_RF_RE = /fragment|timeout|timed out|exceeded max|failed to (get|set|reset) (zone|dhw) (schedule|mode|params)|protocol|busy|retry/i;

export function isTransientRfError(err) {
  return TRANSIENT_RF_RE.test(String(err?.message || err || ""));
}

let _rfPendingCount = 0;
let _rfQueueTail = Promise.resolve();
let _lastRfFinishedAt = 0;

export function _resetRfQueueForTest() {
  _rfPendingCount = 0;
  _rfQueueTail = Promise.resolve();
  _lastRfFinishedAt = 0;
}

export function enqueueRfTask(fn, cooldownMs = RF_DEFAULTS.cooldownMs, onQueued = null) {
  const needsCooldown = _lastRfFinishedAt > 0 && cooldownMs > 0 && Date.now() - _lastRfFinishedAt < cooldownMs;
  const execute = () => {
    let resultPromise;
    try {
      resultPromise = Promise.resolve(fn());
    } catch (err) {
      resultPromise = Promise.reject(err);
    }
    return resultPromise.finally(() => {
      _rfPendingCount = Math.max(0, _rfPendingCount - 1);
      _lastRfFinishedAt = Date.now();
    });
  };
  if (_rfPendingCount === 0 && !needsCooldown) {
    _rfPendingCount += 1;
    const next = execute();
    _rfQueueTail = next.catch(() => {});
    return next;
  }
  if (typeof onQueued === "function") onQueued();
  _rfPendingCount += 1;
  const runQueued = async () => {
    const elapsed = Date.now() - _lastRfFinishedAt;
    if (_lastRfFinishedAt > 0 && cooldownMs > 0 && elapsed < cooldownMs) {
      await new Promise((r) => setTimeout(r, cooldownMs - elapsed));
    }
    return execute();
  };
  const next = _rfQueueTail.then(runQueued, runQueued);
  _rfQueueTail = next.catch(() => {});
  return next;
}

export async function callRfWithRetry(fn, opts = {}) {
  const maxAttempts = Math.max(1, Number(opts.maxAttempts ?? RF_DEFAULTS.maxAttempts));
  const retryDelayMs = Math.max(0, Number(opts.retryDelayMs ?? RF_DEFAULTS.retryDelayMs));
  const cooldownMs = Math.max(0, Number(opts.cooldownMs ?? RF_DEFAULTS.cooldownMs));
  const onRetry = typeof opts.onRetry === "function" ? opts.onRetry : null;
  const onQueued = typeof opts.onQueued === "function" ? opts.onQueued : null;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await enqueueRfTask(fn, cooldownMs, attempt === 1 ? onQueued : null);
    } catch (err) {
      if (attempt >= maxAttempts || !isTransientRfError(err)) throw err;
      if (onRetry) onRetry(attempt + 1, maxAttempts, err);
      if (retryDelayMs > 0) await new Promise((r) => setTimeout(r, retryDelayMs));
    }
  }
}

export function parseOverlayTargets(meta) {
  if (!meta || typeof meta !== "object") return [];
  if (Array.isArray(meta.entities)) {
    const clean = meta.entities.filter((e) => typeof e === "string" && e.length > 0);
    if (clean.length > 0) return [...new Set(clean)];
  }
  if (typeof meta.entity === "string" && meta.entity.length > 0) return [meta.entity];
  return [];
}

export function entityTempToC(val, hass) {
  if (val == null || isNaN(val)) return null;
  const n = Number(val);
  return hass?.config?.unit_system?.temperature === "°F"
    ? Math.round((((n - 32) * 5) / 9) * 100) / 100
    : n;
}

export function timeToMinutes(t) {
  const p = String(t || "00:00").split(":").map(Number);
  return (isNaN(p[0]) ? 0 : p[0]) * 60 + (isNaN(p[1]) ? 0 : p[1]);
}
export function minutesToTime(mins) {
  const c = Math.max(0, Math.min(1440, Math.round(mins)));
  if (c === 1440) return "24:00";
  return `${String(Math.floor(c / 60)).padStart(2, "0")}:${String(c % 60).padStart(2, "0")}`;
}
export function snapMinutes(mins, step) {
  return Math.max(0, Math.min(23 * 60 + 50, Math.round(mins / step) * step));
}
export function cloneSchedule(sched) {
  if (!Array.isArray(sched)) return null;
  return sched.map((d) => ({ day_of_week: Number(d.day_of_week), switchpoints: (d.switchpoints || []).map((sp) => ({ ...sp })) }));
}
export function tempToColor(tempC) {
  if (tempC <= 12) return "#3b82f6";
  if (tempC <= 16) return "#06b6d4";
  if (tempC <= 18.5) return "#10b981";
  if (tempC <= 20.5) return "#f59e0b";
  if (tempC <= 22.5) return "#f97316";
  if (tempC <= 55) return "#f59e0b";
  return "#ef4444";
}
export function escapeHtml(str) {
  return String(str ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
export function toDateYmd(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export function nextDateForWeekday(dayIdx, refDate = new Date()) {
  const cur = (refDate.getDay() + 6) % 7;
  return toDateYmd(new Date(refDate.getFullYear(), refDate.getMonth(), refDate.getDate() + ((dayIdx - cur + 7) % 7)));
}

export function parseRrule(rrule) {
  const out = { freq: null, interval: 1, byday: [], until: "", count: null };
  if (!rrule) return out;
  for (const part of String(rrule).replace(/^RRULE:/i, "").split(";")) {
    const [k, v] = part.split("=");
    if (!k || !v) continue;
    const key = k.toUpperCase();
    if (key === "FREQ") out.freq = v.toUpperCase();
    else if (key === "INTERVAL") out.interval = Math.max(1, parseInt(v, 10) || 1);
    else if (key === "BYDAY") out.byday = v.split(",").map((x) => RRULE_DAYS.indexOf(x.slice(-2).toUpperCase())).filter((i) => i >= 0);
    else if (key === "UNTIL") {
      const m = v.match(/^(\d{4})(\d{2})(\d{2})/);
      if (m) out.until = `${m[1]}-${m[2]}-${m[3]}`;
    } else if (key === "COUNT") out.count = Math.max(1, parseInt(v, 10) || 1);
  }
  return out;
}

export function buildRrule(form) {
  const preset = form.recPreset;
  if (preset === "none") return null;
  let freq = "WEEKLY", interval = 1, byday = [];
  if (preset === "daily") freq = "DAILY";
  else if (preset === "weekly") { freq = "WEEKLY"; byday = [...(form.days || [])].sort((a, b) => a - b); }
  else if (preset === "monthly") freq = "MONTHLY";
  else if (preset === "yearly") freq = "YEARLY";
  else if (preset === "custom") {
    freq = form.customUnit || "WEEKLY";
    interval = Math.max(1, parseInt(form.customInterval, 10) || 1);
    if (freq === "WEEKLY") byday = [...(form.days || [])].sort((a, b) => a - b);
  }
  const parts = [`FREQ=${freq}`];
  if (interval > 1) parts.push(`INTERVAL=${interval}`);
  if (freq === "WEEKLY" && byday.length > 0 && byday.length < 7) {
    parts.push(`BYDAY=${byday.map((i) => RRULE_DAYS[i]).join(",")}`);
  }
  if (preset === "custom") {
    if (form.endsMode === "on" && form.endsDate) parts.push(`UNTIL=${form.endsDate.replace(/-/g, "")}T235959Z`);
    else if (form.endsMode === "after" && form.endsCount > 0) parts.push(`COUNT=${Math.max(1, parseInt(form.endsCount, 10) || 1)}`);
  }
  return parts.join(";");
}

export function formatRruleBadge(rrule, tFn) {
  if (!rrule) return tFn("onceBadge");
  const p = parseRrule(rrule);
  let base;
  if (p.freq === "DAILY") base = p.interval === 1 ? tFn("dailyBadge") : `Every ${p.interval}d`;
  else if (p.freq === "WEEKLY") base = p.interval === 1 ? tFn("weeklyBadge") : `Every ${p.interval}w`;
  else if (p.freq === "MONTHLY") base = p.interval === 1 ? tFn("monthlyBadge") : `Every ${p.interval}mo`;
  else if (p.freq === "YEARLY") base = p.interval === 1 ? tFn("yearlyBadge") : `Every ${p.interval}y`;
  else base = rrule;
  if (p.count) base += ` · ${p.count}x`;
  return base;
}

export class RamsesScheduleCard extends HTMLElement {
  static getStubConfig() {
    return {
      entity: "climate.living_room",
      calendar_entity: "calendar.evohome_schedules",
      runner_entity: "automation.ramses_calendar_overlay_runner",
      title: "",
      mode: "overlay",
      time_step: 10,
      max_switchpoints: 6,
    };
  }
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = null; this._hass = null;
    this._entities = []; this._activeEntity = null;
    this._selectedDay = (new Date().getDay() + 6) % 7;
    this._controllerSchedule = null; this._draftSchedule = null;
    this._mode = "overlay"; this._busy = null; this._statusMsg = null;
    this._showCopy = false; this._copyTargets = new Set();
    this._showOverlayForm = false; this._editingEvent = null; this._showSwitchDialog = false;
    this._overlayForm = this._defaultOverlayForm(this._selectedDay);
    this._calendarEvents = []; this._fetchingCal = false; this._lastCalFetch = 0;
    this._lastEntityScheduleJson = null; this._lastCalStateKey = null; this._statusTimer = null;
  }
  _currentDhwSetpointC() {
    const sp = this._getStateObj()?.attributes?.params?.config?.setpoint;
    return sp != null && !isNaN(sp) ? Number(sp) : 52.0;
  }
  _defaultOverlayForm(dayIdx) {
    const dhwSp = this._currentDhwSetpointC();
    return {
      name: "", startDate: nextDateForWeekday(dayIdx), start: "20:00", stop: "21:00",
      days: new Set([dayIdx]), recPreset: "weekly", customInterval: 2, customUnit: "WEEKLY",
      endsMode: "never", endsDate: "", endsCount: 10, tempC: 20.0, dhwMode: "on",
      useDhwTemp: true, dhwTempC: dhwSp, restoreDhwTempC: dhwSp,
      zones: new Set(this._activeEntity ? [this._activeEntity] : []),
    };
  }
  setConfig(config) {
    const list = Array.isArray(config?.entities) && config.entities.length > 0
      ? config.entities.map((e) => (typeof e === "string" ? { entity: e } : e)).filter((e) => e?.entity)
      : config?.entity ? [{ entity: config.entity, name: config.title }] : [];
    if (list.length === 0) throw new Error(I18N.en.configRequired);
    const defaultMode = config.mode === "sync" || config.mode === "overlay" ? config.mode : config.read_only === false ? "sync" : "overlay";
    this._entities = list;
    this._activeEntity = list[0].entity;
    this._config = {
      time_step: 10, max_switchpoints: 6,
      calendar_entity: "calendar.evohome_schedules",
      runner_entity: "automation.ramses_calendar_overlay_runner",
      ...config, entity: this._activeEntity, mode: defaultMode,
    };
    this._mode = defaultMode;
    this._lastEntityScheduleJson = null;
    this._render();
  }
  _selectZone(entityId) {
    if (entityId === this._activeEntity) return;
    this._pullSeq = (this._pullSeq || 0) + 1;
    this._busy = null;
    this._activeEntity = entityId;
    this._config.entity = entityId;
    this._controllerSchedule = null;
    this._draftSchedule = null;
    this._lastEntityScheduleJson = null;
    this._showCopy = false; this._showOverlayForm = false; this._showSwitchDialog = false;
    if (this._hass) {
      const rawSchedule = this._getStateObj()?.attributes?.schedule;
      if (rawSchedule) {
        this._lastEntityScheduleJson = JSON.stringify(rawSchedule);
        this._controllerSchedule = this._normalizeSchedule(rawSchedule);
        this._draftSchedule = cloneSchedule(this._controllerSchedule);
      }
    }
    this._render();
  }
  set hass(hass) {
    this._hass = hass;
    const stateObj = this._getStateObj(), rawSchedule = stateObj?.attributes?.schedule, rawJson = rawSchedule ? JSON.stringify(rawSchedule) : null;
    const calEntity = this._calendarEntity(), calSt = calEntity ? hass.states[calEntity] : null;
    const runnerSt = this._runnerEntity() ? hass.states[this._runnerEntity()] : null;
    const calKey = `${calSt?.state}:${calSt?.last_updated}:${runnerSt?.state}`;
    let needRender = false;
    if (rawJson && rawJson !== this._lastEntityScheduleJson) {
      const hadDirty = this._hasUnsavedChanges();
      this._lastEntityScheduleJson = rawJson;
      this._controllerSchedule = this._normalizeSchedule(rawSchedule);
      if (!hadDirty || !this._draftSchedule) this._draftSchedule = cloneSchedule(this._controllerSchedule);
      needRender = true;
    }
    if (calEntity && calSt && (calKey !== this._lastCalStateKey || Date.now() - this._lastCalFetch > 60000)) {
      this._lastCalStateKey = calKey;
      this._fetchCalendarEvents();
      needRender = true;
    }
    if (needRender || !this.shadowRoot.innerHTML) this._render();
    else this._updateHeaderMeta();
  }
  getCardSize() { return 7; }
  _getStateObj() { return this._hass && this._activeEntity ? this._hass.states[this._activeEntity] || null : null; }
  _isDhw() { return String(this._activeEntity || "").startsWith("water_heater."); }
  _calendarEntity() { const c = this._config?.calendar_entity; return c && this._hass?.states?.[c] ? c : null; }
  _runnerEntity() { const r = this._config?.runner_entity; return r && this._hass?.states?.[r] ? r : null; }
  _isRunnerActive() { const r = this._runnerEntity(); return r ? this._hass.states[r].state === "on" : true; }
  _lang() { const raw = (this._config?.language || this._hass?.locale?.language || this._hass?.language || "en").slice(0, 2).toLowerCase(); return I18N[raw] || I18N.en; }
  _t(key, vars = {}) { let str = this._lang()[key] ?? I18N.en[key] ?? key; for (const [k, v] of Object.entries(vars)) str = str.replace(`{${k}}`, String(v)); return str; }
  _tempUnit() { return this._config?.temperature_unit || this._hass?.config?.unit_system?.temperature || "°C"; }
  _isFahrenheit() { return this._tempUnit() === "°F"; }
  _formatTemp(tempC, decimals = 1) { if (tempC == null || isNaN(tempC)) return "--"; return this._isFahrenheit() ? `${((Number(tempC) * 9) / 5 + 32).toFixed(decimals)}°F` : `${Number(tempC).toFixed(decimals)}°C`; }
  _minTempC() {
    if (this._config?.min_temp != null) return Number(this._config.min_temp);
    const attrC = entityTempToC(this._getStateObj()?.attributes?.min_temp, this._hass);
    return attrC != null ? attrC : (this._isDhw() ? 35.0 : 5.0);
  }
  _maxTempC() {
    if (this._config?.max_temp != null) return Number(this._config.max_temp);
    const attrC = entityTempToC(this._getStateObj()?.attributes?.max_temp, this._hass);
    return attrC != null ? attrC : (this._isDhw() ? 80.0 : 35.0);
  }
  _tempStepC() { const s = this._getStateObj(); return this._isDhw() ? Number(this._config?.temp_step ?? 1.0) : Number(this._config?.temp_step ?? s?.attributes?.target_temp_step ?? 0.5); }
  _normalizeSchedule(raw) {
    if (!Array.isArray(raw)) return null;
    const byDay = new Map();
    for (const d of raw) { const idx = Number(d.day_of_week); if (idx >= 0 && idx <= 6) byDay.set(idx, { day_of_week: idx, switchpoints: (d.switchpoints || []).map((sp) => ({ ...sp })).sort((a, b) => timeToMinutes(a.time_of_day) - timeToMinutes(b.time_of_day)) }); }
    const result = []; for (let i = 0; i < 7; i++) result.push(byDay.get(i) || { day_of_week: i, switchpoints: [] });
    return result;
  }
  async _fetchCalendarEvents() {
    const calEntity = this._calendarEntity();
    if (!this._hass || !calEntity || this._fetchingCal) return;
    this._fetchingCal = true; this._lastCalFetch = Date.now();
    try {
      const now = new Date(), start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1), end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 45);
      const evs = await this._hass.callApi("GET", `calendars/${calEntity}?start=${encodeURIComponent(start.toISOString())}&end=${encodeURIComponent(end.toISOString())}`);
      if (Array.isArray(evs)) { this._calendarEvents = evs; this._render(); }
    } catch (_) {} finally { this._fetchingCal = false; }
  }
  _heatingZones() {
    return this._entities
      .filter((item) => !String(item.entity || "").startsWith("water_heater."))
      .map((item) => {
        const st = this._hass?.states?.[item.entity];
        return { entity: item.entity, label: item.name || st?.attributes?.friendly_name || item.entity };
      });
  }
  _findMultiZoneClashes(f) {
    if (!this._hass || this._isDhw() || !(f.zones instanceof Set) || f.zones.size === 0) return [];
    const startMin = timeToMinutes(f.start || "20:00");
    const stopRaw = timeToMinutes(f.stop || "21:00");
    const stopMin = stopRaw > startMin ? stopRaw : null;
    let checkDays = [this._selectedDay];
    if (f.recPreset === "daily" || (f.recPreset === "custom" && f.customUnit === "DAILY")) checkDays = [0, 1, 2, 3, 4, 5, 6];
    else if ((f.recPreset === "weekly" || (f.recPreset === "custom" && f.customUnit === "WEEKLY")) && f.days?.size > 0) checkDays = [...f.days];
    else if (f.startDate) {
      const d = new Date(`${f.startDate}T12:00:00`);
      if (!isNaN(d.getTime())) checkDays = [(d.getDay() + 6) % 7];
    }
    const labelMap = new Map(this._heatingZones().map((z) => [z.entity, z.label]));
    const warnings = [];
    for (const ent of f.zones) {
      const rawSched = this._hass.states?.[ent]?.attributes?.schedule;
      if (!Array.isArray(rawSched)) continue;
      const sched = this._normalizeSchedule(rawSched);
      let hitTime = null;
      for (const dayIdx of checkDays) {
        const sps = sched?.[dayIdx]?.switchpoints || [];
        const clash = sps.find((sp) => {
          const m = timeToMinutes(sp.time_of_day);
          return m === startMin || (stopMin != null && m > startMin && m < stopMin);
        });
        if (clash) { hitTime = clash.time_of_day; break; }
      }
      if (hitTime) {
        const zoneLabel = labelMap.get(ent) || this._hass.states?.[ent]?.attributes?.friendly_name || ent;
        warnings.push(this._t("multiZoneClash", { zone: zoneLabel, time: hitTime }));
      }
    }
    return warnings;
  }
  _getHaOverlays() {
    if (!this._hass || !this._activeEntity) return [];
    const target = this._activeEntity, isDhw = this._isDhw(), runnerOn = this._isRunnerActive(), byKey = new Map();
    for (const ev of this._calendarEvents) {
      const dtStart = ev?.start?.dateTime, dtEnd = ev?.end?.dateTime;
      if (!dtStart || !dtEnd) continue;
      let meta; try { meta = JSON.parse(ev.description || "{}"); } catch (_) { continue; }
      const targets = parseOverlayTargets(meta);
      if (!targets.includes(target)) continue;
      const sDate = new Date(dtStart), eDate = new Date(dtEnd);
      const startStr = `${String(sDate.getHours()).padStart(2, "0")}:${String(sDate.getMinutes()).padStart(2, "0")}`;
      const stopStr = `${String(eDate.getHours()).padStart(2, "0")}:${String(eDate.getMinutes()).padStart(2, "0")}`;
      const startMin = timeToMinutes(startStr), stopMin = timeToMinutes(stopStr) > startMin ? timeToMinutes(stopStr) : null;
      const parsed = parseRrule(ev.rrule);
      const occDay = (sDate.getDay() + 6) % 7;
      const occDateYmd = toDateYmd(sDate);
      const rawUid = ev.uid || null;
      const baseUid = rawUid ? String(rawUid).replace(/_\d{8}(T\d{6}Z?)?$/, "") : null;
      const dedupeKey = rawUid && ev.rrule
        ? `uid:${rawUid}`
        : baseUid && baseUid !== rawUid
          ? `base:${baseUid}|${startStr}|${stopStr}`
          : `sig:${ev.summary || ""}|${ev.description || ""}|${startStr}|${stopStr}|${ev.rrule || ""}`;
      if (byKey.has(dedupeKey)) {
        const existing = byKey.get(dedupeKey);
        if (!existing.days.includes(occDay)) existing.days.push(occDay);
        existing._occDates.add(occDateYmd);
        continue;
      }
      const uid = rawUid || `${ev.summary}-${dtStart}`;
      const days = parsed.freq === "DAILY" ? [0, 1, 2, 3, 4, 5, 6] : parsed.freq === "WEEKLY" && parsed.byday.length > 0 ? [...parsed.byday] : [occDay];
      const tempC = meta.temp != null ? Number(meta.temp) : null, restoreTempC = meta.restore_temp != null ? Number(meta.restore_temp) : null;
      const enabled = isDhw ? meta.mode !== "off" : null;
      const isSimpleWeekly = parsed.freq === "WEEKLY" && parsed.interval === 1 && !parsed.until && !parsed.count;
      byKey.set(dedupeKey, { id: uid, uid, entities: targets, recurrence_id: ev.recurrence_id || null, rrule: ev.rrule || null, startDate: occDateYmd, source: "calendar", name: ev.summary || "HA Overlay", recurrence: formatRruleBadge(ev.rrule, (k) => this._t(k)), active: runnerOn, days, _occDates: new Set([occDateYmd]), slots: [{ startMin, stopMin, startStr, stopStr, tempC, restoreTempC, enabled, hasDhwTemp: isDhw && tempC != null, canPushToEvohome: isSimpleWeekly && (isDhw ? enabled != null : tempC != null) }] });
    }
    return [...byKey.values()].map((ov) => {
      const occCount = ov._occDates.size;
      ov.days.sort((a, b) => a - b);
      if (!ov.rrule && occCount > 1) {
        ov.recurrence = ov.days.length === 7 ? this._t("dailyBadge") : this._t("weeklyBadge");
      }
      delete ov._occDates;
      return ov;
    });
  }
  _isDayDirty(dayIdx) { return this._controllerSchedule && this._draftSchedule && JSON.stringify(this._controllerSchedule[dayIdx]) !== JSON.stringify(this._draftSchedule[dayIdx]); }
  _dirtyDayCount() { let c = 0; for (let i = 0; i < 7; i++) if (this._isDayDirty(i)) c++; return c; }
  _hasUnsavedChanges() { return this._dirtyDayCount() > 0; }
  _setStatus(type, text) { this._statusMsg = { type, text }; if (this._statusTimer) clearTimeout(this._statusTimer); this._statusTimer = setTimeout(() => { this._statusMsg = null; this._render(); }, 6000); this._render(); }
  _rfMaxAttempts() {
    if (this._rfConfig?.maxAttempts != null) return Math.max(1, Number(this._rfConfig.maxAttempts));
    if (this._config?.rf_retries != null) return Math.max(1, Number(this._config.rf_retries) + 1);
    return RF_DEFAULTS.maxAttempts;
  }
  async _pullFromController() {
    if (!this._hass || this._busy) return;
    const targetEntity = this._activeEntity;
    const service = this._isDhw() ? "get_dhw_schedule" : "get_zone_schedule";
    const seq = (this._pullSeq || 0) + 1;
    this._pullSeq = seq;
    const maxAttempts = this._rfMaxAttempts();
    const retryDelayMs = this._rfConfig?.retryDelayMs ?? RF_DEFAULTS.retryDelayMs;
    const cooldownMs = this._rfConfig?.cooldownMs ?? RF_DEFAULTS.cooldownMs;
    const postPullDelayMs = this._rfConfig?.postPullDelayMs ?? RF_DEFAULTS.postPullDelayMs;
    const isStale = () => this._pullSeq !== seq || this._activeEntity !== targetEntity;
    this._busy = "pull"; this._render();
    try {
      await callRfWithRetry(
        () => this._hass.callService("ramses_cc", service, { entity_id: targetEntity }),
        {
          maxAttempts,
          retryDelayMs,
          cooldownMs,
          onQueued: () => {
            if (!isStale()) this._setStatus("ok", this._t("pullQueued"));
          },
          onRetry: (nextAttempt, total) => {
            if (!isStale()) this._setStatus("ok", this._t("pullRetrying", { n: nextAttempt, max: total }));
          },
        }
      );
      if (isStale()) return;
      this._fetchCalendarEvents();
      if (postPullDelayMs > 0) await new Promise((r) => setTimeout(r, postPullDelayMs));
      if (isStale()) return;
      const s = this._getStateObj();
      if (s?.attributes?.schedule) { this._controllerSchedule = this._normalizeSchedule(s.attributes.schedule); this._draftSchedule = cloneSchedule(this._controllerSchedule); this._lastEntityScheduleJson = JSON.stringify(s.attributes.schedule); }
      this._busy = null; this._setStatus("ok", this._t("pulledOk"));
    } catch (err) {
      if (isStale()) return;
      this._busy = null;
      const rawMsg = err?.message || String(err);
      const msg = isTransientRfError(err) ? this._t("pullRfFailed", { n: maxAttempts, err: rawMsg }) : rawMsg;
      this._setStatus("err", msg);
    }
  }
  async _saveToController() {
    if (!this._hass || !this._draftSchedule || this._busy) return;
    const targetEntity = this._activeEntity;
    const service = this._isDhw() ? "set_dhw_schedule" : "set_zone_schedule";
    const maxAttempts = this._rfMaxAttempts();
    const retryDelayMs = this._rfConfig?.retryDelayMs ?? RF_DEFAULTS.retryDelayMs;
    const cooldownMs = this._rfConfig?.cooldownMs ?? RF_DEFAULTS.cooldownMs;
    this._busy = "save"; this._render();
    try {
      const cleaned = this._draftSchedule.map((day) => ({
        day_of_week: day.day_of_week,
        switchpoints: [...day.switchpoints].sort((a, b) => timeToMinutes(a.time_of_day) - timeToMinutes(b.time_of_day)).map((sp) =>
          this._isDhw() ? { time_of_day: sp.time_of_day, enabled: Boolean(sp.enabled) } : { time_of_day: sp.time_of_day, heat_setpoint: Number(sp.heat_setpoint) }),
      }));
      await callRfWithRetry(
        () => this._hass.callService("ramses_cc", service, { entity_id: targetEntity, schedule: cleaned }),
        {
          maxAttempts,
          retryDelayMs,
          cooldownMs,
          onQueued: () => {
            if (this._activeEntity === targetEntity) this._setStatus("ok", this._t("pullQueued"));
          },
          onRetry: (nextAttempt, total) => {
            if (this._activeEntity === targetEntity) this._setStatus("ok", this._t("pullRetrying", { n: nextAttempt, max: total }));
          },
        }
      );
      if (this._activeEntity === targetEntity) {
        this._controllerSchedule = cloneSchedule(cleaned); this._draftSchedule = cloneSchedule(cleaned); this._lastEntityScheduleJson = JSON.stringify(cleaned);
        this._busy = null; this._setStatus("ok", this._t("savedOk"));
      }
    } catch (err) {
      if (this._activeEntity === targetEntity) {
        this._busy = null;
        const rawMsg = err?.message || String(err);
        const msg = isTransientRfError(err) ? this._t("pullRfFailed", { n: maxAttempts, err: rawMsg }) : rawMsg;
        this._setStatus("err", msg);
      }
    }
  }
  _discardChanges() { if (!this._controllerSchedule) return; this._draftSchedule = cloneSchedule(this._controllerSchedule); this._showCopy = false; this._render(); }
  _updateSwitchpointTime(idx, newTimeStr) {
    if (this._mode !== "sync" || !this._draftSchedule) return;
    const day = this._draftSchedule[this._selectedDay];
    day.switchpoints[idx].time_of_day = minutesToTime(snapMinutes(timeToMinutes(newTimeStr), this._config.time_step || 10));
    day.switchpoints.sort((a, b) => timeToMinutes(a.time_of_day) - timeToMinutes(b.time_of_day));
    this._render();
  }
  _stepTemp(idx, delta) {
    if (this._mode !== "sync" || !this._draftSchedule || this._isDhw()) return;
    const day = this._draftSchedule[this._selectedDay], cur = Number(day.switchpoints[idx].heat_setpoint ?? 18.0);
    day.switchpoints[idx].heat_setpoint = Math.max(this._minTempC(), Math.min(this._maxTempC(), Math.round((cur + delta) * 10) / 10));
    this._render();
  }
  _toggleDhw(idx) { if (this._mode !== "sync" || !this._draftSchedule || !this._isDhw()) return; this._draftSchedule[this._selectedDay].switchpoints[idx].enabled = !this._draftSchedule[this._selectedDay].switchpoints[idx].enabled; this._render(); }
  _addSwitchpoint() {
    if (this._mode !== "sync" || !this._draftSchedule) return;
    const day = this._draftSchedule[this._selectedDay];
    if (day.switchpoints.length >= this._config.max_switchpoints) return;
    const last = day.switchpoints[day.switchpoints.length - 1];
    const nextMins = last ? Math.min(23 * 60 + 50, snapMinutes(timeToMinutes(last.time_of_day) + 60, this._config.time_step || 10)) : 420;
    day.switchpoints.push(this._isDhw() ? { time_of_day: minutesToTime(nextMins), enabled: last ? !last.enabled : true } : { time_of_day: minutesToTime(nextMins), heat_setpoint: last ? Number(last.heat_setpoint) : 19.0 });
    day.switchpoints.sort((a, b) => timeToMinutes(a.time_of_day) - timeToMinutes(b.time_of_day));
    this._render();
  }
  _removeSwitchpoint(idx) { if (this._mode !== "sync" || !this._draftSchedule) return; const day = this._draftSchedule[this._selectedDay]; if (day.switchpoints.length <= 1) return; day.switchpoints.splice(idx, 1); this._render(); }
  _applyCopy() {
    if (this._mode !== "sync" || !this._draftSchedule) return;
    const src = this._draftSchedule[this._selectedDay].switchpoints;
    for (const d of this._copyTargets) if (d !== this._selectedDay) this._draftSchedule[d].switchpoints = src.map((sp) => ({ ...sp }));
    this._showCopy = false; this._copyTargets.clear(); this._render();
  }
  _openAddOverlayForm() { this._editingEvent = null; this._overlayForm = this._defaultOverlayForm(this._selectedDay); this._showOverlayForm = true; this._showSwitchDialog = false; this._render(); }
  _openEditOverlayForm(uid) {
    const ov = this._getHaOverlays().find((o) => o.uid === uid);
    if (!ov || !ov.slots[0]) return;
    const sl = ov.slots[0], p = parseRrule(ov.rrule);
    let recPreset = "none";
    if (ov.rrule) {
      const isSimple = p.interval === 1 && !p.until && !p.count;
      if (isSimple && p.freq === "DAILY") recPreset = "daily";
      else if (isSimple && p.freq === "WEEKLY") recPreset = "weekly";
      else if (isSimple && p.freq === "MONTHLY") recPreset = "monthly";
      else if (isSimple && p.freq === "YEARLY") recPreset = "yearly";
      else recPreset = "custom";
    }
    const dhwSp = this._currentDhwSetpointC();
    this._editingEvent = ov;
    this._overlayForm = { name: ov.name || "", startDate: ov.startDate || nextDateForWeekday(this._selectedDay), start: sl.startStr || "20:00", stop: sl.stopStr || "21:00", days: new Set(ov.days), recPreset, customInterval: p.interval || 1, customUnit: p.freq || "WEEKLY", endsMode: p.until ? "on" : p.count ? "after" : "never", endsDate: p.until || "", endsCount: p.count || 10, tempC: sl.tempC ?? 20.0, dhwMode: sl.enabled === false ? "off" : "on", useDhwTemp: Boolean(sl.hasDhwTemp && sl.tempC != null), dhwTempC: sl.tempC ?? dhwSp, restoreDhwTempC: sl.restoreTempC ?? dhwSp, zones: new Set(ov.entities && ov.entities.length > 0 ? ov.entities : [this._activeEntity]) };
    this._showOverlayForm = true; this._showSwitchDialog = false; this._render();
  }
  async _deleteCalendarOverlay(uid) {
    const calEntity = this._calendarEntity(), ov = this._getHaOverlays().find((o) => o.uid === uid);
    if (!this._hass || !calEntity || !ov) return;
    try {
      await this._hass.callWS({ type: "calendar/event/delete", entity_id: calEntity, uid: ov.uid, ...(ov.recurrence_id ? { recurrence_id: ov.recurrence_id, recurrence_range: "THISANDFUTURE" } : {}) });
      if (this._editingEvent?.uid === uid) { this._showOverlayForm = false; this._editingEvent = null; }
      await this._fetchCalendarEvents(); this._setStatus("ok", this._t("overlayRemoved"));
    } catch (err) { this._setStatus("err", err?.message || String(err)); }
  }
  async _submitOverlayForm() {
    const calEntity = this._calendarEntity();
    if (!this._hass || !calEntity || this._busy) return;
    const f = this._overlayForm, start = f.start || "20:00";
    let stop = f.stop || minutesToTime(Math.min(1430, timeToMinutes(start) + 60));
    if (timeToMinutes(stop) <= timeToMinutes(start)) stop = minutesToTime(Math.min(1430, timeToMinutes(start) + 30));
    const rrule = buildRrule(f);
    const includeDhwTemp = f.dhwMode === "on" && f.useDhwTemp;
    let meta;
    if (this._isDhw()) {
      meta = { entity: this._activeEntity, mode: f.dhwMode, ...(includeDhwTemp ? { temp: Number(f.dhwTempC), restore_temp: Number(f.restoreDhwTempC) } : {}) };
    } else {
      const configuredOrder = this._heatingZones().map((z) => z.entity);
      const selectedSet = f.zones instanceof Set && f.zones.size > 0 ? f.zones : new Set([this._activeEntity]);
      const orderedZones = [
        ...configuredOrder.filter((e) => selectedSet.has(e)),
        ...[...selectedSet].filter((e) => !configuredOrder.includes(e)),
      ];
      const targetZones = orderedZones.length > 0 ? orderedZones : [this._activeEntity];
      meta = targetZones.length > 1
        ? { entities: targetZones, temp: Number(f.tempC) }
        : { entity: targetZones[0], temp: Number(f.tempC) };
    }
    const defaultSummary = this._isDhw() ? `DHW ${f.dhwMode.toUpperCase()}${includeDhwTemp ? ` ${this._formatTemp(f.dhwTempC, 0)}` : ""}` : `${this._formatTemp(f.tempC)} Boost`;
    const eventObj = { summary: (f.name || "").trim() || defaultSummary, description: JSON.stringify(meta), dtstart: `${f.startDate}T${start}:00`, dtend: `${f.startDate}T${stop}:00`, ...(rrule ? { rrule } : {}) };
    this._busy = "overlay"; this._render();
    try {
      const edit = this._editingEvent;
      if (edit) {
        if (edit.rrule && !rrule) {
          await this._hass.callWS({ type: "calendar/event/delete", entity_id: calEntity, uid: edit.uid, ...(edit.recurrence_id ? { recurrence_id: edit.recurrence_id, recurrence_range: "THISANDFUTURE" } : {}) });
          await this._hass.callWS({ type: "calendar/event/create", entity_id: calEntity, event: eventObj });
        } else {
          await this._hass.callWS({ type: "calendar/event/update", entity_id: calEntity, uid: edit.uid, ...(edit.recurrence_id ? { recurrence_id: edit.recurrence_id, recurrence_range: "THISANDFUTURE" } : {}), event: eventObj });
        }
      } else {
        await this._hass.callWS({ type: "calendar/event/create", entity_id: calEntity, event: eventObj });
      }
      this._busy = null; this._showOverlayForm = false; this._editingEvent = null;
      await this._fetchCalendarEvents(); this._setStatus("ok", this._t(edit ? "overlayUpdated" : "overlayAdded"));
    } catch (err) { this._busy = null; this._setStatus("err", err?.message || String(err)); }
  }
  async _toggleRunner() { const r = this._runnerEntity(); if (!this._hass || !r) return; try { await this._hass.callService("homeassistant", "toggle", { entity_id: r }); } catch (err) { this._setStatus("err", err?.message || String(err)); } }
  _requestModeToggle() {
    if (this._mode === "sync") { this._mode = "overlay"; this._showCopy = false; this._showSwitchDialog = false; this._render(); return; }
    const activeOvs = this._getHaOverlays().filter((o) => o.active);
    if (activeOvs.length === 0) { this._mode = "sync"; this._showOverlayForm = false; this._render(); return; }
    this._showSwitchDialog = true; this._showOverlayForm = false; this._render();
  }
  async _confirmSwitchToSync(mergeCompatible) {
    const activeOvs = this._getHaOverlays().filter((o) => o.active), step = this._config.time_step || 10, maxSps = this._config.max_switchpoints || 6, isDhw = this._isDhw();
    if (mergeCompatible && this._controllerSchedule) {
      const merged = cloneSchedule(this._controllerSchedule);
      for (const ov of activeOvs) {
        for (const dayIdx of ov.days) {
          const day = merged[dayIdx]; if (!day) continue;
          for (const slot of ov.slots) {
            if (!slot.canPushToEvohome) continue;
            const tStr = minutesToTime(snapMinutes(slot.startMin, step));
            const newSp = isDhw ? { time_of_day: tStr, enabled: Boolean(slot.enabled) } : { time_of_day: tStr, heat_setpoint: Number(slot.tempC) };
            const exIdx = day.switchpoints.findIndex((x) => x.time_of_day === tStr);
            if (exIdx >= 0) day.switchpoints[exIdx] = newSp; else if (day.switchpoints.length < maxSps) day.switchpoints.push(newSp);
            if (isDhw && slot.stopMin != null && day.switchpoints.length < maxSps) {
              const stopStr = minutesToTime(snapMinutes(slot.stopMin, step));
              if (!day.switchpoints.some((x) => x.time_of_day === stopStr)) day.switchpoints.push({ time_of_day: stopStr, enabled: false });
            }
          }
          day.switchpoints.sort((a, b) => timeToMinutes(a.time_of_day) - timeToMinutes(b.time_of_day));
        }
      }
      this._draftSchedule = merged;
    }
    const runner = this._runnerEntity();
    if (runner) { try { await this._hass.callService("automation", "turn_off", { entity_id: runner }); } catch (_) {} }
    this._showSwitchDialog = false; this._mode = "sync";
    this._setStatus("ok", mergeCompatible ? this._t("mergedDraftMsg") : this._t("disabledHaMsg"));
  }
  _buildBaseSegments(schedule, dayIdx) {
    if (!schedule || !schedule[dayIdx]) return [];
    const prevSps = schedule[(dayIdx + 6) % 7]?.switchpoints || [], curSps = [...(schedule[dayIdx]?.switchpoints || [])].sort((a, b) => timeToMinutes(a.time_of_day) - timeToMinutes(b.time_of_day));
    if (curSps.length === 0) return [];
    const carrySp = prevSps.length > 0 ? prevSps[prevSps.length - 1] : curSps[curSps.length - 1], segments = []; let cursor = 0;
    const firstStart = timeToMinutes(curSps[0].time_of_day);
    if (firstStart > 0) { segments.push({ start: 0, end: firstStart, tempC: carrySp.heat_setpoint ?? null, enabled: carrySp.enabled ?? null, source: "evohome" }); cursor = firstStart; }
    for (let i = 0; i < curSps.length; i++) {
      const start = Math.max(cursor, timeToMinutes(curSps[i].time_of_day)), end = i + 1 < curSps.length ? timeToMinutes(curSps[i + 1].time_of_day) : 1440;
      if (end > start) { segments.push({ start, end, tempC: curSps[i].heat_setpoint ?? null, enabled: curSps[i].enabled ?? null, source: "evohome" }); cursor = end; }
    }
    return segments;
  }
  _applyOverlaysToSegments(baseSegments, dayIdx, overlays) {
    const dayEvoStarts = (this._controllerSchedule?.[dayIdx]?.switchpoints || []).map((sp) => timeToMinutes(sp.time_of_day)).sort((a, b) => a - b);
    let segs = baseSegments.map((s) => ({ ...s }));
    const activeSlots = [];
    for (const ov of overlays) if (ov.active && ov.days.includes(dayIdx)) for (const slot of ov.slots) activeSlots.push({ ...slot, name: ov.name });
    activeSlots.sort((a, b) => a.startMin - b.startMin);
    for (const slot of activeSlots) {
      const oStart = slot.startMin; let oEnd = slot.stopMin;
      if (oEnd == null || oEnd <= oStart) oEnd = dayEvoStarts.find((m) => m > oStart) ?? 1440;
      if (oEnd <= oStart) continue;
      const nextSegs = []; let inserted = false;
      for (const seg of segs) {
        if (seg.end <= oStart || seg.start >= oEnd) nextSegs.push(seg);
        else {
          if (seg.start < oStart) nextSegs.push({ ...seg, end: oStart });
          if (!inserted) { nextSegs.push({ start: oStart, end: oEnd, tempC: slot.tempC, enabled: slot.enabled, source: "ha", label: slot.name }); inserted = true; }
          if (seg.end > oEnd) nextSegs.push({ ...seg, start: oEnd });
        }
      }
      if (!inserted) nextSegs.push({ start: oStart, end: oEnd, tempC: slot.tempC, enabled: slot.enabled, source: "ha", label: slot.name });
      segs = nextSegs.sort((a, b) => a.start - b.start);
    }
    return segs;
  }
  _renderSegmentsHtml(segments, compact = false) {
    if (!segments || segments.length === 0) return "";
    const isDhw = this._isDhw();
    const bars = segments.map((seg) => {
      const widthPct = ((seg.end - seg.start) / 1440) * 100;
      let color = "rgba(128,128,128,0.22)", label;
      if (isDhw) {
        if (seg.enabled === false) label = this._t("off");
        else if (seg.tempC != null) { color = seg.tempC >= 58 ? "#ef4444" : "#8b5cf6"; label = widthPct > 18 ? `${this._t("on")} · ${this._formatTemp(seg.tempC, 0)}` : this._formatTemp(seg.tempC, 0); }
        else { color = "#f59e0b"; label = this._t("on"); }
      } else { color = tempToColor(Number(seg.tempC ?? 18)); label = this._formatTemp(seg.tempC); }
      const isHa = seg.source === "ha";
      const title = `${minutesToTime(seg.start)}–${minutesToTime(seg.end)}: ${label}${isHa ? ` (${this._t("haBadge")}${seg.label ? `: ${seg.label}` : ""})` : ""}`;
      return `<div class="seg ${isHa ? "seg-ha" : ""}" style="width:${widthPct.toFixed(2)}%;background-color:${color}" title="${escapeHtml(title)}">${!compact && widthPct > 10 ? `<span>${escapeHtml(label)}</span>` : ""}</div>`;
    }).join("");
    return `<div class="timeline ${compact ? "compact" : ""}">${bars}</div>`;
  }
  _updateHeaderMeta() {
    const metaEl = this.shadowRoot?.querySelector(".meta-pill"), s = this._getStateObj();
    if (!metaEl || !s) return;
    const cur = entityTempToC(s.attributes?.current_temperature, this._hass), sp = entityTempToC(s.attributes?.temperature, this._hass);
    metaEl.textContent = this._isDhw() ? (cur != null ? `${this._formatTemp(cur)} · ${s.state}` : s.state) : (cur != null && sp != null ? `${this._formatTemp(cur)} → ${this._formatTemp(sp)}` : s.state);
  }
  _render() {
    if (!this._config) return;
    const s = this._getStateObj();
    const curZoneCfg = this._entities.find((e) => e.entity === this._activeEntity);
    const title = this._entities.length > 1
      ? (this._config.title || curZoneCfg?.name || s?.attributes?.friendly_name || this._activeEntity)
      : (this._config.title || s?.attributes?.friendly_name || this._activeEntity);
    const days = this._lang().days, dayLetters = this._lang().dayLetters;
    const isDhw = this._isDhw(), isOverlay = this._mode === "overlay", dirtyCount = this._dirtyDayCount();
    const overlays = this._getHaOverlays(), hasCal = Boolean(this._calendarEntity()), runnerOn = this._isRunnerActive(), hasRunner = Boolean(this._runnerEntity());
    const activeSchedule = isOverlay ? this._controllerSchedule : this._draftSchedule, daySps = activeSchedule?.[this._selectedDay]?.switchpoints || [];
    const cur = entityTempToC(s?.attributes?.current_temperature, this._hass), sp = entityTempToC(s?.attributes?.temperature, this._hass);
    const metaText = !s ? "" : isDhw ? (cur != null ? `${this._formatTemp(cur)} · ${s.state}` : s.state) : (cur != null && sp != null ? `${this._formatTemp(cur)} → ${this._formatTemp(sp)}` : s.state);

    const styles = `<style>
      :host{display:block}ha-card{padding:16px;color:var(--primary-text-color);font-family:var(--paper-font-body1_-_font-family,Roboto,sans-serif)}
      .header{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;flex-wrap:wrap}
      .title-group{display:flex;align-items:center;gap:8px;min-width:0}.title{font-size:16px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .meta-pill{font-size:12px;padding:2px 8px;border-radius:999px;background:var(--secondary-background-color,rgba(128,128,128,.15));color:var(--secondary-text-color);white-space:nowrap}
      .header-actions{display:flex;align-items:center;gap:6px}
      .zone-tabs{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}
      button{font:inherit;cursor:pointer;border:1px solid var(--divider-color,rgba(128,128,128,.3));background:var(--secondary-background-color,rgba(128,128,128,.12));color:var(--primary-text-color);border-radius:8px;padding:5px 10px;font-size:12px;display:inline-flex;align-items:center;gap:4px;transition:background .15s,border-color .15s}
      button:hover:not(:disabled){border-color:var(--primary-color)}button:disabled{opacity:.45;cursor:not-allowed}
      button.primary{background:var(--primary-color);color:var(--text-primary-color,#fff);border-color:var(--primary-color);font-weight:500}
      button.mode-overlay{background:rgba(139,92,246,.16);border-color:rgba(139,92,246,.5)}button.mode-sync{background:rgba(16,185,129,.15);border-color:rgba(16,185,129,.45)}
      .day-tabs{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin-bottom:12px}
      .day-tab{justify-content:center;padding:7px 2px;font-weight:500;position:relative}
      .day-tab.active{background:var(--primary-color);color:var(--text-primary-color,#fff);border-color:var(--primary-color)}
      .day-tab .dot,.day-tab .dot-ha{width:6px;height:6px;border-radius:50%;position:absolute;top:3px;right:3px}.day-tab .dot{background:#f59e0b}.day-tab .dot-ha{background:#a855f7}
      .timeline-wrap{margin-bottom:12px}.timeline-label{font-size:11px;color:var(--secondary-text-color);margin:5px 0 2px}
      .timeline{display:flex;height:24px;border-radius:6px;overflow:hidden;background:rgba(128,128,128,.15)}.timeline.compact{height:10px;opacity:.72}
      .seg{height:100%;display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:600;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.5);overflow:hidden;border-right:1px solid rgba(0,0,0,.15);box-sizing:border-box}
      .seg.seg-ha{background-image:repeating-linear-gradient(-45deg,rgba(255,255,255,.18) 0 4px,transparent 4px 8px);box-shadow:inset 0 0 0 1.5px rgba(168,85,247,.9)}
      .seg:last-child{border-right:none}.ticks{display:flex;justify-content:space-between;font-size:10px;color:var(--secondary-text-color);margin-top:2px}
      .slots{display:flex;flex-direction:column;gap:6px;margin-bottom:10px}
      .slot-row{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 10px;border-radius:10px;background:var(--secondary-background-color,rgba(128,128,128,.1))}
      .slot-row.ha-row{border:1px solid rgba(168,85,247,.4);background:rgba(139,92,246,.08)}.slot-row.ha-row.disabled{opacity:.55}
      .slot-left{display:flex;align-items:center;gap:6px;min-width:0;flex-wrap:wrap}.slot-right{display:flex;align-items:center;gap:5px;flex-shrink:0}
      .badge{font-size:10px;font-weight:600;padding:2px 6px;border-radius:999px;text-transform:uppercase;letter-spacing:.02em}
      .badge.evo{background:rgba(148,163,184,.2);color:var(--secondary-text-color)}.badge.ha{background:rgba(168,85,247,.22);color:#c084fc}
      .badge.rec{background:rgba(59,130,246,.18);color:#60a5fa;text-transform:none}.badge.clash{background:rgba(245,158,11,.22);color:#fbbf24;text-transform:none}
      .badge.zones{background:rgba(3,169,244,.2);color:#38bdf8;text-transform:none}
      .clash-warn{font-size:11px;color:#fbbf24;margin-top:6px;line-height:1.35}
      .hint-note{font-size:11px;color:var(--secondary-text-color);margin-top:4px;line-height:1.35}
      .ov-label{font-size:12px;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:140px}
      input[type="time"],input[type="text"],input[type="date"],input[type="number"],select{background:var(--card-background-color,transparent);color:var(--primary-text-color);border:1px solid var(--divider-color,rgba(128,128,128,.3));border-radius:6px;padding:5px 7px;font-size:13px;font-weight:500;font-family:inherit}
      input[type="number"]{width:62px;text-align:center}.time-ro{font-size:13px;font-weight:600;white-space:nowrap}
      .stepper{display:inline-flex;align-items:center;gap:6px}.stepper button{width:28px;height:28px;padding:0;justify-content:center;font-size:16px;font-weight:600}
      .temp-val{min-width:52px;text-align:center;font-size:13px;font-weight:600}.dhw-pill{min-width:48px;justify-content:center;font-weight:600}.dhw-pill.on{background:#f59e0b;color:#111;border-color:#f59e0b}
      .temp-chip{font-size:11px;font-weight:600;padding:3px 6px;border-radius:6px;background:rgba(239,68,68,.18);color:#f87171;white-space:nowrap}
      .icon-btn{padding:4px 6px;border-color:transparent;background:transparent;color:var(--secondary-text-color)}.icon-btn:hover{color:var(--primary-color)}
      .del-btn{padding:4px 6px;color:var(--error-color,#ef4444);border-color:transparent;background:transparent}
      .toolbar{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
      .panel{margin-top:10px;padding:12px;border-radius:10px;border:1px solid var(--divider-color,rgba(128,128,128,.3));background:var(--secondary-background-color,rgba(128,128,128,.08))}
      .panel.warn{border-color:rgba(245,158,11,.55);background:rgba(245,158,11,.1)}
      .panel-title{font-size:13px;font-weight:600;margin-bottom:8px}.panel-desc{font-size:12px;color:var(--secondary-text-color);margin-bottom:8px;line-height:1.4}
      .form-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px}
      .form-field{display:flex;flex-direction:column;gap:4px;font-size:11px;color:var(--secondary-text-color)}.form-field.full{grid-column:1 / -1}
      .btn-row{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;align-items:center}
      .chip-btn.selected,.day-circle.selected{background:var(--primary-color);color:var(--text-primary-color,#fff);border-color:var(--primary-color)}
      .day-circle{width:32px;height:32px;border-radius:50%;padding:0;justify-content:center;font-weight:600}
      .custom-box{margin-top:8px;padding:10px;border-radius:8px;border:1px solid var(--divider-color,rgba(128,128,128,.25));background:rgba(128,128,128,.06);display:flex;flex-direction:column;gap:10px}
      .radio-row{display:flex;align-items:center;gap:8px;font-size:12px;color:var(--primary-text-color)}
      .save-bar{margin-top:12px;padding:10px;border-radius:10px;background:rgba(245,158,11,.14);border:1px solid rgba(245,158,11,.45);display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
      .save-bar .unsaved-text{font-size:12px;font-weight:500}.save-actions{display:flex;gap:6px}
      .status-banner{margin-top:10px;padding:8px 10px;border-radius:8px;font-size:12px}
      .status-banner.ok{background:rgba(16,185,129,.16);color:var(--success-color,#10b981)}.status-banner.err{background:rgba(239,68,68,.16);color:var(--error-color,#ef4444)}
      .empty{text-align:center;padding:18px 8px;color:var(--secondary-text-color);font-size:13px}
      .inline-check{display:flex;align-items:center;gap:6px;font-size:12px;color:var(--primary-text-color);margin:6px 0}
      .runner-pill{font-size:11px;padding:3px 8px;border-radius:999px}
      .runner-pill.on{background:rgba(16,185,129,.16);border-color:rgba(16,185,129,.45);color:#34d399}
      .runner-pill.off{background:rgba(245,158,11,.16);border-color:rgba(245,158,11,.45);color:#fbbf24}
    </style>`;

    const zoneTabsHtml = this._entities.length > 1
      ? `<div class="zone-tabs">${this._entities.map((item) => {
          const st = this._hass?.states?.[item.entity];
          const lbl = item.name || st?.attributes?.friendly_name || item.entity;
          return `<button class="chip-btn ${item.entity === this._activeEntity ? "selected" : ""}" data-zone="${escapeHtml(item.entity)}">${escapeHtml(lbl)}</button>`;
        }).join("")}</div>`
      : "";

    if (!s) { this.shadowRoot.innerHTML = `${styles}<ha-card>${zoneTabsHtml}<div class="empty">${escapeHtml(this._t("entityMissing", { entity: this._activeEntity }))}</div></ha-card>`; this._bindEvents(); return; }

    let bodyHtml;
    if (!activeSchedule) {
      bodyHtml = `<div class="empty"><p>${escapeHtml(this._t("noSchedule"))}</p><button class="primary" id="btn-load-now" ${this._busy ? "disabled" : ""}>${escapeHtml(this._busy === "pull" ? this._t("pulling") : this._t("loadNow"))}</button></div>`;
    } else {
      const dayTabsHtml = days.map((d, idx) => {
        const active = idx === this._selectedDay ? "active" : "";
        let dot = "";
        if (!isOverlay && this._isDayDirty(idx)) dot = `<span class="dot"></span>`;
        else if (isOverlay && overlays.some((o) => o.active && o.days.includes(idx))) dot = `<span class="dot-ha"></span>`;
        return `<button class="day-tab ${active}" data-day="${idx}">${escapeHtml(d)}${dot}</button>`;
      }).join("");

      const evoBaseSegs = this._buildBaseSegments(this._controllerSchedule, this._selectedDay);
      let timelineHtml;
      if (isOverlay) {
        const dayHasActive = overlays.some((o) => o.active && o.days.includes(this._selectedDay));
        const combinedSegs = this._applyOverlaysToSegments(evoBaseSegs, this._selectedDay, overlays);
        timelineHtml = `<div class="timeline-wrap">${dayHasActive ? `<div class="timeline-label">${escapeHtml(this._t("effectiveTimeline"))}</div>` : ""}${this._renderSegmentsHtml(combinedSegs, false)}${dayHasActive ? `<div class="timeline-label">${escapeHtml(this._t("controllerOverlay"))}</div>${this._renderSegmentsHtml(evoBaseSegs, true)}` : ""}<div class="ticks"><span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>24:00</span></div></div>`;
      } else {
        const draftSegs = this._buildBaseSegments(this._draftSchedule, this._selectedDay), showDiff = this._isDayDirty(this._selectedDay);
        timelineHtml = `<div class="timeline-wrap">${showDiff ? `<div class="timeline-label">${escapeHtml(this._t("draftTimeline"))}</div>` : ""}${this._renderSegmentsHtml(draftSegs, false)}${showDiff ? `<div class="timeline-label">${escapeHtml(this._t("controllerOverlay"))}</div>${this._renderSegmentsHtml(evoBaseSegs, true)}` : ""}<div class="ticks"><span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>24:00</span></div></div>`;
      }

      let slotsHtml;
      if (isOverlay) {
        const unified = [];
        daySps.forEach((spItem) => unified.push({ sortMin: timeToMinutes(spItem.time_of_day), kind: "evohome", spItem }));
        overlays.forEach((ov) => { if (ov.days.includes(this._selectedDay)) ov.slots.forEach((slot) => unified.push({ sortMin: slot.startMin, kind: "ha", ov, slot })); });
        unified.sort((a, b) => a.sortMin - b.sortMin);
        slotsHtml = unified.map((item) => {
          if (item.kind === "evohome") {
            const spItem = item.spItem;
            const valHtml = isDhw ? `<button class="dhw-pill ${spItem.enabled ? "on" : ""}" disabled>${spItem.enabled ? this._t("on") : this._t("off")}</button>` : `<span class="temp-val">${this._formatTemp(spItem.heat_setpoint)}</span>`;
            return `<div class="slot-row"><div class="slot-left"><span class="time-ro">${escapeHtml(spItem.time_of_day)}</span><span class="badge evo">${escapeHtml(this._t("evohomeBadge"))}</span></div><div class="slot-right">${valHtml}</div></div>`;
          }
          const { ov, slot } = item, timeRange = slot.stopStr ? `${slot.startStr}–${slot.stopStr}` : slot.startStr;
          const clashSp = ov.active ? daySps.find((sp) => { const m = timeToMinutes(sp.time_of_day); return m === slot.startMin || (slot.stopMin != null && m > slot.startMin && m < slot.stopMin); }) : null;
          let valHtml = "";
          if (isDhw) {
            const statePill = slot.enabled != null ? `<button class="dhw-pill ${slot.enabled ? "on" : ""}" disabled>${slot.enabled ? this._t("on") : this._t("off")}</button>` : "";
            const tempText = slot.tempC != null ? (slot.restoreTempC != null && slot.restoreTempC !== slot.tempC ? `${this._formatTemp(slot.tempC, 0)}→${this._formatTemp(slot.restoreTempC, 0)}` : this._formatTemp(slot.tempC, 0)) : "";
            valHtml = `${statePill}${tempText ? `<span class="temp-chip">${escapeHtml(tempText)}</span>` : ""}`;
          } else if (slot.tempC != null) valHtml = `<span class="temp-val">${this._formatTemp(slot.tempC)}</span>`;
          const zonesBadge = ov.entities && ov.entities.length > 1 ? `<span class="badge zones" title="${escapeHtml(ov.entities.join(", "))}">${escapeHtml(this._t("sharedZonesBadge", { n: ov.entities.length }))}</span>` : "";
          return `<div class="slot-row ha-row ${ov.active ? "" : "disabled"}"><div class="slot-left"><span class="time-ro">${escapeHtml(timeRange)}</span><span class="badge ha">${escapeHtml(this._t("haBadge"))}</span>${ov.recurrence ? `<span class="badge rec">${escapeHtml(ov.recurrence)}</span>` : ""}${zonesBadge}${clashSp ? `<span class="badge clash">${escapeHtml(this._t("clashBadge", { time: clashSp.time_of_day }))}</span>` : ""}<span class="ov-label" title="${escapeHtml(ov.name)}">${escapeHtml(ov.name)}</span></div><div class="slot-right">${valHtml}<button class="icon-btn" data-edit-ov="${escapeHtml(ov.uid)}" title="Edit">✎</button><button class="del-btn" data-del-ov="${escapeHtml(ov.uid)}" title="Delete">✕</button></div></div>`;
        }).join("");
      } else {
        slotsHtml = daySps.map((spItem, idx) => {
          const timeHtml = `<input type="time" step="${(this._config.time_step || 10) * 60}" value="${escapeHtml(spItem.time_of_day)}" data-time-idx="${idx}" />`;
          const valHtml = isDhw ? `<button class="dhw-pill ${spItem.enabled ? "on" : ""}" data-dhw-idx="${idx}">${spItem.enabled ? this._t("on") : this._t("off")}</button>` : `<div class="stepper"><button data-temp-dec="${idx}">−</button><span class="temp-val">${this._formatTemp(spItem.heat_setpoint)}</span><button data-temp-inc="${idx}">+</button></div>`;
          const delHtml = `<button class="del-btn" data-del-idx="${idx}" ${daySps.length <= 1 ? "disabled" : ""} title="Delete">✕</button>`;
          return `<div class="slot-row">${timeHtml}${valHtml}${delHtml}</div>`;
        }).join("");
      }

      const toolbarHtml = isOverlay
        ? (hasCal ? `<div class="toolbar"><button id="btn-add-ov-toggle">${escapeHtml(this._t("addOverlay"))}</button>${hasRunner ? `<button id="btn-runner" class="runner-pill ${runnerOn ? "on" : "off"}">${runnerOn ? "● Overlays Active" : "⏸ Overlays Paused"}</button>` : ""}</div>` : `<div class="panel-desc">${escapeHtml(this._t("backendMissing"))}</div>`)
        : `<div class="toolbar"><button id="btn-add" ${daySps.length >= this._config.max_switchpoints ? "disabled" : ""}>${escapeHtml(this._t("addSlot"))}</button><button id="btn-copy-toggle">${escapeHtml(this._t("copyDay"))}</button></div>`;

      let overlayFormHtml = "";
      if (isOverlay && this._showOverlayForm && hasCal) {
        const f = this._overlayForm, isEdit = Boolean(this._editingEvent);
        const valFields = isDhw
          ? `<div class="form-field full"><div class="btn-row" style="margin-top:0"><button class="chip-btn ${f.dhwMode === "on" ? "selected" : ""}" data-ov-dhw="on">${escapeHtml(this._t("on"))}</button><button class="chip-btn ${f.dhwMode === "off" ? "selected" : ""}" data-ov-dhw="off">${escapeHtml(this._t("off"))}</button></div>${f.dhwMode === "on" ? `<label class="inline-check"><input type="checkbox" id="ov-use-temp" ${f.useDhwTemp ? "checked" : ""} />${escapeHtml(this._t("setDhwTemp"))}</label>${f.useDhwTemp ? `<div class="form-grid" style="margin-bottom:0"><div class="form-field"><span>${escapeHtml(this._t("targetTemp"))}</span><div class="stepper"><button id="ov-dhw-dec">−</button><span class="temp-val">${this._formatTemp(f.dhwTempC, 0)}</span><button id="ov-dhw-inc">+</button></div></div><div class="form-field"><span>${escapeHtml(this._t("restoreTemp"))}</span><div class="stepper"><button id="ov-res-dec">−</button><span class="temp-val">${this._formatTemp(f.restoreDhwTempC, 0)}</span><button id="ov-res-inc">+</button></div></div></div>` : ""}` : ""}</div>`
          : `<div class="form-field full"><span>${escapeHtml(this._t("targetTemp"))}</span><div class="stepper"><button id="ov-temp-dec">−</button><span class="temp-val">${this._formatTemp(f.tempC)}</span><button id="ov-temp-inc">+</button></div></div>`;
        const showWeekDays = f.recPreset === "weekly" || (f.recPreset === "custom" && f.customUnit === "WEEKLY");
        const dayCirclesHtml = showWeekDays ? `<div class="form-field full"><span>${escapeHtml(this._t("repeatsOn"))}</span><div class="btn-row" style="margin-top:2px">${dayLetters.map((l, i) => `<button class="day-circle ${f.days.has(i) ? "selected" : ""}" data-ov-day="${i}" title="${escapeHtml(days[i])}">${escapeHtml(l)}</button>`).join("")}</div></div>` : "";
        const customRecHtml = f.recPreset === "custom"
          ? `<div class="custom-box"><div class="form-field"><span>${escapeHtml(this._t("repeatsEvery"))}</span><div class="btn-row" style="margin-top:2px"><input type="number" id="ov-interval" min="1" max="99" value="${f.customInterval}" /><select id="ov-unit"><option value="DAILY" ${f.customUnit === "DAILY" ? "selected" : ""}>${escapeHtml(this._t("unitDay"))}</option><option value="WEEKLY" ${f.customUnit === "WEEKLY" ? "selected" : ""}>${escapeHtml(this._t("unitWeek"))}</option><option value="MONTHLY" ${f.customUnit === "MONTHLY" ? "selected" : ""}>${escapeHtml(this._t("unitMonth"))}</option><option value="YEARLY" ${f.customUnit === "YEARLY" ? "selected" : ""}>${escapeHtml(this._t("unitYear"))}</option></select></div></div>${dayCirclesHtml}<div class="form-field"><span>${escapeHtml(this._t("ends"))}</span><label class="radio-row"><input type="radio" name="ov-ends" value="never" ${f.endsMode === "never" ? "checked" : ""} />${escapeHtml(this._t("endsNever"))}</label><label class="radio-row"><input type="radio" name="ov-ends" value="on" ${f.endsMode === "on" ? "checked" : ""} />${escapeHtml(this._t("endsOn"))} <input type="date" id="ov-ends-date" value="${escapeHtml(f.endsDate)}" ${f.endsMode !== "on" ? "disabled" : ""} /></label><label class="radio-row"><input type="radio" name="ov-ends" value="after" ${f.endsMode === "after" ? "checked" : ""} />${escapeHtml(this._t("endsAfter"))} <input type="number" id="ov-ends-count" min="1" max="999" value="${f.endsCount}" ${f.endsMode !== "after" ? "disabled" : ""} /> ${escapeHtml(this._t("occurrences"))}</label></div></div>`
          : dayCirclesHtml;
        const heatingZones = !isDhw ? this._heatingZones() : [];
        let zonesPickerHtml = "";
        if (heatingZones.length > 1) {
          const selZones = f.zones instanceof Set ? f.zones : new Set([this._activeEntity]);
          const allSelected = heatingZones.every((z) => selZones.has(z.entity));
          const clashWarnings = this._findMultiZoneClashes(f);
          const clashHtml = clashWarnings.length > 0 ? `<div class="clash-warn">${clashWarnings.map((w) => `⚠ ${escapeHtml(w)}`).join("<br/>")}</div>` : "";
          const bpHintHtml = selZones.size > 1 ? `<div class="hint-note">${escapeHtml(this._t("multiZoneBlueprintHint"))}</div>` : "";
          zonesPickerHtml = `<div class="form-field full" style="margin-top:8px"><span>${escapeHtml(this._t("applyToZones"))}</span><div class="btn-row" style="margin-top:2px"><button id="ov-zones-all" class="chip-btn ${allSelected ? "selected" : ""}">${escapeHtml(this._t("allZones"))}</button>${heatingZones.map((z) => `<button class="chip-btn ${selZones.has(z.entity) ? "selected" : ""}" data-ov-zone="${escapeHtml(z.entity)}">${escapeHtml(z.label)}</button>`).join("")}</div>${clashHtml}${bpHintHtml}</div>`;
        }
        overlayFormHtml = `<div class="panel"><div class="panel-title">${escapeHtml(isEdit ? this._t("editOverlay") : this._t("addOverlay"))}</div><div class="form-grid"><div class="form-field full"><span>${escapeHtml(this._t("overlayName"))}</span><input type="text" id="ov-name" value="${escapeHtml(f.name)}" placeholder="${isDhw ? "e.g. Legionella 60°C" : "e.g. WFH Boost"}" /></div><div class="form-field full"><span>${escapeHtml(this._t("startDate"))}</span><input type="date" id="ov-date" value="${escapeHtml(f.startDate)}" /></div><div class="form-field"><span>${escapeHtml(this._t("startTime"))}</span><input type="time" id="ov-start" value="${escapeHtml(f.start)}" /></div><div class="form-field"><span>${escapeHtml(this._t("stopTime"))}</span><input type="time" id="ov-stop" value="${escapeHtml(f.stop)}" /></div>${valFields}<div class="form-field full"><span>${escapeHtml(this._t("repeat"))}</span><select id="ov-rec-preset"><option value="none" ${f.recPreset === "none" ? "selected" : ""}>${escapeHtml(this._t("recNone"))}</option><option value="daily" ${f.recPreset === "daily" ? "selected" : ""}>${escapeHtml(this._t("recDaily"))}</option><option value="weekly" ${f.recPreset === "weekly" ? "selected" : ""}>${escapeHtml(this._t("recWeekly"))}</option><option value="monthly" ${f.recPreset === "monthly" ? "selected" : ""}>${escapeHtml(this._t("recMonthly"))}</option><option value="yearly" ${f.recPreset === "yearly" ? "selected" : ""}>${escapeHtml(this._t("recYearly"))}</option><option value="custom" ${f.recPreset === "custom" ? "selected" : ""}>${escapeHtml(this._t("recCustom"))}</option></select></div></div>${customRecHtml}${zonesPickerHtml}<div class="btn-row"><button class="primary" id="ov-submit" ${this._busy ? "disabled" : ""}>${escapeHtml(this._busy === "overlay" ? this._t("creating") : isEdit ? this._t("update") : this._t("create"))}</button><button id="ov-cancel">${escapeHtml(this._t("cancel"))}</button></div></div>`;
      }

      let switchDialogHtml = "";
      if (this._showSwitchDialog) {
        const activeOvs = overlays.filter((o) => o.active), hasNonEvo = activeOvs.some((o) => o.slots.some((sl) => !sl.canPushToEvohome || sl.hasDhwTemp));
        switchDialogHtml = `<div class="panel warn"><div class="panel-title">⚠️ ${escapeHtml(this._t("switchWarnTitle", { n: activeOvs.length }))}</div><div class="panel-desc">${escapeHtml(this._t("switchWarnBody"))}</div>${hasNonEvo ? `<div class="panel-desc" style="color:var(--primary-text-color)">${escapeHtml(this._t("switchWarnNonEvo"))}</div>` : ""}<div class="btn-row"><button class="primary" id="sw-push">${escapeHtml(this._t("switchPush"))}</button><button id="sw-keep">${escapeHtml(this._t("switchKeep"))}</button><button id="sw-cancel">${escapeHtml(this._t("cancel"))}</button></div></div>`;
      }

      const copyPanelHtml = !isOverlay && this._showCopy
        ? `<div class="panel"><div class="panel-title">${escapeHtml(this._t("copyTo", { day: days[this._selectedDay] }))}</div><div class="btn-row"><button id="copy-weekdays">${escapeHtml(this._t("weekdays"))}</button><button id="copy-weekends">${escapeHtml(this._t("weekends"))}</button><button id="copy-all">${escapeHtml(this._t("allDays"))}</button></div><div class="btn-row">${days.map((d, i) => `<button class="chip-btn ${this._copyTargets.has(i) ? "selected" : ""}" data-copy-day="${i}" ${i === this._selectedDay ? "disabled" : ""}>${escapeHtml(d)}</button>`).join("")}</div><div class="btn-row"><button class="primary" id="copy-apply" ${this._copyTargets.size === 0 ? "disabled" : ""}>${escapeHtml(this._t("applyCopy"))}</button><button id="copy-cancel">${escapeHtml(this._t("cancel"))}</button></div></div>`
        : "";

      const saveBarHtml = !isOverlay && dirtyCount > 0
        ? `<div class="save-bar"><span class="unsaved-text">${escapeHtml(this._t("unsaved", { n: dirtyCount }))}</span><div class="save-actions"><button id="btn-discard" ${this._busy ? "disabled" : ""}>${escapeHtml(this._t("discard"))}</button><button class="primary" id="btn-save" ${this._busy ? "disabled" : ""}>${escapeHtml(this._busy === "save" ? this._t("saving") : this._t("save"))}</button></div></div>`
        : "";

      bodyHtml = `<div class="day-tabs">${dayTabsHtml}</div>${timelineHtml}<div class="slots">${slotsHtml}</div>${toolbarHtml}${overlayFormHtml}${switchDialogHtml}${copyPanelHtml}${saveBarHtml}`;
    }

    const statusHtml = this._statusMsg ? `<div class="status-banner ${this._statusMsg.type}">${escapeHtml(this._statusMsg.text)}</div>` : "";
    this.shadowRoot.innerHTML = `${styles}<ha-card><div class="header"><div class="title-group"><span class="title">${escapeHtml(title)}</span><span class="meta-pill">${escapeHtml(metaText)}</span></div><div class="header-actions"><button id="btn-mode" class="${isOverlay ? "mode-overlay" : "mode-sync"}">${isOverlay ? `🧩 ${escapeHtml(this._t("overlayMode"))}` : `⇄ ${escapeHtml(this._t("syncMode"))}`}</button><button id="btn-pull" ${this._busy ? "disabled" : ""} title="${escapeHtml(this._t("pull"))}">${this._busy === "pull" ? "…" : "↻"}</button></div></div>${zoneTabsHtml}${bodyHtml}${statusHtml}</ha-card>`;
    this._bindEvents();
  }
  _bindEvents() {
    const r = this.shadowRoot;
    r.querySelectorAll("[data-zone]").forEach((el) => el.addEventListener("click", () => this._selectZone(el.dataset.zone)));
    r.getElementById("btn-pull")?.addEventListener("click", () => this._pullFromController());
    r.getElementById("btn-load-now")?.addEventListener("click", () => this._pullFromController());
    r.getElementById("btn-mode")?.addEventListener("click", () => this._requestModeToggle());
    r.getElementById("btn-runner")?.addEventListener("click", () => this._toggleRunner());
    r.getElementById("btn-add")?.addEventListener("click", () => this._addSwitchpoint());
    r.getElementById("btn-copy-toggle")?.addEventListener("click", () => { this._showCopy = !this._showCopy; this._copyTargets.clear(); this._render(); });
    r.getElementById("btn-save")?.addEventListener("click", () => this._saveToController());
    r.getElementById("btn-discard")?.addEventListener("click", () => this._discardChanges());
    r.querySelectorAll(".day-tab").forEach((el) => el.addEventListener("click", () => { this._selectedDay = Number(el.dataset.day); this._showCopy = false; this._render(); }));
    r.querySelectorAll("input[data-time-idx]").forEach((el) => el.addEventListener("change", () => this._updateSwitchpointTime(Number(el.dataset.timeIdx), el.value)));
    r.querySelectorAll("[data-temp-dec]").forEach((el) => el.addEventListener("click", () => this._stepTemp(Number(el.dataset.tempDec), -this._tempStepC())));
    r.querySelectorAll("[data-temp-inc]").forEach((el) => el.addEventListener("click", () => this._stepTemp(Number(el.dataset.tempInc), this._tempStepC())));
    r.querySelectorAll("[data-dhw-idx]").forEach((el) => el.addEventListener("click", () => this._toggleDhw(Number(el.dataset.dhwIdx))));
    r.querySelectorAll("[data-del-idx]").forEach((el) => el.addEventListener("click", () => this._removeSwitchpoint(Number(el.dataset.delIdx))));
    r.querySelectorAll("[data-edit-ov]").forEach((el) => el.addEventListener("click", () => this._openEditOverlayForm(el.dataset.editOv)));
    r.querySelectorAll("[data-del-ov]").forEach((el) => el.addEventListener("click", () => this._deleteCalendarOverlay(el.dataset.delOv)));
    r.getElementById("btn-add-ov-toggle")?.addEventListener("click", () => { if (this._showOverlayForm && !this._editingEvent) { this._showOverlayForm = false; this._render(); } else this._openAddOverlayForm(); });
    r.getElementById("ov-name")?.addEventListener("input", (e) => { this._overlayForm.name = e.target.value; });
    r.getElementById("ov-date")?.addEventListener("change", (e) => { this._overlayForm.startDate = e.target.value; if (!this._isDhw() && this._heatingZones().length > 1) this._render(); });
    r.getElementById("ov-start")?.addEventListener("change", (e) => { this._overlayForm.start = e.target.value; if (!this._isDhw() && this._heatingZones().length > 1) this._render(); });
    r.getElementById("ov-stop")?.addEventListener("change", (e) => { this._overlayForm.stop = e.target.value; if (!this._isDhw() && this._heatingZones().length > 1) this._render(); });
    r.getElementById("ov-use-temp")?.addEventListener("change", (e) => { this._overlayForm.useDhwTemp = e.target.checked; this._render(); });
    r.getElementById("ov-rec-preset")?.addEventListener("change", (e) => { this._overlayForm.recPreset = e.target.value; this._render(); });
    r.getElementById("ov-interval")?.addEventListener("change", (e) => { this._overlayForm.customInterval = Math.max(1, parseInt(e.target.value, 10) || 1); });
    r.getElementById("ov-unit")?.addEventListener("change", (e) => { this._overlayForm.customUnit = e.target.value; this._render(); });
    r.querySelectorAll("input[name='ov-ends']").forEach((el) => el.addEventListener("change", (e) => { this._overlayForm.endsMode = e.target.value; this._render(); }));
    r.getElementById("ov-ends-date")?.addEventListener("change", (e) => { this._overlayForm.endsDate = e.target.value; });
    r.getElementById("ov-ends-count")?.addEventListener("change", (e) => { this._overlayForm.endsCount = Math.max(1, parseInt(e.target.value, 10) || 1); });
    r.querySelectorAll("[data-ov-dhw]").forEach((el) => el.addEventListener("click", () => { this._overlayForm.dhwMode = el.dataset.ovDhw; this._render(); }));
    r.getElementById("ov-temp-dec")?.addEventListener("click", () => { this._overlayForm.tempC = Math.max(this._minTempC(), Math.round((this._overlayForm.tempC - this._tempStepC()) * 10) / 10); this._render(); });
    r.getElementById("ov-temp-inc")?.addEventListener("click", () => { this._overlayForm.tempC = Math.min(this._maxTempC(), Math.round((this._overlayForm.tempC + this._tempStepC()) * 10) / 10); this._render(); });
    r.getElementById("ov-dhw-dec")?.addEventListener("click", () => { this._overlayForm.dhwTempC = Math.max(35, this._overlayForm.dhwTempC - 1); this._render(); });
    r.getElementById("ov-dhw-inc")?.addEventListener("click", () => { this._overlayForm.dhwTempC = Math.min(80, this._overlayForm.dhwTempC + 1); this._render(); });
    r.getElementById("ov-res-dec")?.addEventListener("click", () => { this._overlayForm.restoreDhwTempC = Math.max(35, this._overlayForm.restoreDhwTempC - 1); this._render(); });
    r.getElementById("ov-res-inc")?.addEventListener("click", () => { this._overlayForm.restoreDhwTempC = Math.min(80, this._overlayForm.restoreDhwTempC + 1); this._render(); });
    r.querySelectorAll("[data-ov-day]").forEach((el) => el.addEventListener("click", () => { const d = Number(el.dataset.ovDay); if (this._overlayForm.days.has(d)) this._overlayForm.days.delete(d); else this._overlayForm.days.add(d); this._render(); }));
    r.getElementById("ov-zones-all")?.addEventListener("click", () => {
      const hz = this._heatingZones().map((z) => z.entity);
      const cur = this._overlayForm.zones instanceof Set ? this._overlayForm.zones : new Set([this._activeEntity]);
      this._overlayForm.zones = hz.every((e) => cur.has(e)) ? new Set([this._activeEntity]) : new Set(hz);
      this._render();
    });
    r.querySelectorAll("[data-ov-zone]").forEach((el) => el.addEventListener("click", () => {
      const ent = el.dataset.ovZone;
      if (!(this._overlayForm.zones instanceof Set)) this._overlayForm.zones = new Set([this._activeEntity]);
      if (this._overlayForm.zones.has(ent)) {
        if (this._overlayForm.zones.size > 1) this._overlayForm.zones.delete(ent);
      } else {
        this._overlayForm.zones.add(ent);
      }
      this._render();
    }));
    r.getElementById("ov-submit")?.addEventListener("click", () => this._submitOverlayForm());
    r.getElementById("ov-cancel")?.addEventListener("click", () => { this._showOverlayForm = false; this._editingEvent = null; this._render(); });
    r.getElementById("sw-push")?.addEventListener("click", () => this._confirmSwitchToSync(true));
    r.getElementById("sw-keep")?.addEventListener("click", () => this._confirmSwitchToSync(false));
    r.getElementById("sw-cancel")?.addEventListener("click", () => { this._showSwitchDialog = false; this._render(); });
    r.getElementById("copy-weekdays")?.addEventListener("click", () => { this._copyTargets = new Set([0, 1, 2, 3, 4].filter((d) => d !== this._selectedDay)); this._render(); });
    r.getElementById("copy-weekends")?.addEventListener("click", () => { this._copyTargets = new Set([5, 6].filter((d) => d !== this._selectedDay)); this._render(); });
    r.getElementById("copy-all")?.addEventListener("click", () => { this._copyTargets = new Set([0, 1, 2, 3, 4, 5, 6].filter((d) => d !== this._selectedDay)); this._render(); });
    r.querySelectorAll("[data-copy-day]").forEach((el) => el.addEventListener("click", () => { const d = Number(el.dataset.copyDay); if (this._copyTargets.has(d)) this._copyTargets.delete(d); else this._copyTargets.add(d); this._render(); }));
    r.getElementById("copy-apply")?.addEventListener("click", () => this._applyCopy());
    r.getElementById("copy-cancel")?.addEventListener("click", () => { this._showCopy = false; this._render(); });
  }
}

if (typeof customElements !== "undefined" && !customElements.get("ramses-schedule-card")) {
  customElements.define("ramses-schedule-card", RamsesScheduleCard);
}

export function formatDurationLabel(mins) {
  const m = Math.max(1, Math.round(Number(mins) || 60));
  if (m % 60 === 0) return `${m / 60}h`;
  if (m > 60) return `${Math.floor(m / 60)}h ${m % 60}m`;
  return `${m}m`;
}

export class RamsesBoostCard extends HTMLElement {
  static getStubConfig() {
    return {
      entity: "climate.living_room",
      title: "",
      boost_temp: 22.0,
      durations: [60, 120],
      show_temp_control: true,
    };
  }
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = null; this._hass = null;
    this._entities = []; this._activeEntity = null;
    this._boostTempC = 22.0;
    this._busy = false; this._statusMsg = null; this._statusTimer = null;
  }
  setConfig(config) {
    const list = Array.isArray(config?.entities) && config.entities.length > 0
      ? config.entities.map((e) => (typeof e === "string" ? { entity: e } : e)).filter((e) => e?.entity)
      : config?.entity ? [{ entity: config.entity, name: config.title }] : [];
    if (list.length === 0) throw new Error(I18N.en.configRequired);
    this._entities = list;
    this._activeEntity = list[0].entity;
    const durations = Array.isArray(config.durations) && config.durations.length > 0
      ? config.durations.map(Number).filter((n) => n > 0)
      : [60, 120];
    this._config = {
      boost_temp: 22.0,
      show_temp_control: true,
      ...config,
      durations,
      entity: this._activeEntity,
    };
    this._boostTempC = Number(this._config.boost_temp ?? 22.0);
    this._render();
  }
  set hass(hass) {
    this._hass = hass;
    this._render();
  }
  getCardSize() { return 3; }
  _getStateObj() { return this._hass && this._activeEntity ? this._hass.states[this._activeEntity] || null : null; }
  _isDhw() { return String(this._activeEntity || "").startsWith("water_heater."); }
  _lang() { const raw = (this._config?.language || this._hass?.locale?.language || this._hass?.language || "en").slice(0, 2).toLowerCase(); return I18N[raw] || I18N.en; }
  _t(key, vars = {}) { let str = this._lang()[key] ?? I18N.en[key] ?? key; for (const [k, v] of Object.entries(vars)) str = str.replace(`{${k}}`, String(v)); return str; }
  _tempUnit() { return this._config?.temperature_unit || this._hass?.config?.unit_system?.temperature || "°C"; }
  _isFahrenheit() { return this._tempUnit() === "°F"; }
  _formatTemp(tempC, decimals = 1) { if (tempC == null || isNaN(tempC)) return "--"; return this._isFahrenheit() ? `${((Number(tempC) * 9) / 5 + 32).toFixed(decimals)}°F` : `${Number(tempC).toFixed(decimals)}°C`; }
  _minTempC() {
    if (this._config?.min_temp != null) return Number(this._config.min_temp);
    const attrC = entityTempToC(this._getStateObj()?.attributes?.min_temp, this._hass);
    return attrC != null ? attrC : (this._isDhw() ? 35.0 : 5.0);
  }
  _maxTempC() {
    if (this._config?.max_temp != null) return Number(this._config.max_temp);
    const attrC = entityTempToC(this._getStateObj()?.attributes?.max_temp, this._hass);
    return attrC != null ? attrC : (this._isDhw() ? 80.0 : 35.0);
  }
  _tempStepC() { const s = this._getStateObj(); return this._isDhw() ? Number(this._config?.temp_step ?? 1.0) : Number(this._config?.temp_step ?? s?.attributes?.target_temp_step ?? 0.5); }
  _setStatus(type, text) { this._statusMsg = { type, text }; if (this._statusTimer) clearTimeout(this._statusTimer); this._statusTimer = setTimeout(() => { this._statusMsg = null; this._render(); }, 5000); this._render(); }
  _selectZone(entityId) {
    if (entityId === this._activeEntity) return;
    this._actionSeq = (this._actionSeq || 0) + 1;
    this._busy = false;
    this._activeEntity = entityId;
    this._config.entity = entityId;
    this._render();
  }
  _rfMaxAttempts() {
    if (this._rfConfig?.maxAttempts != null) return Math.max(1, Number(this._rfConfig.maxAttempts));
    if (this._config?.rf_retries != null) return Math.max(1, Number(this._config.rf_retries) + 1);
    return RF_DEFAULTS.maxAttempts;
  }
  async _triggerBoost(mins) {
    if (!this._hass || this._busy) return;
    const targetEntity = this._activeEntity;
    const isDhw = this._isDhw();
    const boostTempC = Number(this._boostTempC);
    const seq = (this._actionSeq || 0) + 1;
    this._actionSeq = seq;
    const maxAttempts = this._rfMaxAttempts();
    const retryDelayMs = this._rfConfig?.retryDelayMs ?? RF_DEFAULTS.retryDelayMs;
    const cooldownMs = this._rfConfig?.cooldownMs ?? 0;
    const isStale = () => this._actionSeq !== seq || this._activeEntity !== targetEntity;
    const rfOpts = {
      maxAttempts,
      retryDelayMs,
      cooldownMs,
      onQueued: () => { if (!isStale()) this._setStatus("ok", this._t("pullQueued")); },
      onRetry: (nextAttempt, total) => { if (!isStale()) this._setStatus("ok", this._t("pullRetrying", { n: nextAttempt, max: total })); },
    };
    this._busy = true; this._render();
    try {
      if (isDhw) {
        const dhwCfg = this._getStateObj()?.attributes?.params?.config;
        const overrun = dhwCfg?.overrun;
        const differential = dhwCfg?.differential;
        if (this._config.boost_temp != null && this._config.show_dhw_temp && overrun != null && differential != null) {
          await callRfWithRetry(
            () => this._hass.callService("ramses_cc", "set_dhw_params", {
              entity_id: targetEntity,
              setpoint: boostTempC,
              overrun: Number(overrun),
              differential: Number(differential),
            }),
            rfOpts
          );
          if (isStale()) return;
        }
        await callRfWithRetry(
          () => this._hass.callService("ramses_cc", "set_dhw_mode", {
            entity_id: targetEntity,
            mode: "temporary_override",
            active: true,
            duration: { minutes: Number(mins) },
          }),
          rfOpts
        );
      } else {
        await callRfWithRetry(
          () => this._hass.callService("ramses_cc", "set_zone_mode", {
            entity_id: targetEntity,
            mode: "temporary_override",
            setpoint: boostTempC,
            duration: { minutes: Number(mins) },
          }),
          rfOpts
        );
      }
      if (isStale()) return;
      this._busy = false;
      this._setStatus("ok", this._t("boostedOk", { dur: formatDurationLabel(mins) }));
    } catch (err) {
      if (isStale()) return;
      this._busy = false;
      const rawMsg = err?.message || String(err);
      const msg = isTransientRfError(err) ? this._t("pullRfFailed", { n: maxAttempts, err: rawMsg }) : rawMsg;
      this._setStatus("err", msg);
    }
  }
  async _resumeSchedule() {
    if (!this._hass || this._busy) return;
    const targetEntity = this._activeEntity;
    const service = this._isDhw() ? "reset_dhw_mode" : "reset_zone_mode";
    const seq = (this._actionSeq || 0) + 1;
    this._actionSeq = seq;
    const maxAttempts = this._rfMaxAttempts();
    const retryDelayMs = this._rfConfig?.retryDelayMs ?? RF_DEFAULTS.retryDelayMs;
    const cooldownMs = this._rfConfig?.cooldownMs ?? 0;
    const isStale = () => this._actionSeq !== seq || this._activeEntity !== targetEntity;
    this._busy = true; this._render();
    try {
      await callRfWithRetry(
        () => this._hass.callService("ramses_cc", service, { entity_id: targetEntity }),
        {
          maxAttempts,
          retryDelayMs,
          cooldownMs,
          onQueued: () => { if (!isStale()) this._setStatus("ok", this._t("pullQueued")); },
          onRetry: (nextAttempt, total) => { if (!isStale()) this._setStatus("ok", this._t("pullRetrying", { n: nextAttempt, max: total })); },
        }
      );
      if (isStale()) return;
      this._busy = false;
      this._setStatus("ok", this._t("resumedOk"));
    } catch (err) {
      if (isStale()) return;
      this._busy = false;
      const rawMsg = err?.message || String(err);
      const msg = isTransientRfError(err) ? this._t("pullRfFailed", { n: maxAttempts, err: rawMsg }) : rawMsg;
      this._setStatus("err", msg);
    }
  }
  _overrideBannerInfo(s) {
    const modeObj = s?.attributes?.mode || s?.attributes?.params?.mode;
    const m = modeObj?.mode;
    if (!m || m === "follow_schedule") return { active: false, text: this._t("followingSchedule") };
    if (modeObj?.until) {
      const d = new Date(modeObj.until);
      const timeStr = isNaN(d.getTime()) ? String(modeObj.until).slice(11, 16) : `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
      return { active: true, text: this._t("overrideUntil", { time: timeStr }) };
    }
    return { active: true, text: this._t("overridePerm") };
  }
  _render() {
    if (!this._config) return;
    const s = this._getStateObj();
    const isDhw = this._isDhw();
    const curZoneCfg = this._entities.find((e) => e.entity === this._activeEntity);
    const title = this._entities.length > 1
      ? (this._config.title || curZoneCfg?.name || s?.attributes?.friendly_name || this._activeEntity)
      : (this._config.title || s?.attributes?.friendly_name || this._activeEntity);
    const cur = entityTempToC(s?.attributes?.current_temperature, this._hass), sp = entityTempToC(s?.attributes?.temperature, this._hass);
    const metaText = !s ? "" : isDhw ? (cur != null ? `${this._formatTemp(cur)} · ${s.state}` : s.state) : (cur != null && sp != null ? `${this._formatTemp(cur)} → ${this._formatTemp(sp)}` : s.state);
    const ov = this._overrideBannerInfo(s);

    const styles = `<style>
      :host{display:block}ha-card{padding:14px 16px;color:var(--primary-text-color);font-family:var(--paper-font-body1_-_font-family,Roboto,sans-serif)}
      .header{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;flex-wrap:wrap}
      .title{font-size:15px;font-weight:600}.meta-pill{font-size:12px;padding:2px 8px;border-radius:999px;background:var(--secondary-background-color,rgba(128,128,128,.15));color:var(--secondary-text-color)}
      .zone-tabs,.btn-row{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;align-items:center}
      .ov-bar{font-size:12px;padding:6px 10px;border-radius:8px;margin-bottom:10px;display:flex;align-items:center;justify-content:space-between;gap:8px}
      .ov-bar.active{background:rgba(245,158,11,.15);border:1px solid rgba(245,158,11,.45);color:#fbbf24}
      .ov-bar.idle{background:var(--secondary-background-color,rgba(128,128,128,.1));color:var(--secondary-text-color)}
      button{font:inherit;cursor:pointer;border:1px solid var(--divider-color,rgba(128,128,128,.3));background:var(--secondary-background-color,rgba(128,128,128,.12));color:var(--primary-text-color);border-radius:8px;padding:6px 12px;font-size:12px;font-weight:500;display:inline-flex;align-items:center;gap:4px}
      button:hover:not(:disabled){border-color:var(--primary-color)}button:disabled{opacity:.45;cursor:not-allowed}
      button.boost{background:rgba(245,158,11,.16);border-color:rgba(245,158,11,.5);color:#fbbf24}
      button.selected{background:var(--primary-color);color:var(--text-primary-color,#fff);border-color:var(--primary-color)}
      .temp-row{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;padding:6px 10px;border-radius:8px;background:var(--secondary-background-color,rgba(128,128,128,.08))}
      .stepper{display:inline-flex;align-items:center;gap:6px}.stepper button{width:28px;height:28px;padding:0;justify-content:center;font-size:16px;font-weight:600}
      .temp-val{min-width:54px;text-align:center;font-size:14px;font-weight:600}
      .status-banner{margin-top:8px;padding:7px 10px;border-radius:8px;font-size:12px}
      .status-banner.ok{background:rgba(16,185,129,.16);color:var(--success-color,#10b981)}.status-banner.err{background:rgba(239,68,68,.16);color:var(--error-color,#ef4444)}
    </style>`;

    const zoneTabsHtml = this._entities.length > 1
      ? `<div class="zone-tabs">${this._entities.map((item) => {
          const st = this._hass?.states?.[item.entity];
          return `<button class="${item.entity === this._activeEntity ? "selected" : ""}" data-zone="${escapeHtml(item.entity)}">${escapeHtml(item.name || st?.attributes?.friendly_name || item.entity)}</button>`;
        }).join("")}</div>`
      : "";

    if (!s) {
      this.shadowRoot.innerHTML = `${styles}<ha-card>${zoneTabsHtml}<div style="font-size:13px;color:var(--secondary-text-color)">${escapeHtml(this._t("entityMissing", { entity: this._activeEntity }))}</div></ha-card>`;
      this._bindEvents();
      return;
    }

    const tempCtrlHtml = !isDhw && this._config.show_temp_control
      ? `<div class="temp-row"><span style="font-size:12px;color:var(--secondary-text-color)">${escapeHtml(this._t("boostTarget"))}</span><div class="stepper"><button id="b-dec">−</button><span class="temp-val">${this._formatTemp(this._boostTempC)}</span><button id="b-inc">+</button></div></div>`
      : "";

    const durBtnsHtml = this._config.durations
      .map((m) => `<button class="boost" data-boost-min="${m}" ${this._busy ? "disabled" : ""}>🔥 ${escapeHtml(formatDurationLabel(m))}</button>`)
      .join("");

    const statusHtml = this._statusMsg ? `<div class="status-banner ${this._statusMsg.type}">${escapeHtml(this._statusMsg.text)}</div>` : "";

    this.shadowRoot.innerHTML = `${styles}<ha-card>
      <div class="header"><span class="title">${escapeHtml(title)}</span><span class="meta-pill">${escapeHtml(metaText)}</span></div>
      ${zoneTabsHtml}
      <div class="ov-bar ${ov.active ? "active" : "idle"}"><span>${ov.active ? "🔥 " : ""}${escapeHtml(ov.text)}</span></div>
      ${tempCtrlHtml}
      <div class="btn-row" style="margin-bottom:0">${durBtnsHtml}<button id="b-resume" ${this._busy ? "disabled" : ""}>↺ ${escapeHtml(this._t("resumeSchedule"))}</button></div>
      ${statusHtml}
    </ha-card>`;
    this._bindEvents();
  }
  _bindEvents() {
    const r = this.shadowRoot;
    r.querySelectorAll("[data-zone]").forEach((el) => el.addEventListener("click", () => this._selectZone(el.dataset.zone)));
    r.getElementById("b-dec")?.addEventListener("click", () => { this._boostTempC = Math.max(this._minTempC(), Math.round((this._boostTempC - this._tempStepC()) * 10) / 10); this._render(); });
    r.getElementById("b-inc")?.addEventListener("click", () => { this._boostTempC = Math.min(this._maxTempC(), Math.round((this._boostTempC + this._tempStepC()) * 10) / 10); this._render(); });
    r.querySelectorAll("[data-boost-min]").forEach((el) => el.addEventListener("click", () => this._triggerBoost(Number(el.dataset.boostMin))));
    r.getElementById("b-resume")?.addEventListener("click", () => this._resumeSchedule());
  }
}

if (typeof customElements !== "undefined" && !customElements.get("ramses-boost-card")) {
  customElements.define("ramses-boost-card", RamsesBoostCard);
}
if (typeof window !== "undefined") {
  window.customCards = window.customCards || [];
  if (!window.customCards.some((c) => c.type === "ramses-schedule-card")) {
    window.customCards.push({
      type: "ramses-schedule-card",
      name: "RAMSES Schedule Card",
      description: "Two-way Evohome / RAMSES-II heating & hot water schedule editor with native HA Local Calendar overlays.",
      preview: false,
    });
  }
  if (!window.customCards.some((c) => c.type === "ramses-boost-card")) {
    window.customCards.push({
      type: "ramses-boost-card",
      name: "RAMSES Boost Card",
      description: "Quick timed heating & hot water boost card with override status and 1-tap Resume Schedule for ramses_cc.",
      preview: false,
    });
  }
  console.info(
    `%c RAMSES-SCHEDULE-CARD %c v${CARD_VERSION} `,
    "color:#fff;background:#8b5cf6;font-weight:700;padding:2px 4px;border-radius:3px 0 0 3px",
    "color:#c084fc;background:#222;font-weight:700;padding:2px 4px;border-radius:0 3px 3px 0"
  );
}
