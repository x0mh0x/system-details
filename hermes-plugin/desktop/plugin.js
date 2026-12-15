// System Details — Hermes Desktop Plugin (Built Artifact · Husain Bento UI)
// Built deterministically from hermes-plugin/desktop-src via esbuild.
// Strictly read-only. External imports ONLY: @hermes/plugin-sdk, react, react/jsx-runtime.

// src/plugin.tsx
import { ROUTES_AREA, SIDEBAR_NAV_AREA } from "@hermes/plugin-sdk";

// src/state/navigation.ts
import { atom } from "@hermes/plugin-sdk";
var NAV_TABS = [
  {
    id: "overview",
    label: "Overview",
    description: "System health summary across all six intelligence domains"
  },
  {
    id: "domains",
    label: "Domains",
    description: "Dedicated Hardware, Power, Storage, Network, Security, and Services explorers"
  },
  {
    id: "incidents",
    label: "Incidents",
    description: "Active and historical correlated incidents with backend provenance"
  },
  {
    id: "observations",
    label: "Observations",
    description: "Normalized read-only telemetry records with availability and freshness context"
  },
  {
    id: "collectors",
    label: "Collectors",
    description: "Collector availability, cadence, freshness, and permission boundaries"
  }
];
var INITIAL_LIVE_STATE = {
  socketCount: 0,
  eventBusCount: 0,
  lastSeq: null,
  lastTimestamp: null,
  lastSource: "none"
};
var $activeTab = atom("overview");
var $selectedDomain = atom("hardware");
var $selectedIncidentId = atom(null);
var $selectedObservationId = atom(null);
var $selectedCollector = atom(null);
var $observationDomainFilter = atom("all");
var $liveState = atom(INITIAL_LIVE_STATE);
function setActiveTab(tab) {
  $activeTab.set(tab);
}
function openDomain(domain) {
  $selectedDomain.set(domain);
  $activeTab.set("domains");
}
function openIncidentDetail(incidentId) {
  $selectedIncidentId.set(incidentId);
  $activeTab.set("incidents");
}
function openObservationDetail(observationId, domain) {
  $selectedObservationId.set(observationId);
  if (domain) {
    $observationDomainFilter.set(domain);
  }
  $activeTab.set("observations");
}
function recordLiveTick(source, payload) {
  const current = $liveState.get();
  $liveState.set({
    socketCount: current.socketCount + (source === "socket" ? 1 : 0),
    eventBusCount: current.eventBusCount + (source === "event-bus" ? 1 : 0),
    lastSeq: typeof payload?.seq === "number" ? payload.seq : current.lastSeq,
    lastTimestamp: typeof payload?.timestamp === "string" ? payload.timestamp : current.lastTimestamp,
    lastSource: source
  });
}
function resetPluginState() {
  $activeTab.set("overview");
  $selectedDomain.set("hardware");
  $selectedIncidentId.set(null);
  $selectedObservationId.set(null);
  $selectedCollector.set(null);
  $observationDomainFilter.set("all");
  $liveState.set(INITIAL_LIVE_STATE);
}

// src/state/theme.ts
import { atom as atom2 } from "@hermes/plugin-sdk";
var THEME_STORAGE_KEY = "husain-theme";
var THEME_CHANGE_EVENT = "husain:themechange";
function readStoredTheme() {
  try {
    if (typeof globalThis !== "undefined" && "localStorage" in globalThis) {
      const saved = globalThis.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === "light" || saved === "dark") {
        return saved;
      }
    }
  } catch {
  }
  try {
    if (typeof document !== "undefined") {
      const rootEl = document.documentElement;
      const attr = rootEl?.getAttribute?.("data-theme");
      if (attr === "light" || attr === "dark") {
        return attr;
      }
      if (rootEl?.classList?.contains("dark")) {
        return "dark";
      }
    }
    if (typeof globalThis !== "undefined" && typeof globalThis.matchMedia === "function") {
      const mq = globalThis.matchMedia(
        "(prefers-color-scheme: light)"
      );
      if (mq.matches) {
        return "light";
      }
    }
  } catch {
  }
  return "dark";
}
var $theme = atom2(readStoredTheme());
function setTheme(next) {
  $theme.set(next);
  try {
    if (typeof globalThis !== "undefined" && "localStorage" in globalThis) {
      globalThis.localStorage.setItem(THEME_STORAGE_KEY, next);
    }
  } catch {
  }
  try {
    if (typeof globalThis !== "undefined" && typeof globalThis.dispatchEvent === "function" && typeof CustomEvent === "function") {
      globalThis.dispatchEvent(new CustomEvent(THEME_CHANGE_EVENT, { detail: { theme: next } }));
    }
  } catch {
  }
}
function toggleTheme() {
  const next = $theme.get() === "dark" ? "light" : "dark";
  setTheme(next);
  return next;
}
function resetThemeState() {
  $theme.set(readStoredTheme());
}

// src/views/SystemDetailsShell.tsx
import { host, useValue } from "@hermes/plugin-sdk";

// src/api/queries.ts
import { useQuery } from "@hermes/plugin-sdk";
import { useMemo } from "react";

// src/api/types.ts
var ALL_DOMAINS = [
  "hardware",
  "power",
  "storage",
  "network",
  "security",
  "services"
];
var ALL_SEVERITIES = [
  "healthy",
  "info",
  "attention",
  "warning",
  "critical",
  "unknown"
];
var ALL_COLLECTOR_STATUSES = ["available", "degraded", "unavailable"];
var ALL_FEATURE_AVAILABILITIES = [
  "available",
  "unsupported",
  "not_detected",
  "permission_limited",
  "dependency_missing",
  "temporarily_unavailable",
  "disabled_by_policy",
  "unknown"
];
var ApiClientError = class extends Error {
  kind;
  statusCode;
  endpoint;
  constructor(kind, message, endpoint, statusCode = null) {
    super(message);
    this.name = "ApiClientError";
    this.kind = kind;
    this.statusCode = statusCode;
    this.endpoint = endpoint;
  }
};

// src/api/validation.ts
var DOMAIN_SET = new Set(ALL_DOMAINS);
var SEVERITY_SET = new Set(ALL_SEVERITIES);
var COLLECTOR_STATUS_SET = new Set(ALL_COLLECTOR_STATUSES);
var FEATURE_AVAILABILITY_SET = new Set(ALL_FEATURE_AVAILABILITIES);
var CONFIDENCE_SET = /* @__PURE__ */ new Set(["high", "medium", "low"]);
var INCIDENT_STATUS_SET = /* @__PURE__ */ new Set(["active", "acknowledged", "resolved"]);
function isRecord(v) {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}
function asString(v) {
  return typeof v === "string" ? v : null;
}
function asNumber(v) {
  return typeof v === "number" && Number.isFinite(v) ? v : null;
}
function asBool(v) {
  return typeof v === "boolean" ? v : null;
}
function asStringArray(v) {
  if (!Array.isArray(v)) return [];
  return v.filter((item) => typeof item === "string");
}
function requireRecord(v, endpoint, label) {
  if (!isRecord(v)) {
    throw new ApiClientError("malformed_response", `Expected object for ${label}`, endpoint);
  }
  return v;
}
function requireString(obj, key, endpoint) {
  const val = asString(obj[key]);
  if (val === null) {
    throw new ApiClientError("malformed_response", `Missing or invalid string field '${key}'`, endpoint);
  }
  return val;
}
function requireNumber(obj, key, endpoint) {
  const val = asNumber(obj[key]);
  if (val === null) {
    throw new ApiClientError("malformed_response", `Missing or invalid numeric field '${key}'`, endpoint);
  }
  return val;
}
function requireBool(obj, key, endpoint) {
  const val = asBool(obj[key]);
  if (val === null) {
    throw new ApiClientError("malformed_response", `Missing or invalid boolean field '${key}'`, endpoint);
  }
  return val;
}
function parseSeverity(v, endpoint) {
  if (typeof v === "string" && SEVERITY_SET.has(v)) {
    return v;
  }
  throw new ApiClientError("malformed_response", `Invalid health severity: ${String(v)}`, endpoint);
}
function parseDomain(v, endpoint) {
  if (typeof v === "string" && DOMAIN_SET.has(v)) {
    return v;
  }
  throw new ApiClientError("malformed_response", `Invalid domain name: ${String(v)}`, endpoint);
}
function parseConfidence(v) {
  return typeof v === "string" && CONFIDENCE_SET.has(v) ? v : "low";
}
function parseCollectorStatus(v, endpoint) {
  if (typeof v === "string" && COLLECTOR_STATUS_SET.has(v)) {
    return v;
  }
  throw new ApiClientError("malformed_response", `Invalid collector status: ${String(v)}`, endpoint);
}
function parseFeatureAvailability(v, endpoint) {
  if (typeof v === "string" && FEATURE_AVAILABILITY_SET.has(v)) {
    return v;
  }
  throw new ApiClientError("malformed_response", `Invalid feature availability: ${String(v)}`, endpoint);
}
function parseSystemdProbe(raw, endpoint) {
  if (!isRecord(raw)) return null;
  return {
    collected_at: asString(raw.collected_at) ?? "",
    system_bus_reachable: asBool(raw.system_bus_reachable) ?? false,
    user_bus_reachable: asBool(raw.user_bus_reachable) ?? false,
    system_state: asString(raw.system_state),
    failed_system_units_count: asNumber(raw.failed_system_units_count),
    failed_user_units_count: asNumber(raw.failed_user_units_count),
    hermes_gateway_active_state: asString(raw.hermes_gateway_active_state),
    hermes_gateway_sub_state: asString(raw.hermes_gateway_sub_state)
  };
}
function parseJournalProbe(raw, endpoint) {
  if (!isRecord(raw)) return null;
  const scopeRaw = asString(raw.journal_scope);
  const journal_scope = scopeRaw === "auto" ? "auto" : "user_only";
  return {
    collected_at: asString(raw.collected_at) ?? "",
    journal_scope,
    system_journal_policy_disabled: asBool(raw.system_journal_policy_disabled) ?? true,
    data_threshold_bytes: asNumber(raw.data_threshold_bytes),
    cached: asBool(raw.cached) ?? false,
    sd_journal_available: asBool(raw.sd_journal_available) ?? false,
    system_journal_readable: asBool(raw.system_journal_readable) ?? false,
    user_journal_readable: asBool(raw.user_journal_readable) ?? false,
    system_entries_sampled: asNumber(raw.system_entries_sampled) ?? 0,
    user_entries_sampled: asNumber(raw.user_entries_sampled) ?? 0,
    effective_uid: asNumber(raw.effective_uid) ?? 0,
    effective_groups: asStringArray(raw.effective_groups),
    boot_id: asString(raw.boot_id)
  };
}
function parseCollectorCapability(raw, endpoint) {
  const obj = requireRecord(raw, endpoint, "CollectorCapability");
  return {
    collector: requireString(obj, "collector", endpoint),
    status: parseCollectorStatus(obj.status, endpoint),
    reason: asString(obj.reason),
    missing_permissions: asStringArray(obj.missing_permissions),
    available_features: asStringArray(obj.available_features),
    unavailable_features: asStringArray(obj.unavailable_features),
    last_checked_at: requireString(obj, "last_checked_at", endpoint)
  };
}
function parseFreshness(raw, endpoint) {
  if (raw === null || raw === void 0) return null;
  const obj = requireRecord(raw, endpoint, "ObservationFreshness");
  return {
    collected_at: asString(obj.collected_at),
    last_success_at: asString(obj.last_success_at),
    age_seconds: asNumber(obj.age_seconds),
    stale: requireBool(obj, "stale", endpoint),
    stale_after_seconds: requireNumber(obj, "stale_after_seconds", endpoint),
    interval_seconds: requireNumber(obj, "interval_seconds", endpoint),
    consecutive_failures: asNumber(obj.consecutive_failures) ?? 0,
    last_duration_ms: asNumber(obj.last_duration_ms),
    last_error: asString(obj.last_error)
  };
}
function parseHealthFinding(raw, endpoint) {
  const obj = requireRecord(raw, endpoint, "HealthFinding");
  return {
    rule_id: requireString(obj, "rule_id", endpoint),
    domain: parseDomain(obj.domain, endpoint),
    severity: parseSeverity(obj.severity, endpoint),
    is_incident_candidate: asBool(obj.is_incident_candidate) ?? false,
    title: requireString(obj, "title", endpoint),
    explanation: requireString(obj, "explanation", endpoint),
    fingerprint: requireString(obj, "fingerprint", endpoint),
    correlation_key: asString(obj.correlation_key),
    observation_ids: asStringArray(obj.observation_ids),
    confidence: parseConfidence(obj.confidence),
    provenance: asString(obj.provenance) ?? "sd-daemon",
    evidence: isRecord(obj.evidence) ? obj.evidence : {}
  };
}
function parseDomainAssessment(raw, endpoint) {
  const obj = requireRecord(raw, endpoint, "DomainHealthAssessment");
  const rawFindings = Array.isArray(obj.findings) ? obj.findings : [];
  return {
    domain: parseDomain(obj.domain, endpoint),
    severity: parseSeverity(obj.severity, endpoint),
    evaluated_at: requireString(obj, "evaluated_at", endpoint),
    confidence: parseConfidence(obj.confidence),
    stale: asBool(obj.stale) ?? false,
    data_quality_notes: asStringArray(obj.data_quality_notes),
    findings: rawFindings.map((f) => parseHealthFinding(f, endpoint)),
    observation_count: asNumber(obj.observation_count) ?? 0,
    summary: requireString(obj, "summary", endpoint)
  };
}
function isDetailResourceEndpoint(endpoint) {
  return endpoint.startsWith("/daemon/incidents/") && endpoint !== "/daemon/incidents/history" || endpoint.startsWith("/daemon/observations/");
}
function classifyRestError(err, endpoint) {
  if (err instanceof ApiClientError) {
    return err;
  }
  if (isRecord(err)) {
    const code = asString(err.error_code);
    const msg = asString(err.message) ?? "Request failed";
    const status = asNumber(err.status) ?? asNumber(err.statusCode);
    if (code === "daemon_offline" || code === "daemon_unreachable" || err.daemon_online === false) {
      return new ApiClientError("daemon_offline", msg, endpoint, status ?? 503);
    }
    if (code === "not_found") {
      return new ApiClientError("not_found", msg, endpoint, status ?? 404);
    }
    if (status !== null) {
      return errorFromHttpStatus(status, msg, endpoint);
    }
  }
  const text = err instanceof Error ? err.message : String(err ?? "Unknown error");
  const lower = text.toLowerCase();
  if (lower.includes("daemon_offline") || lower.includes("daemon_unreachable") || lower.includes("503")) {
    return new ApiClientError("daemon_offline", text, endpoint, 503);
  }
  if (lower.includes("502") || lower.includes("bad gateway") || lower.includes("invalid_daemon_response")) {
    return new ApiClientError("upstream_error", text, endpoint, 502);
  }
  if (lower.includes("401") || lower.includes("unauthorized")) {
    return new ApiClientError("unauthorized", text, endpoint, 401);
  }
  if (lower.includes("404") || lower.includes("not found")) {
    const kind = isDetailResourceEndpoint(endpoint) ? "not_found" : "plugin_disabled";
    return new ApiClientError(kind, text, endpoint, 404);
  }
  if (lower.includes("400") || lower.includes("bad request") || lower.includes("validation_error")) {
    return new ApiClientError("bad_request", text, endpoint, 400);
  }
  if (lower.includes("timeout") || lower.includes("timed out") || lower.includes("network") || lower.includes("econnrefused") || lower.includes("failed to fetch")) {
    return new ApiClientError("timeout_or_network", text, endpoint, null);
  }
  if (lower.includes("json") || lower.includes("unexpected token")) {
    return new ApiClientError("malformed_response", text, endpoint, null);
  }
  return new ApiClientError("unknown_error", text, endpoint, null);
}
function errorFromHttpStatus(status, message, endpoint) {
  if (status === 404) {
    const kind = isDetailResourceEndpoint(endpoint) ? "not_found" : "plugin_disabled";
    return new ApiClientError(kind, message, endpoint, 404);
  }
  const kindMap = {
    400: "bad_request",
    401: "unauthorized",
    502: "upstream_error",
    503: "daemon_offline"
  };
  return new ApiClientError(kindMap[status] ?? "unknown_error", message, endpoint, status);
}
function rejectDaemonErrorEnvelope(obj, endpoint) {
  if (obj.daemon_online === false) {
    const code = asString(obj.error_code);
    const msg = asString(obj.message) ?? "System Details daemon is offline";
    const kind = code === "invalid_daemon_response" ? "upstream_error" : "daemon_offline";
    throw new ApiClientError(kind, msg, endpoint, kind === "upstream_error" ? 502 : 503);
  }
  if (typeof obj.error_code === "string" && !("api_version" in obj && "domains" in obj)) {
    const msg = asString(obj.message) ?? obj.error_code;
    if (obj.error_code === "not_found") {
      throw new ApiClientError("not_found", msg, endpoint, 404);
    }
    throw new ApiClientError("bad_request", msg, endpoint, 400);
  }
}
function parsePingResponse(raw, endpoint = "/ping") {
  const obj = requireRecord(raw, endpoint, "PingResponse");
  const daemonRaw = isRecord(obj.daemon) ? obj.daemon : {};
  return {
    ok: requireBool(obj, "ok", endpoint),
    plugin: requireString(obj, "plugin", endpoint),
    version: requireString(obj, "version", endpoint),
    mode: requireString(obj, "mode", endpoint),
    stage: asString(obj.stage) ?? "M1-A",
    timestamp: requireString(obj, "timestamp", endpoint),
    daemon: {
      online: asBool(daemonRaw.online) ?? false,
      status: asString(daemonRaw.status),
      api_version: asString(daemonRaw.api_version),
      mode: asString(daemonRaw.mode),
      stage: asString(daemonRaw.stage),
      reason: asString(daemonRaw.reason)
    }
  };
}
function parseSystemHealthAssessment(raw, endpoint = "/daemon/health/system") {
  const obj = requireRecord(raw, endpoint, "SystemHealthAssessment");
  rejectDaemonErrorEnvelope(obj, endpoint);
  const rawDomains = requireRecord(obj.domains, endpoint, "SystemHealthAssessment.domains");
  const domains = {};
  for (const domain of ALL_DOMAINS) {
    const entry = rawDomains[domain];
    if (entry === void 0) {
      throw new ApiClientError("malformed_response", `Missing domain '${domain}' in system health`, endpoint);
    }
    domains[domain] = parseDomainAssessment(entry, endpoint);
  }
  return {
    api_version: requireString(obj, "api_version", endpoint),
    mode: requireString(obj, "mode", endpoint),
    evaluated_at: requireString(obj, "evaluated_at", endpoint),
    overall_severity: parseSeverity(obj.overall_severity, endpoint),
    confidence: parseConfidence(obj.confidence),
    psi_thresholds_enabled: asBool(obj.psi_thresholds_enabled) ?? false,
    domains,
    active_incident_count: asNumber(obj.active_incident_count) ?? 0,
    summary: requireString(obj, "summary", endpoint)
  };
}
function parseOverviewResponse(raw, endpoint = "/daemon/overview") {
  const obj = requireRecord(raw, endpoint, "OverviewResponse");
  rejectDaemonErrorEnvelope(obj, endpoint);
  const daemonObj = requireRecord(obj.daemon, endpoint, "OverviewResponse.daemon");
  const rawCollectors = isRecord(daemonObj.collectors_summary) ? daemonObj.collectors_summary : {};
  const collectorsSummary = {};
  for (const [k, v] of Object.entries(rawCollectors)) {
    if (typeof v === "string" && COLLECTOR_STATUS_SET.has(v)) {
      collectorsSummary[k] = v;
    }
  }
  const rawStatus = asString(daemonObj.status);
  const daemonStatus = rawStatus === "healthy" || rawStatus === "degraded" || rawStatus === "starting" ? rawStatus : "degraded";
  const daemon = {
    api_version: requireString(daemonObj, "api_version", endpoint),
    daemon_version: requireString(daemonObj, "daemon_version", endpoint),
    stage: asString(daemonObj.stage) ?? "M1-B",
    mode: requireString(daemonObj, "mode", endpoint),
    status: daemonStatus,
    pid: requireNumber(daemonObj, "pid", endpoint),
    uid: requireNumber(daemonObj, "uid", endpoint),
    started_at: requireString(daemonObj, "started_at", endpoint),
    uptime_seconds: requireNumber(daemonObj, "uptime_seconds", endpoint),
    db_schema_version: requireNumber(daemonObj, "db_schema_version", endpoint),
    db_wal_mode: requireBool(daemonObj, "db_wal_mode", endpoint),
    dbus_registered: requireBool(daemonObj, "dbus_registered", endpoint),
    socket_path: asString(daemonObj.socket_path) ?? "",
    buffered_metrics_count: asNumber(daemonObj.buffered_metrics_count) ?? 0,
    collectors_summary: collectorsSummary
  };
  let hostMetrics = null;
  if (isRecord(obj.host_metrics)) {
    const hm = obj.host_metrics;
    hostMetrics = {
      collected_at: asString(hm.collected_at) ?? requireString(obj, "generated_at", endpoint),
      hostname: asString(hm.hostname),
      os_pretty_name: asString(hm.os_pretty_name),
      kernel_release: asString(hm.kernel_release),
      uptime_seconds: asNumber(hm.uptime_seconds),
      cpu_usage_percent: asNumber(hm.cpu_usage_percent),
      load_avg_1m: asNumber(hm.load_avg_1m),
      load_avg_5m: asNumber(hm.load_avg_5m),
      load_avg_15m: asNumber(hm.load_avg_15m),
      mem_total_bytes: asNumber(hm.mem_total_bytes),
      mem_available_bytes: asNumber(hm.mem_available_bytes),
      mem_used_percent: asNumber(hm.mem_used_percent)
    };
  }
  const capsRaw = Array.isArray(obj.capabilities) ? obj.capabilities : [];
  return {
    api_version: requireString(obj, "api_version", endpoint),
    mode: requireString(obj, "mode", endpoint),
    generated_at: requireString(obj, "generated_at", endpoint),
    daemon,
    host_metrics: hostMetrics,
    systemd_probe: parseSystemdProbe(obj.systemd_probe, endpoint),
    journal_probe: parseJournalProbe(obj.journal_probe, endpoint),
    capabilities: capsRaw.map((c) => parseCollectorCapability(c, endpoint))
  };
}
function parseDomainHealthResponse(raw, endpoint = "/daemon/health/domains") {
  const obj = requireRecord(raw, endpoint, "DomainHealthResponse");
  rejectDaemonErrorEnvelope(obj, endpoint);
  return {
    api_version: requireString(obj, "api_version", endpoint),
    mode: requireString(obj, "mode", endpoint),
    generated_at: requireString(obj, "generated_at", endpoint),
    assessment: parseDomainAssessment(obj.assessment, endpoint)
  };
}
function parseNormalizedObservation(raw, endpoint) {
  const obj = requireRecord(raw, endpoint, "NormalizedObservation");
  const freshness = parseFreshness(obj.freshness, endpoint);
  if (freshness === null) {
    throw new ApiClientError("malformed_response", "Missing required field 'freshness'", endpoint);
  }
  return {
    observation_id: requireString(obj, "observation_id", endpoint),
    domain: parseDomain(obj.domain, endpoint),
    feature: requireString(obj, "feature", endpoint),
    observation_type: requireString(obj, "observation_type", endpoint),
    value: "value" in obj ? obj.value : null,
    unit: asString(obj.unit),
    collected_at: requireString(obj, "collected_at", endpoint),
    source_timestamp: asString(obj.source_timestamp),
    source_collector: requireString(obj, "source_collector", endpoint),
    availability: parseFeatureAvailability(obj.availability, endpoint),
    availability_reason: asString(obj.availability_reason),
    freshness,
    confidence: parseConfidence(obj.confidence),
    provenance: asString(obj.provenance) ?? "sd-daemon",
    fingerprint: requireString(obj, "fingerprint", endpoint),
    correlation_key: asString(obj.correlation_key)
  };
}
function parseObservationsResponse(raw, endpoint = "/daemon/observations") {
  const obj = requireRecord(raw, endpoint, "ObservationsResponse");
  rejectDaemonErrorEnvelope(obj, endpoint);
  if (!Array.isArray(obj.items)) {
    throw new ApiClientError("malformed_response", "Expected array field 'items'", endpoint);
  }
  const items = obj.items.map((item) => parseNormalizedObservation(item, endpoint));
  return {
    api_version: requireString(obj, "api_version", endpoint),
    mode: requireString(obj, "mode", endpoint),
    generated_at: requireString(obj, "generated_at", endpoint),
    count: asNumber(obj.count) ?? items.length,
    items
  };
}
function parseObservationDetailResponse(raw, endpoint = "/daemon/observations/{id}") {
  const obj = requireRecord(raw, endpoint, "ObservationDetailResponse");
  rejectDaemonErrorEnvelope(obj, endpoint);
  return {
    api_version: requireString(obj, "api_version", endpoint),
    mode: requireString(obj, "mode", endpoint),
    generated_at: requireString(obj, "generated_at", endpoint),
    observation: parseNormalizedObservation(obj.observation, endpoint)
  };
}
function parseJournalProbeResponse(raw, endpoint = "/daemon/probes/journal") {
  const obj = requireRecord(raw, endpoint, "JournalProbeResponse");
  rejectDaemonErrorEnvelope(obj, endpoint);
  return {
    api_version: requireString(obj, "api_version", endpoint),
    mode: requireString(obj, "mode", endpoint),
    generated_at: requireString(obj, "generated_at", endpoint),
    probe: parseJournalProbe(obj.probe, endpoint),
    capability: parseCollectorCapability(obj.capability, endpoint)
  };
}
function parseCapabilitiesFreshnessResponse(raw, endpoint = "/daemon/capabilities/freshness") {
  const obj = requireRecord(raw, endpoint, "CapabilitiesFreshnessResponse");
  rejectDaemonErrorEnvelope(obj, endpoint);
  if (!Array.isArray(obj.collectors)) {
    throw new ApiClientError("malformed_response", "Expected array field 'collectors'", endpoint);
  }
  const collectors = obj.collectors.map((item) => {
    const rec = requireRecord(item, endpoint, "CapabilityFreshnessItem");
    return {
      collector: requireString(rec, "collector", endpoint),
      capability: parseCollectorCapability(rec.capability, endpoint),
      freshness: parseFreshness(rec.freshness, endpoint)
    };
  });
  return {
    api_version: requireString(obj, "api_version", endpoint),
    mode: requireString(obj, "mode", endpoint),
    generated_at: requireString(obj, "generated_at", endpoint),
    collectors
  };
}
function parseIncidentRecord(raw, endpoint) {
  const obj = requireRecord(raw, endpoint, "IncidentRecord");
  const rawStatus = requireString(obj, "status", endpoint);
  if (!INCIDENT_STATUS_SET.has(rawStatus)) {
    throw new ApiClientError("malformed_response", `Invalid incident status: ${rawStatus}`, endpoint);
  }
  return {
    incident_id: requireString(obj, "incident_id", endpoint),
    fingerprint: requireString(obj, "fingerprint", endpoint),
    rule_id: requireString(obj, "rule_id", endpoint),
    domain: parseDomain(obj.domain, endpoint),
    severity: parseSeverity(obj.severity, endpoint),
    title: requireString(obj, "title", endpoint),
    explanation: requireString(obj, "explanation", endpoint),
    first_seen_at: requireString(obj, "first_seen_at", endpoint),
    last_seen_at: requireString(obj, "last_seen_at", endpoint),
    last_evaluated_at: requireString(obj, "last_evaluated_at", endpoint),
    occurrence_count: asNumber(obj.occurrence_count) ?? 1,
    status: rawStatus,
    observation_ids: asStringArray(obj.observation_ids),
    provenance: asString(obj.provenance) ?? "sd-daemon",
    confidence: parseConfidence(obj.confidence),
    correlation_key: asString(obj.correlation_key),
    resolved_at: asString(obj.resolved_at),
    healthy_streak: asNumber(obj.healthy_streak) ?? 0
  };
}
function parseIncidentsResponse(raw, endpoint = "/daemon/incidents") {
  const obj = requireRecord(raw, endpoint, "IncidentsResponse");
  rejectDaemonErrorEnvelope(obj, endpoint);
  if (!Array.isArray(obj.items)) {
    throw new ApiClientError("malformed_response", "Expected array field 'items'", endpoint);
  }
  const items = obj.items.map((item) => parseIncidentRecord(item, endpoint));
  return {
    api_version: requireString(obj, "api_version", endpoint),
    mode: requireString(obj, "mode", endpoint),
    generated_at: requireString(obj, "generated_at", endpoint),
    count: asNumber(obj.count) ?? items.length,
    items
  };
}
function parseIncidentDetailResponse(raw, endpoint = "/daemon/incidents/{id}") {
  const obj = requireRecord(raw, endpoint, "IncidentDetailResponse");
  rejectDaemonErrorEnvelope(obj, endpoint);
  return {
    api_version: requireString(obj, "api_version", endpoint),
    mode: requireString(obj, "mode", endpoint),
    generated_at: requireString(obj, "generated_at", endpoint),
    incident: parseIncidentRecord(obj.incident, endpoint)
  };
}

// src/api/client.ts
var ALLOWED_READ_ONLY_ENDPOINTS = [
  "/ping",
  "/daemon/health/system",
  "/daemon/overview",
  "/daemon/capabilities",
  "/daemon/capabilities/freshness",
  "/daemon/incidents",
  "/daemon/incidents/history",
  "/daemon/observations",
  "/daemon/probes/journal"
];
var DOMAIN_SET2 = new Set(ALL_DOMAINS);
var SEVERITY_SET2 = new Set(ALL_SEVERITIES);
var INCIDENT_STATUS_SET2 = /* @__PURE__ */ new Set(["active", "acknowledged", "resolved"]);
var SAFE_ID_RE = /^[A-Za-z0-9._:-]{1,96}$/;
function isValidResourceId(id) {
  return SAFE_ID_RE.test(id) && !id.includes("..");
}
function isAllowedReadOnlyPath(path) {
  if (!path.startsWith("/") || path.includes("..") || path.includes("://")) {
    return false;
  }
  const qIndex = path.indexOf("?");
  const basePath = qIndex === -1 ? path : path.slice(0, qIndex);
  const queryStr = qIndex === -1 ? "" : path.slice(qIndex + 1);
  if (ALLOWED_READ_ONLY_ENDPOINTS.includes(basePath)) {
    if (queryStr.length > 0) {
      const params = new URLSearchParams(queryStr);
      if (basePath === "/daemon/observations") {
        const domain = params.get("domain");
        if (domain !== null && !DOMAIN_SET2.has(domain)) return false;
        const feature = params.get("feature");
        if (feature !== null && (feature.length === 0 || feature.length > 128)) return false;
      } else if (basePath === "/daemon/incidents" || basePath === "/daemon/incidents/history") {
        const domain = params.get("domain");
        if (domain !== null && !DOMAIN_SET2.has(domain)) return false;
        const severity = params.get("severity");
        if (severity !== null && !SEVERITY_SET2.has(severity)) return false;
        const status = params.get("status");
        if (status !== null) {
          if (basePath !== "/daemon/incidents/history" || !INCIDENT_STATUS_SET2.has(status)) {
            return false;
          }
        }
      }
    }
    return true;
  }
  if (basePath.startsWith("/daemon/health/domains/")) {
    if (queryStr.length > 0) return false;
    const domain = basePath.slice("/daemon/health/domains/".length);
    return DOMAIN_SET2.has(domain);
  }
  if (basePath.startsWith("/daemon/incidents/")) {
    if (queryStr.length > 0) return false;
    const id = basePath.slice("/daemon/incidents/".length);
    return isValidResourceId(id);
  }
  if (basePath.startsWith("/daemon/observations/")) {
    if (queryStr.length > 0) return false;
    const id = basePath.slice("/daemon/observations/".length);
    return isValidResourceId(id);
  }
  return false;
}
function clampLimit(val, fallback, max) {
  const n = typeof val === "number" && Number.isFinite(val) ? val : fallback;
  return Math.max(1, Math.min(max, Math.floor(n)));
}
function createApiClient(rest) {
  async function getValidated(path, parser) {
    if (!isAllowedReadOnlyPath(path)) {
      throw new ApiClientError(
        "bad_request",
        `Disallowed non-canonical API path: ${path}`,
        path,
        400
      );
    }
    try {
      const raw = await rest(path);
      return parser(raw, path);
    } catch (err) {
      throw classifyRestError(err, path);
    }
  }
  return {
    getPing: () => getValidated("/ping", parsePingResponse),
    getSystemHealth: () => getValidated("/daemon/health/system", parseSystemHealthAssessment),
    getDomainHealth: (domain) => {
      if (!DOMAIN_SET2.has(domain)) {
        return Promise.reject(
          new ApiClientError("bad_request", `Unsupported domain: ${String(domain)}`, "/daemon/health/domains", 400)
        );
      }
      return getValidated(`/daemon/health/domains/${domain}`, parseDomainHealthResponse);
    },
    getDomainObservations: (domain, limit = 100) => {
      if (!DOMAIN_SET2.has(domain)) {
        return Promise.reject(
          new ApiClientError("bad_request", `Unsupported domain: ${String(domain)}`, "/daemon/observations", 400)
        );
      }
      const safeLimit = clampLimit(limit, 100, 500);
      return getValidated(
        `/daemon/observations?domain=${domain}&limit=${safeLimit}`,
        parseObservationsResponse
      );
    },
    getObservations: (filter = {}) => {
      const params = new URLSearchParams();
      if (filter.domain !== void 0) {
        if (!DOMAIN_SET2.has(filter.domain)) {
          return Promise.reject(
            new ApiClientError("bad_request", `Unsupported domain: ${String(filter.domain)}`, "/daemon/observations", 400)
          );
        }
        params.set("domain", filter.domain);
      }
      const trimmedFeature = filter.feature?.trim();
      if (trimmedFeature) {
        if (trimmedFeature.length > 128) {
          return Promise.reject(
            new ApiClientError("bad_request", "Feature filter exceeds 128 characters", "/daemon/observations", 400)
          );
        }
        params.set("feature", trimmedFeature);
      }
      params.set("limit", String(clampLimit(filter.limit, 100, 500)));
      return getValidated(`/daemon/observations?${params.toString()}`, parseObservationsResponse);
    },
    getObservationDetail: (observationId) => {
      if (!isValidResourceId(observationId)) {
        return Promise.reject(
          new ApiClientError("bad_request", "Invalid observation identifier", "/daemon/observations/{id}", 400)
        );
      }
      return getValidated(`/daemon/observations/${observationId}`, parseObservationDetailResponse);
    },
    getOverview: () => getValidated("/daemon/overview", parseOverviewResponse),
    getCapabilitiesFreshness: () => getValidated("/daemon/capabilities/freshness", parseCapabilitiesFreshnessResponse),
    getActiveIncidents: (limitOrFilter = 10) => {
      const filter = typeof limitOrFilter === "number" ? { limit: limitOrFilter } : limitOrFilter;
      const params = new URLSearchParams();
      if (filter.domain !== void 0) {
        if (!DOMAIN_SET2.has(filter.domain)) {
          return Promise.reject(
            new ApiClientError("bad_request", `Unsupported domain: ${String(filter.domain)}`, "/daemon/incidents", 400)
          );
        }
        params.set("domain", filter.domain);
      }
      if (filter.severity !== void 0) {
        if (!SEVERITY_SET2.has(filter.severity)) {
          return Promise.reject(
            new ApiClientError("bad_request", `Unsupported severity: ${String(filter.severity)}`, "/daemon/incidents", 400)
          );
        }
        params.set("severity", filter.severity);
      }
      params.set("limit", String(clampLimit(filter.limit, 50, 200)));
      return getValidated(`/daemon/incidents?${params.toString()}`, parseIncidentsResponse);
    },
    getIncidentHistory: (filter = {}) => {
      const params = new URLSearchParams();
      if (filter.domain !== void 0) {
        if (!DOMAIN_SET2.has(filter.domain)) {
          return Promise.reject(
            new ApiClientError("bad_request", `Unsupported domain: ${String(filter.domain)}`, "/daemon/incidents/history", 400)
          );
        }
        params.set("domain", filter.domain);
      }
      if (filter.status !== void 0) {
        if (!INCIDENT_STATUS_SET2.has(filter.status)) {
          return Promise.reject(
            new ApiClientError("bad_request", `Unsupported status: ${String(filter.status)}`, "/daemon/incidents/history", 400)
          );
        }
        params.set("status", filter.status);
      }
      if (filter.severity !== void 0) {
        if (!SEVERITY_SET2.has(filter.severity)) {
          return Promise.reject(
            new ApiClientError("bad_request", `Unsupported severity: ${String(filter.severity)}`, "/daemon/incidents/history", 400)
          );
        }
        params.set("severity", filter.severity);
      }
      params.set("limit", String(clampLimit(filter.limit, 50, 200)));
      return getValidated(`/daemon/incidents/history?${params.toString()}`, parseIncidentsResponse);
    },
    getIncidentDetail: (incidentId) => {
      if (!isValidResourceId(incidentId)) {
        return Promise.reject(
          new ApiClientError("bad_request", "Invalid incident identifier", "/daemon/incidents/{id}", 400)
        );
      }
      return getValidated(`/daemon/incidents/${incidentId}`, parseIncidentDetailResponse);
    },
    getJournalProbe: () => getValidated("/daemon/probes/journal", parseJournalProbeResponse)
  };
}

// src/api/queries.ts
var POLL_INTERVAL_MS = 3e4;
var STALE_TIME_MS = 15e3;
var INCIDENTS_POLL_INTERVAL_MS = 3e4;
var INCIDENT_HISTORY_POLL_INTERVAL_MS = 12e4;
var OBSERVATIONS_POLL_INTERVAL_MS = 6e4;
var COLLECTORS_POLL_INTERVAL_MS = 3e4;
var JOURNAL_POLL_INTERVAL_MS = 3e5;
var DOMAIN_POLL_INTERVAL_MS = {
  hardware: 15e3,
  power: 3e4,
  storage: 3e5,
  network: 6e4,
  security: 6e4,
  services: 3e4
};
function queryKeys(source) {
  return {
    ping: [source, "sd-ping"],
    systemHealth: [source, "sd-system-health"],
    domainHealth: (domain) => [source, "sd-domain-health", domain],
    domainObservations: (domain, limit) => [source, "sd-domain-observations", domain, limit],
    observations: (domain, feature, limit) => [source, "sd-observations", domain, feature, limit],
    observationDetail: (observationId) => [source, "sd-observation-detail", observationId],
    overview: [source, "sd-overview"],
    capabilitiesFreshness: [source, "sd-capabilities-freshness"],
    activeIncidents: (limit, domain = "all", severity = "all") => domain === "all" && severity === "all" ? [source, "sd-incidents-active", limit] : [source, "sd-incidents-active", limit, domain, severity],
    incidentHistory: (domain, status, severity, limit) => [source, "sd-incidents-history", domain, status, severity, limit],
    incidentDetail: (incidentId) => [source, "sd-incident-detail", incidentId],
    journalProbe: [source, "sd-journal-probe"]
  };
}
function useApiClient(ctx) {
  return useMemo(() => createApiClient(ctx.rest), [ctx.rest]);
}
function usePingQuery(ctx, enabled = true) {
  const api = useApiClient(ctx);
  return useQuery({
    queryKey: queryKeys(ctx.source).ping,
    queryFn: () => api.getPing(),
    refetchInterval: enabled ? POLL_INTERVAL_MS : false,
    staleTime: STALE_TIME_MS,
    retry: false,
    enabled
  });
}
function useSystemHealthQuery(ctx, enabled = true) {
  const api = useApiClient(ctx);
  return useQuery({
    queryKey: queryKeys(ctx.source).systemHealth,
    queryFn: () => api.getSystemHealth(),
    refetchInterval: enabled ? POLL_INTERVAL_MS : false,
    staleTime: STALE_TIME_MS,
    retry: false,
    enabled
  });
}
function useDomainHealthQuery(ctx, domain, enabled = true) {
  const api = useApiClient(ctx);
  const interval = DOMAIN_POLL_INTERVAL_MS[domain];
  return useQuery({
    queryKey: queryKeys(ctx.source).domainHealth(domain),
    queryFn: () => api.getDomainHealth(domain),
    refetchInterval: enabled ? interval : false,
    staleTime: Math.min(STALE_TIME_MS, interval),
    retry: false,
    enabled
  });
}
function useDomainObservationsQuery(ctx, domain, limit = 100, enabled = true) {
  const api = useApiClient(ctx);
  const interval = DOMAIN_POLL_INTERVAL_MS[domain];
  return useQuery({
    queryKey: queryKeys(ctx.source).domainObservations(domain, limit),
    queryFn: () => api.getDomainObservations(domain, limit),
    refetchInterval: enabled ? interval : false,
    staleTime: Math.min(STALE_TIME_MS, interval),
    retry: false,
    enabled
  });
}
function useObservationsQuery(ctx, filter, enabled = true) {
  const api = useApiClient(ctx);
  const domainKey = filter.domain ?? "all";
  const featureKey = filter.feature?.trim() ?? "";
  const limit = filter.limit ?? 100;
  return useQuery({
    queryKey: queryKeys(ctx.source).observations(domainKey, featureKey, limit),
    queryFn: () => api.getObservations({ ...filter, limit }),
    refetchInterval: enabled ? OBSERVATIONS_POLL_INTERVAL_MS : false,
    staleTime: STALE_TIME_MS,
    retry: false,
    enabled
  });
}
function useObservationDetailQuery(ctx, observationId, enabled = true) {
  const api = useApiClient(ctx);
  const isEnabled = enabled && observationId !== null && observationId.length > 0;
  return useQuery({
    queryKey: queryKeys(ctx.source).observationDetail(observationId ?? ""),
    queryFn: () => api.getObservationDetail(observationId ?? ""),
    refetchInterval: false,
    staleTime: STALE_TIME_MS,
    retry: false,
    enabled: isEnabled
  });
}
function useOverviewQuery(ctx, enabled = true) {
  const api = useApiClient(ctx);
  return useQuery({
    queryKey: queryKeys(ctx.source).overview,
    queryFn: () => api.getOverview(),
    refetchInterval: enabled ? POLL_INTERVAL_MS : false,
    staleTime: STALE_TIME_MS,
    retry: false,
    enabled
  });
}
function useCapabilitiesFreshnessQuery(ctx, enabled = true) {
  const api = useApiClient(ctx);
  return useQuery({
    queryKey: queryKeys(ctx.source).capabilitiesFreshness,
    queryFn: () => api.getCapabilitiesFreshness(),
    refetchInterval: enabled ? COLLECTORS_POLL_INTERVAL_MS : false,
    staleTime: STALE_TIME_MS,
    retry: false,
    enabled
  });
}
function useActiveIncidentsQuery(ctx, limitOrFilter = 50, enabled = true) {
  const api = useApiClient(ctx);
  const filter = typeof limitOrFilter === "number" ? { limit: limitOrFilter } : limitOrFilter;
  const limit = filter.limit ?? 50;
  const domainKey = filter.domain ?? "all";
  const severityKey = filter.severity ?? "all";
  return useQuery({
    queryKey: queryKeys(ctx.source).activeIncidents(limit, domainKey, severityKey),
    queryFn: () => api.getActiveIncidents({ ...filter, limit }),
    refetchInterval: enabled ? INCIDENTS_POLL_INTERVAL_MS : false,
    staleTime: STALE_TIME_MS,
    retry: false,
    enabled
  });
}
function useIncidentHistoryQuery(ctx, filter, enabled = true) {
  const api = useApiClient(ctx);
  const domainKey = filter.domain ?? "all";
  const statusKey = filter.status ?? "all";
  const severityKey = filter.severity ?? "all";
  const limit = filter.limit ?? 50;
  return useQuery({
    queryKey: queryKeys(ctx.source).incidentHistory(domainKey, statusKey, severityKey, limit),
    queryFn: () => api.getIncidentHistory({ ...filter, limit }),
    refetchInterval: enabled ? INCIDENT_HISTORY_POLL_INTERVAL_MS : false,
    staleTime: STALE_TIME_MS,
    retry: false,
    enabled
  });
}
function useIncidentDetailQuery(ctx, incidentId, enabled = true) {
  const api = useApiClient(ctx);
  const isEnabled = enabled && incidentId !== null && incidentId.length > 0;
  return useQuery({
    queryKey: queryKeys(ctx.source).incidentDetail(incidentId ?? ""),
    queryFn: () => api.getIncidentDetail(incidentId ?? ""),
    refetchInterval: false,
    staleTime: STALE_TIME_MS,
    retry: false,
    enabled: isEnabled
  });
}
function useJournalProbeQuery(ctx, enabled = true) {
  const api = useApiClient(ctx);
  return useQuery({
    queryKey: queryKeys(ctx.source).journalProbe,
    queryFn: () => api.getJournalProbe(),
    refetchInterval: enabled ? JOURNAL_POLL_INTERVAL_MS : false,
    staleTime: STALE_TIME_MS,
    retry: false,
    enabled
  });
}

// src/components/ActionButton.tsx
import { Button } from "@hermes/plugin-sdk";
import { jsx } from "react/jsx-runtime";
var INTENT_CLASS = {
  primary: "sd-btn sd-btn--primary",
  secondary: "sd-btn sd-btn--secondary",
  quiet: "sd-btn sd-btn--quiet",
  alert: "sd-btn sd-btn--alert"
};
function ActionButton({
  intent = "secondary",
  size = "md",
  disabled = false,
  className = "",
  onClick,
  children
}) {
  const sizeClass = size === "sm" ? "sd-btn--sm" : "";
  return /* @__PURE__ */ jsx(
    Button,
    {
      variant: "ghost",
      disabled,
      onClick,
      className: `${INTENT_CLASS[intent]} ${sizeClass} ${className}`.trim(),
      children
    }
  );
}

// src/components/BentoCard.tsx
import { useEffect, useRef } from "react";
import { jsx as jsx2 } from "react/jsx-runtime";
function prefersReducedMotion() {
  try {
    return typeof globalThis !== "undefined" && typeof globalThis.matchMedia === "function" && globalThis.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
  } catch {
    return false;
  }
}
function BentoCard({
  variant = "surface",
  compact = false,
  interactive = false,
  as = "section",
  ariaLabel,
  title,
  className = "",
  style,
  onClick,
  children
}) {
  const elRef = useRef(null);
  const rafRef = useRef(null);
  const pendingCoords = useRef(null);
  useEffect(() => {
    return () => {
      if (rafRef.current !== null && typeof cancelAnimationFrame === "function") {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);
  const handlePointerMove = (e) => {
    if (e.pointerType === "touch" || prefersReducedMotion()) {
      return;
    }
    const target = elRef.current;
    if (!target || typeof requestAnimationFrame !== "function") {
      return;
    }
    const rect = target.getBoundingClientRect();
    pendingCoords.current = {
      x: Math.round(e.clientX - rect.left),
      y: Math.round(e.clientY - rect.top)
    };
    if (rafRef.current !== null) {
      return;
    }
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      const coords = pendingCoords.current;
      if (coords && elRef.current) {
        elRef.current.style.setProperty("--pointer-x", `${coords.x}px`);
        elRef.current.style.setProperty("--pointer-y", `${coords.y}px`);
      }
    });
  };
  const classes = [
    "sd-bento-card",
    variant === "elevated" ? "sd-bento-card--elevated" : "",
    variant === "brand" ? "sd-bento-card--brand" : "",
    compact ? "sd-bento-card--compact" : "",
    interactive ? "sd-bento-card--interactive" : "",
    className
  ].filter(Boolean).join(" ");
  if (as === "button") {
    return /* @__PURE__ */ jsx2(
      "button",
      {
        ref: (node) => {
          elRef.current = node;
        },
        type: "button",
        "aria-label": ariaLabel,
        title,
        onClick,
        onPointerMove: handlePointerMove,
        className: classes,
        style,
        children
      }
    );
  }
  if (as === "article") {
    return /* @__PURE__ */ jsx2(
      "article",
      {
        ref: (node) => {
          elRef.current = node;
        },
        "aria-label": ariaLabel,
        title,
        onPointerMove: handlePointerMove,
        className: classes,
        style,
        children
      }
    );
  }
  if (as === "div") {
    return /* @__PURE__ */ jsx2(
      "div",
      {
        ref: (node) => {
          elRef.current = node;
        },
        "aria-label": ariaLabel,
        title,
        onPointerMove: handlePointerMove,
        className: classes,
        style,
        children
      }
    );
  }
  if (as === "header") {
    return /* @__PURE__ */ jsx2(
      "header",
      {
        ref: (node) => {
          elRef.current = node;
        },
        "aria-label": ariaLabel,
        title,
        onPointerMove: handlePointerMove,
        className: classes,
        style,
        children
      }
    );
  }
  return /* @__PURE__ */ jsx2(
    "section",
    {
      ref: (node) => {
        elRef.current = node;
      },
      "aria-label": ariaLabel,
      title,
      onPointerMove: handlePointerMove,
      className: classes,
      style,
      children
    }
  );
}

// src/components/FreshnessBadge.tsx
import { StatusDot } from "@hermes/plugin-sdk";

// src/design/icons.tsx
import { jsx as jsx3, jsxs } from "react/jsx-runtime";
function DomainIcon({ domain, size = 15, className = "" }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.75,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
    className
  };
  switch (domain) {
    case "hardware":
      return /* @__PURE__ */ jsxs("svg", { ...common, children: [
        /* @__PURE__ */ jsx3("rect", { x: "6", y: "6", width: "12", height: "12", rx: "2" }),
        /* @__PURE__ */ jsx3("rect", { x: "9.5", y: "9.5", width: "5", height: "5", rx: "0.75" }),
        /* @__PURE__ */ jsx3("path", { d: "M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" })
      ] });
    case "power":
      return /* @__PURE__ */ jsx3("svg", { ...common, children: /* @__PURE__ */ jsx3("path", { d: "M13 2L4.5 13.5H11l-1 8.5L19.5 10.5H13L13 2z" }) });
    case "storage":
      return /* @__PURE__ */ jsxs("svg", { ...common, children: [
        /* @__PURE__ */ jsx3("ellipse", { cx: "12", cy: "6", rx: "8", ry: "3" }),
        /* @__PURE__ */ jsx3("path", { d: "M4 6v6c0 1.66 3.58 3 8 3s8-1.34 8-3V6" }),
        /* @__PURE__ */ jsx3("path", { d: "M4 12v6c0 1.66 3.58 3 8 3s8-1.34 8-3v-6" })
      ] });
    case "network":
      return /* @__PURE__ */ jsxs("svg", { ...common, children: [
        /* @__PURE__ */ jsx3("circle", { cx: "12", cy: "12", r: "9" }),
        /* @__PURE__ */ jsx3("path", { d: "M3.6 9h16.8M3.6 15h16.8" }),
        /* @__PURE__ */ jsx3("path", { d: "M12 3a13.5 13.5 0 0 1 0 18M12 3a13.5 13.5 0 0 0 0 18" })
      ] });
    case "security":
      return /* @__PURE__ */ jsxs("svg", { ...common, children: [
        /* @__PURE__ */ jsx3("path", { d: "M12 3l7 3v5.5c0 4.5-3 8.1-7 9.5-4-1.4-7-5-7-9.5V6l7-3z" }),
        /* @__PURE__ */ jsx3("path", { d: "M9.5 12l1.8 1.8 3.5-3.8" })
      ] });
    case "services":
      return /* @__PURE__ */ jsxs("svg", { ...common, children: [
        /* @__PURE__ */ jsx3("rect", { x: "3", y: "4", width: "18", height: "6", rx: "1.5" }),
        /* @__PURE__ */ jsx3("rect", { x: "3", y: "14", width: "18", height: "6", rx: "1.5" }),
        /* @__PURE__ */ jsx3("circle", { cx: "7", cy: "7", r: "1", fill: "currentColor", stroke: "none" }),
        /* @__PURE__ */ jsx3("circle", { cx: "7", cy: "17", r: "1", fill: "currentColor", stroke: "none" }),
        /* @__PURE__ */ jsx3("path", { d: "M11 7h6M11 17h6" })
      ] });
  }
}
function TabIcon({ tab, size = 14, className = "" }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.75,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
    className
  };
  switch (tab) {
    case "overview":
      return /* @__PURE__ */ jsxs("svg", { ...common, children: [
        /* @__PURE__ */ jsx3("rect", { x: "3", y: "3", width: "8", height: "8", rx: "1.5" }),
        /* @__PURE__ */ jsx3("rect", { x: "13", y: "3", width: "8", height: "8", rx: "1.5" }),
        /* @__PURE__ */ jsx3("rect", { x: "3", y: "13", width: "8", height: "8", rx: "1.5" }),
        /* @__PURE__ */ jsx3("rect", { x: "13", y: "13", width: "8", height: "8", rx: "1.5" })
      ] });
    case "domains":
      return /* @__PURE__ */ jsxs("svg", { ...common, children: [
        /* @__PURE__ */ jsx3("path", { d: "M12 2l8.5 4.9v9.8L12 21.6l-8.5-4.9V6.9L12 2z" }),
        /* @__PURE__ */ jsx3("path", { d: "M12 12l8.5-5M12 12v9.6M12 12L3.5 7" })
      ] });
    case "incidents":
      return /* @__PURE__ */ jsxs("svg", { ...common, children: [
        /* @__PURE__ */ jsx3("path", { d: "M10.3 4.2L2.6 17.6A1.8 1.8 0 0 0 4.2 20h15.6a1.8 1.8 0 0 0 1.6-2.4L13.7 4.2a1.9 1.9 0 0 0-3.4 0z" }),
        /* @__PURE__ */ jsx3("path", { d: "M12 9v4.5" }),
        /* @__PURE__ */ jsx3("circle", { cx: "12", cy: "16.5", r: "0.8", fill: "currentColor", stroke: "none" })
      ] });
    case "observations":
      return /* @__PURE__ */ jsx3("svg", { ...common, children: /* @__PURE__ */ jsx3("path", { d: "M3 12h4l2.5-6 4 12 2.5-6H21" }) });
    case "collectors":
      return /* @__PURE__ */ jsxs("svg", { ...common, children: [
        /* @__PURE__ */ jsx3("circle", { cx: "12", cy: "12", r: "3" }),
        /* @__PURE__ */ jsx3("path", { d: "M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" })
      ] });
  }
}
function UiIcon({ name, size = 14, className = "" }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.75,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
    className
  };
  switch (name) {
    case "refresh":
      return /* @__PURE__ */ jsxs("svg", { ...common, children: [
        /* @__PURE__ */ jsx3("path", { d: "M20 5v5h-5" }),
        /* @__PURE__ */ jsx3("path", { d: "M4 19v-5h5" }),
        /* @__PURE__ */ jsx3("path", { d: "M5.6 9A7.5 7.5 0 0 1 19.5 8M18.4 15A7.5 7.5 0 0 1 4.5 16" })
      ] });
    case "lock":
      return /* @__PURE__ */ jsxs("svg", { ...common, children: [
        /* @__PURE__ */ jsx3("rect", { x: "5", y: "11", width: "14", height: "10", rx: "2" }),
        /* @__PURE__ */ jsx3("path", { d: "M8 11V7.5a4 4 0 0 1 8 0V11" })
      ] });
    case "clock":
      return /* @__PURE__ */ jsxs("svg", { ...common, children: [
        /* @__PURE__ */ jsx3("circle", { cx: "12", cy: "12", r: "9" }),
        /* @__PURE__ */ jsx3("path", { d: "M12 7v5l3 2" })
      ] });
    case "chevron-right":
      return /* @__PURE__ */ jsx3("svg", { ...common, children: /* @__PURE__ */ jsx3("path", { d: "M9 6l6 6-6 6" }) });
    case "chevron-left":
      return /* @__PURE__ */ jsx3("svg", { ...common, children: /* @__PURE__ */ jsx3("path", { d: "M15 6l-6 6 6 6" }) });
    case "close":
      return /* @__PURE__ */ jsx3("svg", { ...common, children: /* @__PURE__ */ jsx3("path", { d: "M6 6l12 12M18 6L6 18" }) });
    case "arrow-up-right":
      return /* @__PURE__ */ jsx3("svg", { ...common, children: /* @__PURE__ */ jsx3("path", { d: "M7 17L17 7M9 7h8v8" }) });
    case "moon":
      return /* @__PURE__ */ jsx3("svg", { ...common, children: /* @__PURE__ */ jsx3("path", { d: "M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" }) });
    case "sun":
      return /* @__PURE__ */ jsxs("svg", { ...common, children: [
        /* @__PURE__ */ jsx3("circle", { cx: "12", cy: "12", r: "4" }),
        /* @__PURE__ */ jsx3("path", { d: "M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" })
      ] });
  }
}

// src/components/FreshnessBadge.tsx
import { jsx as jsx4, jsxs as jsxs2 } from "react/jsx-runtime";
function formatAgeSeconds(ageSeconds) {
  if (ageSeconds === null || ageSeconds === void 0 || !Number.isFinite(ageSeconds) || ageSeconds < 0) {
    return "Unknown age";
  }
  if (ageSeconds < 5) return "Just now";
  if (ageSeconds < 60) return `${Math.round(ageSeconds)}s ago`;
  if (ageSeconds < 3600) {
    const mins = Math.floor(ageSeconds / 60);
    const secs = Math.round(ageSeconds % 60);
    return secs > 0 && mins < 10 ? `${mins}m ${secs}s ago` : `${mins}m ago`;
  }
  const hours = Math.floor(ageSeconds / 3600);
  return `${hours}h ago`;
}
function computeTimestampAgeSeconds(isoTimestamp, nowMs = Date.now()) {
  if (!isoTimestamp) return null;
  const parsed = Date.parse(isoTimestamp);
  if (Number.isNaN(parsed)) return null;
  return Math.max(0, (nowMs - parsed) / 1e3);
}
function FreshnessBadge({
  stale,
  ageSeconds,
  timestamp,
  nowMs,
  className = ""
}) {
  const resolvedAge = ageSeconds !== void 0 && ageSeconds !== null ? ageSeconds : computeTimestampAgeSeconds(timestamp, nowMs);
  const hasFreshness = stale !== null && stale !== void 0;
  const isStale = stale === true;
  const tone = !hasFreshness ? "muted" : isStale ? "warn" : "good";
  const stateLabel = !hasFreshness ? "Unknown freshness" : isStale ? "Stale" : "Fresh";
  const ageText = resolvedAge !== null ? formatAgeSeconds(resolvedAge) : null;
  return /* @__PURE__ */ jsxs2(
    "span",
    {
      "aria-label": ageText ? `${stateLabel}, updated ${ageText}` : stateLabel,
      className: `sd-row sd-gap-1 sd-num sd-text-secondary ${className}`.trim(),
      style: { fontSize: "0.75rem", gap: "6px" },
      children: [
        /* @__PURE__ */ jsx4(StatusDot, { tone }),
        /* @__PURE__ */ jsx4(UiIcon, { name: "clock", size: 12, className: "sd-text-tertiary" }),
        /* @__PURE__ */ jsx4("span", { children: ageText ? `${stateLabel} \xB7 ${ageText}` : stateLabel })
      ]
    }
  );
}

// src/components/SeverityBadge.tsx
import { StatusDot as StatusDot2 } from "@hermes/plugin-sdk";
import { jsx as jsx5, jsxs as jsxs3 } from "react/jsx-runtime";
var SEVERITY_META = {
  healthy: {
    label: "Healthy",
    tone: "good",
    pillClass: "sd-pill--healthy"
  },
  info: {
    label: "Info",
    tone: "muted",
    pillClass: "sd-pill--info"
  },
  attention: {
    label: "Attention",
    tone: "warn",
    pillClass: "sd-pill--attention"
  },
  warning: {
    label: "Warning",
    tone: "warn",
    pillClass: "sd-pill--warning"
  },
  critical: {
    label: "Critical",
    tone: "bad",
    pillClass: "sd-pill--critical"
  },
  unknown: {
    label: "Unknown",
    tone: "muted",
    pillClass: "sd-pill--unknown sd-pill--dashed"
  }
};
function getSeverityMeta(severity) {
  return SEVERITY_META[severity];
}
function SeverityBadge({ severity, className = "" }) {
  const meta = getSeverityMeta(severity);
  return /* @__PURE__ */ jsxs3(
    "span",
    {
      "aria-label": `Severity: ${meta.label}`,
      "data-sd-severity": severity,
      className: `sd-pill ${meta.pillClass} ${className}`.trim(),
      children: [
        /* @__PURE__ */ jsx5(StatusDot2, { tone: meta.tone }),
        /* @__PURE__ */ jsx5("span", { children: meta.label })
      ]
    }
  );
}

// src/components/ThemeSwitch.tsx
import { jsx as jsx6 } from "react/jsx-runtime";
function ThemeSwitch({ theme, onToggle, className = "" }) {
  const isLight = theme === "light";
  return /* @__PURE__ */ jsx6(
    "button",
    {
      type: "button",
      className: `sd-theme-switch ${className}`.trim(),
      "data-theme-toggle": true,
      "aria-pressed": isLight,
      "aria-label": isLight ? "Switch to Obsidian dark mode" : "Switch to Alabaster light mode",
      title: isLight ? "Alabaster Light (click for Obsidian Dark)" : "Obsidian Dark (click for Alabaster Light)",
      onClick: onToggle,
      children: /* @__PURE__ */ jsx6("span", { className: "sd-theme-switch__thumb", children: /* @__PURE__ */ jsx6(UiIcon, { name: isLight ? "sun" : "moon", size: 14 }) })
    }
  );
}

// src/design/HusainLogoMark.tsx
import { jsx as jsx7, jsxs as jsxs4 } from "react/jsx-runtime";
function HusainLogoMark({ className = "", height = 24 }) {
  return /* @__PURE__ */ jsxs4(
    "svg",
    {
      xmlns: "http://www.w3.org/2000/svg",
      viewBox: "0 0 1702.000000 610.000000",
      role: "img",
      "aria-label": "Husain",
      className,
      style: { height: `${height}px`, width: "auto", display: "block" },
      children: [
        /* @__PURE__ */ jsx7("title", { children: "Husain" }),
        /* @__PURE__ */ jsxs4(
          "g",
          {
            transform: "translate(0.000000,610.000000) scale(0.100000,-0.100000)",
            fill: "currentColor",
            stroke: "none",
            children: [
              /* @__PURE__ */ jsx7("path", { d: "M6015 5602 c-84 -52 -161 -190 -235 -422 -34 -106 -120 -285 -168\n-348 -115 -152 -260 -232 -417 -231 -67 0 -156 17 -171 32 -4 4 -13 7 -20 7\n-18 0 -113 61 -149 96 -75 72 -115 139 -185 309 -22 51 -50 143 -50 161 0 26\n-35 64 -59 64 -40 0 -62 -34 -91 -140 -7 -25 -16 -56 -20 -70 -4 -14 -13 -45\n-20 -70 -7 -25 -21 -70 -30 -100 -10 -30 -28 -89 -40 -130 -35 -119 -42 -143\n-52 -172 -16 -43 -12 -95 10 -125 16 -23 40 -66 113 -203 20 -37 89 -193 89\n-201 0 -5 4 -17 9 -27 12 -23 26 -60 41 -102 7 -19 16 -44 20 -55 27 -63 106\n-332 131 -440 80 -353 100 -684 49 -810 -29 -72 -47 -102 -104 -171 -92 -114\n-218 -231 -385 -359 -74 -57 -277 -195 -287 -195 -3 0 -18 -8 -32 -18 -55 -38\n-296 -165 -393 -206 -24 -10 -64 -28 -89 -38 -25 -11 -54 -24 -65 -28 -90 -39\n-342 -111 -477 -139 -239 -47 -312 -53 -568 -48 -211 5 -315 13 -390 32 -14 3\n-45 11 -70 17 -85 20 -225 70 -309 111 -397 193 -615 508 -662 957 -12 114 -6\n389 10 485 19 113 31 180 42 230 6 28 13 68 16 90 3 22 9 44 14 49 5 6 9 22 9\n37 0 15 5 31 10 34 6 3 10 22 10 41 0 21 4 33 10 29 6 -4 10 7 10 24 0 17 4\n31 8 31 4 0 14 21 21 48 8 26 18 54 22 62 8 18 128 301 172 409 l31 73 -25 19\nc-16 13 -41 19 -78 19 -52 0 -55 -2 -110 -58 -52 -53 -133 -167 -195 -273 -25\n-42 -148 -290 -167 -336 -8 -21 -14 -35 -38 -95 -5 -13 -14 -39 -21 -58 -7\n-19 -16 -44 -20 -55 -17 -42 -52 -160 -71 -240 -6 -22 -14 -58 -20 -80 -15\n-57 -39 -191 -60 -325 -17 -106 -23 -571 -9 -680 45 -362 177 -672 401 -935\n83 -100 239 -235 268 -235 6 0 11 -4 11 -10 0 -5 7 -10 15 -10 8 0 15 -5 15\n-11 0 -6 9 -9 19 -6 14 3 18 1 14 -9 -3 -8 1 -14 11 -14 9 0 16 -5 16 -11 0\n-7 10 -9 25 -5 19 5 23 3 19 -9 -4 -9 0 -15 9 -15 8 0 18 8 22 18 6 16 7 16\n19 -1 7 -9 20 -17 28 -17 19 0 44 -28 34 -37 -4 -4 -11 -1 -15 6 -5 7 -14 10\n-21 6 -20 -12 81 -57 115 -50 28 5 28 5 10 -11 -19 -14 -18 -15 23 -10 27 4\n42 2 42 -4 0 -6 -4 -9 -9 -5 -5 3 -12 1 -16 -5 -3 -6 4 -10 18 -10 13 0 27 -3\n31 -7 12 -12 80 -33 106 -32 21 1 22 2 5 6 -30 8 -72 43 -51 43 9 0 16 -4 16\n-10 0 -12 55 -13 78 -1 10 5 41 3 77 -4 268 -53 626 -62 895 -20 285 44 649\n157 905 281 352 170 615 352 848 586 81 81 150 148 152 148 5 0 -3 -25 -22\n-68 -35 -80 21 -31 131 115 170 226 266 459 336 818 49 249 53 598 10 885 -46\n313 -61 382 -87 412 -22 25 -9 48 26 48 16 0 32 4 35 9 3 4 32 11 64 14 119\n13 333 109 406 183 88 87 146 153 146 163 0 6 3 11 8 11 4 0 18 18 32 40 13\n22 28 40 32 40 4 0 8 7 8 16 0 12 5 11 20 -7 15 -19 19 -21 20 -7 0 9 3 18 8\n20 4 2 22 35 41 73 18 39 37 78 42 87 12 23 11 41 -1 33 -5 -3 -10 3 -10 14 0\n12 5 21 10 21 6 0 10 10 10 23 0 12 5 29 10 37 9 13 12 12 25 -4 8 -11 15 -30\n15 -43 0 -13 9 -63 19 -111 27 -120 38 -182 51 -287 19 -155 31 -247 41 -325\n26 -200 59 -399 79 -480 5 -19 15 -60 21 -90 7 -30 16 -59 21 -64 4 -6 8 -18\n8 -28 0 -10 4 -26 9 -36 5 -9 14 -30 21 -47 63 -152 145 -269 255 -363 120\n-103 216 -155 392 -213 88 -28 112 -32 238 -35 77 -1 130 0 118 2 -24 6 -30\n19 -13 29 6 4 8 11 5 16 -4 5 20 9 54 9 34 0 107 11 164 24 213 51 358 120\n522 251 103 82 137 118 293 308 62 75 117 137 123 137 7 0 9 -27 4 -84 -19\n-227 91 -490 266 -636 87 -72 115 -85 155 -71 31 11 65 3 84 -20 5 -6 34 -13\n108 -26 17 -3 32 -9 32 -14 0 -16 274 -10 358 7 223 46 438 206 626 469 47 66\n92 128 99 138 28 35 35 18 33 -85 -1 -115 15 -180 68 -280 65 -120 203 -233\n231 -188 3 6 16 10 28 10 19 -1 17 -3 -10 -18 -31 -17 -32 -18 -13 -30 11 -6\n27 -12 35 -12 8 0 15 -4 15 -10 0 -5 10 -10 23 -9 21 0 21 1 -3 11 l-25 10 25\n10 c14 5 61 7 105 4 117 -8 216 13 332 69 85 41 110 60 198 149 103 103 187\n211 261 338 47 78 70 105 81 94 4 -4 10 -45 14 -91 5 -69 13 -97 45 -162 43\n-87 134 -205 191 -249 78 -60 169 -111 180 -101 3 4 -1 7 -10 7 -10 0 -17 5\n-17 10 0 6 4 10 9 10 5 0 17 3 25 6 12 5 15 2 10 -10 -5 -13 -1 -15 26 -10 28\n6 46 1 102 -27 10 -5 25 -9 33 -9 8 0 23 -4 33 -9 9 -5 51 -16 92 -26 41 -9\n82 -19 90 -22 8 -3 26 -5 39 -4 20 2 22 0 15 -16 -14 -28 -16 -280 -4 -354 12\n-73 29 -95 77 -105 26 -5 30 -3 29 17 -1 30 45 49 74 31 17 -10 20 -10 20 3 0\n8 -5 15 -11 15 -5 0 -8 4 -4 10 3 5 12 7 20 3 13 -4 15 20 15 165 0 127 -3\n171 -12 175 -10 3 -10 9 -2 23 9 15 29 21 90 27 371 36 583 87 984 238 270\n101 309 118 665 284 121 57 254 117 295 135 41 18 174 77 295 132 521 236 921\n362 1278 404 68 8 60 -4 141 204 32 79 63 158 71 175 7 16 24 58 37 93 19 53\n27 64 51 69 18 4 29 14 33 29 12 48 -12 57 -191 75 -117 11 -291 36 -405 58\n-83 16 -165 33 -207 42 -24 5 -62 13 -85 18 -40 8 -125 29 -208 51 -19 5 -66\n18 -105 30 -38 11 -88 25 -110 32 -64 18 -458 148 -480 158 -11 5 -40 16 -65\n24 -43 14 -113 39 -155 56 -11 4 -58 22 -105 40 -47 18 -94 36 -105 40 -11 4\n-58 22 -105 40 -47 18 -95 36 -107 41 -13 5 -33 13 -45 18 -79 32 -379 134\n-443 151 -150 40 -202 51 -323 69 -130 20 -321 8 -452 -28 -19 -5 -46 -13 -60\n-16 -117 -31 -279 -127 -390 -231 -186 -175 -283 -406 -321 -762 -13 -122 -2\n-268 28 -382 8 -30 18 -68 23 -85 4 -16 19 -64 33 -105 49 -146 78 -295 61\n-312 -5 -5 -36 3 -89 22 -11 5 -36 14 -55 21 -65 25 -122 62 -184 120 -112\n104 -150 225 -126 394 21 151 23 184 10 200 -20 24 -85 19 -130 -11 -36 -24\n-120 -121 -120 -138 0 -5 -8 -20 -19 -34 -10 -15 -45 -79 -78 -142 -101 -194\n-154 -277 -224 -351 -49 -51 -130 -109 -153 -109 -8 0 -17 -4 -20 -8 -3 -5\n-37 -15 -76 -22 -122 -23 -245 12 -338 95 -122 110 -158 277 -107 495 63 267\n62 260 40 276 -10 8 -29 14 -41 14 -27 0 -130 -55 -170 -90 -48 -42 -127 -140\n-195 -240 -35 -52 -66 -97 -69 -100 -3 -3 -17 -21 -30 -40 -13 -19 -27 -37\n-30 -40 -3 -3 -19 -23 -35 -45 -47 -63 -152 -170 -208 -213 -128 -97 -307\n-162 -448 -162 -42 0 -173 22 -214 35 -187 63 -329 213 -366 384 -18 84 -6\n228 30 370 18 68 31 138 29 155 -3 29 -6 31 -45 34 -86 6 -197 -72 -433 -304\n-102 -100 -201 -195 -220 -210 -19 -16 -37 -31 -40 -35 -15 -18 -135 -91 -195\n-119 -107 -49 -140 -61 -217 -79 -27 -6 -69 -17 -95 -23 -81 -21 -342 -15\n-443 11 -228 57 -376 150 -495 312 -86 116 -135 238 -174 434 -43 218 -68 402\n-121 880 -25 230 -29 261 -34 290 -3 17 -10 66 -17 110 -10 71 -20 117 -45\n205 -25 91 -118 135 -189 92z m6843 -1129 c-2 -11 -20 -21 -53 -29 -47 -11\n-40 -12 92 -13 79 0 162 -5 185 -10 162 -36 244 -56 318 -78 132 -40 450 -146\n605 -203 77 -29 293 -103 480 -166 187 -63 348 -119 357 -124 10 -6 27 -10 39\n-10 45 0 8 -28 -127 -95 -77 -38 -161 -79 -185 -89 -24 -11 -82 -37 -129 -58\n-85 -39 -113 -52 -182 -82 -21 -9 -53 -22 -70 -30 -65 -28 -244 -98 -288 -112\n-25 -8 -54 -19 -65 -24 -19 -8 -126 -44 -255 -85 -84 -26 -243 -68 -325 -84\n-22 -5 -74 -15 -115 -24 -171 -35 -418 -60 -535 -55 l-80 3 -3 35 c-8 111 -51\n275 -131 499 -55 154 -71 221 -78 314 -4 45 -9 73 -14 65 -15 -24 -21 19 -10\n72 31 146 174 293 341 350 19 7 45 17 57 22 12 6 49 8 83 5 47 -4 63 -2 67 9\n7 20 25 17 21 -3z" }),
              /* @__PURE__ */ jsx7("path", { d: "M2522 5553 c-11 -16 -29 -45 -41 -65 -11 -21 -31 -55 -42 -75 -12\n-21 -32 -57 -45 -80 -54 -97 -75 -135 -98 -175 -63 -113 -96 -181 -96 -199 0\n-13 20 -32 60 -57 180 -110 455 -293 504 -334 51 -42 80 -45 105 -10 11 17 21\n35 21 40 0 6 4 12 8 14 5 2 38 59 73 128 35 69 66 127 69 130 15 15 160 312\n160 327 0 15 -87 83 -106 83 -3 0 -25 14 -49 30 -24 17 -46 30 -50 30 -4 0\n-26 14 -50 30 -24 17 -46 30 -50 30 -4 0 -26 14 -50 30 -24 17 -47 30 -50 30\n-4 0 -19 8 -33 19 -15 10 -44 28 -64 40 -21 11 -54 30 -73 41 -49 28 -80 26\n-103 -7z" }),
              /* @__PURE__ */ jsx7("path", { d: "M6478 2003 c-17 -19 -55 -82 -137 -227 -11 -18 -38 -64 -60 -101 -23\n-37 -41 -69 -41 -72 0 -14 -83 -123 -93 -123 -7 0 -22 8 -33 18 -10 10 -35 29\n-54 42 -19 14 -42 30 -50 37 -8 6 -44 33 -80 60 -36 26 -67 50 -70 53 -3 3\n-39 31 -80 62 -41 30 -106 81 -145 112 -38 31 -78 56 -87 56 -24 0 -56 -47\n-128 -185 -34 -65 -68 -128 -75 -140 -12 -19 -36 -64 -142 -263 -45 -85 -48\n-107 -16 -119 10 -4 20 -9 23 -13 21 -27 122 -91 136 -86 10 4 14 1 12 -6 -3\n-7 11 -25 31 -41 20 -15 43 -33 51 -40 68 -56 369 -277 377 -277 4 0 7 17 5\n38 -3 32 11 62 104 222 58 102 120 210 137 240 17 30 33 57 36 60 3 3 15 22\n25 43 17 33 23 37 58 37 27 0 38 -4 38 -15 0 -8 5 -15 11 -15 6 0 9 -7 5 -15\n-4 -12 -2 -13 12 -6 12 6 23 5 37 -5 10 -8 13 -14 7 -14 -7 0 -12 -7 -12 -15\n0 -8 5 -15 10 -15 6 0 10 5 10 10 0 6 7 10 15 10 17 0 20 -16 5 -25 -6 -4 18\n-27 52 -53 35 -25 65 -49 68 -52 3 -4 34 -26 70 -50 36 -24 67 -46 70 -50 8\n-11 204 -149 215 -151 6 -2 11 6 13 17 2 10 6 26 9 34 4 8 7 17 7 20 3 11 102\n188 133 238 18 29 33 56 33 61 0 5 3 11 8 13 4 2 24 37 45 78 59 120 73 138\n104 142 19 2 29 9 31 23 2 15 -19 34 -90 80 -50 33 -96 65 -102 70 -6 6 -60\n45 -121 86 -194 133 -280 193 -285 199 -10 13 -49 30 -68 30 -10 0 -26 -8 -34\n-17z" })
            ]
          }
        )
      ]
    }
  );
}

// src/design/tokens.ts
var OBSIDIAN_DARK_TOKENS = {
  bgCanvas: "#080808",
  bgSurface: "#131314",
  bgSurfaceElevated: "#1C1C1C",
  bgSurfaceBrand: "#1C1C1C",
  bgTile: "#1E1E20",
  bgTileHover: "#28282B",
  bgActive: "#2E2E30",
  bgGlass: "rgba(19, 19, 20, 0.82)",
  borderSubtle: "rgba(237, 234, 225, 0.08)",
  borderDefault: "rgba(237, 234, 225, 0.14)",
  borderStrong: "rgba(237, 234, 225, 0.26)",
  textPrimary: "#F5F4EF",
  textSecondary: "#AEACA4",
  textTertiary: "#918F88",
  accentSolid: "#EDEAE1",
  accentSolidHover: "#FFFFFF",
  accentOnSolid: "#121212",
  // Restrained Mineral Status Tokens (Obsidian Dark)
  healthyFg: "#6BBF8E",
  healthyBg: "rgba(107, 191, 142, 0.12)",
  healthyBorder: "rgba(107, 191, 142, 0.24)",
  infoFg: "#8FA8C8",
  infoBg: "rgba(143, 168, 200, 0.12)",
  infoBorder: "rgba(143, 168, 200, 0.24)",
  attentionFg: "#E0B46A",
  attentionBg: "rgba(224, 180, 106, 0.10)",
  attentionBorder: "rgba(224, 180, 106, 0.24)",
  warningFg: "#E0B46A",
  warningBg: "rgba(224, 180, 106, 0.18)",
  warningBorder: "rgba(224, 180, 106, 0.42)",
  criticalFg: "#E58079",
  criticalBg: "rgba(229, 128, 121, 0.12)",
  criticalBorder: "rgba(229, 128, 121, 0.24)",
  unknownFg: "#918F88",
  unknownBg: "#1E1E20",
  unknownBorder: "rgba(237, 234, 225, 0.14)",
  shadowCard: "inset 0 1px 0 rgba(255, 255, 255, 0.05), 0 10px 28px rgba(0, 0, 0, 0.36)",
  shadowCardHover: "inset 0 1px 0 rgba(255, 255, 255, 0.09), 0 16px 34px rgba(0, 0, 0, 0.50)",
  shadowTile: "inset 0 1px 0 rgba(255, 255, 255, 0.07), 0 2px 6px rgba(0, 0, 0, 0.35)",
  shadowDrawer: "inset 0 1px 0 rgba(255, 255, 255, 0.06), 0 24px 64px rgba(0, 0, 0, 0.65)",
  focusRing: "0 0 0 2px #080808, 0 0 0 4px #EDEAE1",
  sheenColor: "rgba(245, 244, 239, 0.055)"
};
var ALABASTER_LIGHT_TOKENS = {
  bgCanvas: "#ECEAE3",
  bgSurface: "#F7F6F2",
  bgSurfaceElevated: "#FFFFFF",
  bgSurfaceBrand: "#F5F4EF",
  bgTile: "#EFECE5",
  bgTileHover: "#E5E2D9",
  bgActive: "#DDDAD0",
  bgGlass: "rgba(247, 246, 242, 0.84)",
  borderSubtle: "rgba(28, 28, 27, 0.09)",
  borderDefault: "rgba(28, 28, 27, 0.16)",
  borderStrong: "rgba(28, 28, 27, 0.28)",
  textPrimary: "#141413",
  textSecondary: "#52504A",
  textTertiary: "#646159",
  accentSolid: "#1C1C1B",
  accentSolidHover: "#2E2E2C",
  accentOnSolid: "#F7F6F2",
  // Restrained Mineral Status Tokens (Alabaster Light)
  healthyFg: "#1D663E",
  healthyBg: "rgba(29, 102, 62, 0.10)",
  healthyBorder: "rgba(29, 102, 62, 0.22)",
  infoFg: "#2A4F7A",
  infoBg: "rgba(42, 79, 122, 0.10)",
  infoBorder: "rgba(42, 79, 122, 0.22)",
  attentionFg: "#855510",
  attentionBg: "rgba(133, 85, 16, 0.08)",
  attentionBorder: "rgba(133, 85, 16, 0.22)",
  warningFg: "#855510",
  warningBg: "rgba(133, 85, 16, 0.15)",
  warningBorder: "rgba(133, 85, 16, 0.36)",
  criticalFg: "#A32E27",
  criticalBg: "rgba(163, 46, 39, 0.10)",
  criticalBorder: "rgba(163, 46, 39, 0.22)",
  unknownFg: "#646159",
  unknownBg: "#EFECE5",
  unknownBorder: "rgba(28, 28, 27, 0.16)",
  shadowCard: "inset 0 1px 0 rgba(255, 255, 255, 0.90), 0 4px 16px rgba(28, 28, 27, 0.05)",
  shadowCardHover: "inset 0 1px 0 rgba(255, 255, 255, 1), 0 10px 26px rgba(28, 28, 27, 0.09)",
  shadowTile: "inset 0 1px 0 rgba(255, 255, 255, 0.95), 0 2px 6px rgba(28, 28, 27, 0.06)",
  shadowDrawer: "inset 0 1px 0 rgba(255, 255, 255, 0.95), 0 24px 64px rgba(28, 28, 27, 0.18)",
  focusRing: "0 0 0 2px #F7F6F2, 0 0 0 4px #1C1C1B",
  sheenColor: "rgba(255, 255, 255, 0.55)"
};
var HUSAIN_TYPOGRAPHY = {
  fontDisplay: "'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  fontBody: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  fontMono: "'JetBrains Mono', ui-monospace, 'SFMono-Regular', Menlo, monospace"
};
var HUSAIN_RADII = {
  bentoOuter: "24px",
  bentoMobile: "20px",
  card: "16px",
  tile: "14px",
  control: "12px",
  badge: "8px",
  pill: "9999px"
};
var HUSAIN_LAYOUT = {
  bentoGap: "14px",
  bentoGapMobile: "12px",
  bentoPad: "24px",
  containerMax: "1320px",
  durFast: "150ms",
  durNormal: "240ms",
  durSlow: "380ms",
  easeOut: "cubic-bezier(0.22, 1, 0.36, 1)",
  easeSpring: "cubic-bezier(0.34, 1.56, 0.64, 1)"
};
var SEVERITY_CSS_VARS = {
  healthy: {
    color: "var(--sd-healthy-fg)",
    soft: "var(--sd-healthy-bg)",
    border: "var(--sd-healthy-border)",
    text: "var(--sd-healthy-fg)"
  },
  info: {
    color: "var(--sd-info-fg)",
    soft: "var(--sd-info-bg)",
    border: "var(--sd-info-border)",
    text: "var(--sd-info-fg)"
  },
  attention: {
    color: "var(--sd-attention-fg)",
    soft: "var(--sd-attention-bg)",
    border: "var(--sd-attention-border)",
    text: "var(--sd-attention-fg)"
  },
  warning: {
    color: "var(--sd-warning-fg)",
    soft: "var(--sd-warning-bg)",
    border: "var(--sd-warning-border)",
    text: "var(--sd-warning-fg)"
  },
  critical: {
    color: "var(--sd-critical-fg)",
    soft: "var(--sd-critical-bg)",
    border: "var(--sd-critical-border)",
    text: "var(--sd-critical-fg)"
  },
  unknown: {
    color: "var(--sd-unknown-fg)",
    soft: "var(--sd-unknown-bg)",
    border: "var(--sd-unknown-border)",
    text: "var(--sd-unknown-fg)"
  }
};
function serializeThemeVars(t) {
  return [
    `--sd-bg-canvas: ${t.bgCanvas};`,
    `--sd-bg-surface: ${t.bgSurface};`,
    `--sd-bg-surface-elevated: ${t.bgSurfaceElevated};`,
    `--sd-bg-surface-brand: ${t.bgSurfaceBrand};`,
    `--sd-bg-tile: ${t.bgTile};`,
    `--sd-bg-tile-hover: ${t.bgTileHover};`,
    `--sd-bg-active: ${t.bgActive};`,
    `--sd-bg-glass: ${t.bgGlass};`,
    `--sd-border-subtle: ${t.borderSubtle};`,
    `--sd-border-default: ${t.borderDefault};`,
    `--sd-border-strong: ${t.borderStrong};`,
    `--sd-text-primary: ${t.textPrimary};`,
    `--sd-text-secondary: ${t.textSecondary};`,
    `--sd-text-tertiary: ${t.textTertiary};`,
    `--sd-accent-solid: ${t.accentSolid};`,
    `--sd-accent-solid-hover: ${t.accentSolidHover};`,
    `--sd-accent-on-solid: ${t.accentOnSolid};`,
    `--sd-healthy-fg: ${t.healthyFg};`,
    `--sd-healthy-bg: ${t.healthyBg};`,
    `--sd-healthy-border: ${t.healthyBorder};`,
    `--sd-info-fg: ${t.infoFg};`,
    `--sd-info-bg: ${t.infoBg};`,
    `--sd-info-border: ${t.infoBorder};`,
    `--sd-attention-fg: ${t.attentionFg};`,
    `--sd-attention-bg: ${t.attentionBg};`,
    `--sd-attention-border: ${t.attentionBorder};`,
    `--sd-warning-fg: ${t.warningFg};`,
    `--sd-warning-bg: ${t.warningBg};`,
    `--sd-warning-border: ${t.warningBorder};`,
    `--sd-critical-fg: ${t.criticalFg};`,
    `--sd-critical-bg: ${t.criticalBg};`,
    `--sd-critical-border: ${t.criticalBorder};`,
    `--sd-unknown-fg: ${t.unknownFg};`,
    `--sd-unknown-bg: ${t.unknownBg};`,
    `--sd-unknown-border: ${t.unknownBorder};`,
    `--sd-shadow-card: ${t.shadowCard};`,
    `--sd-shadow-card-hover: ${t.shadowCardHover};`,
    `--sd-shadow-tile: ${t.shadowTile};`,
    `--sd-shadow-drawer: ${t.shadowDrawer};`,
    `--sd-focus-ring: ${t.focusRing};`,
    `--sd-sheen-color: ${t.sheenColor};`
  ].join("\n  ");
}
var SD_DESIGN_STYLESHEET = `
.sd-root {
  ${serializeThemeVars(OBSIDIAN_DARK_TOKENS)}
  --sd-font-display: ${HUSAIN_TYPOGRAPHY.fontDisplay};
  --sd-font-body: ${HUSAIN_TYPOGRAPHY.fontBody};
  --sd-font-mono: ${HUSAIN_TYPOGRAPHY.fontMono};
  --sd-radius-bento: ${HUSAIN_RADII.bentoOuter};
  --sd-radius-mobile: ${HUSAIN_RADII.bentoMobile};
  --sd-radius-card: ${HUSAIN_RADII.card};
  --sd-radius-tile: ${HUSAIN_RADII.tile};
  --sd-radius-control: ${HUSAIN_RADII.control};
  --sd-radius-badge: ${HUSAIN_RADII.badge};
  --sd-radius-pill: ${HUSAIN_RADII.pill};
  --sd-bento-gap: ${HUSAIN_LAYOUT.bentoGap};
  --sd-bento-gap-mobile: ${HUSAIN_LAYOUT.bentoGapMobile};
  --sd-bento-pad: ${HUSAIN_LAYOUT.bentoPad};
  --sd-container-max: ${HUSAIN_LAYOUT.containerMax};
  --sd-dur-fast: ${HUSAIN_LAYOUT.durFast};
  --sd-dur-normal: ${HUSAIN_LAYOUT.durNormal};
  --sd-dur-slow: ${HUSAIN_LAYOUT.durSlow};
  --sd-ease-out: ${HUSAIN_LAYOUT.easeOut};
  --sd-ease-spring: ${HUSAIN_LAYOUT.easeSpring};
  color-scheme: dark;
  background: var(--sd-bg-canvas);
  color: var(--sd-text-primary);
  font-family: var(--sd-font-body);
  min-width: 0;
  width: 100%;
  min-height: 100%;
  -webkit-font-smoothing: antialiased;
  box-sizing: border-box;
}

.sd-root *,
.sd-root *::before,
.sd-root *::after {
  box-sizing: border-box;
}

.sd-root[data-theme="light"] {
  ${serializeThemeVars(ALABASTER_LIGHT_TOKENS)}
  color-scheme: light;
}

.sd-root .sd-shell {
  margin: 0 auto;
  width: 100%;
  max-width: var(--sd-container-max);
  padding: clamp(16px, 2.2vw, 28px);
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

/* Typography Utilities */
.sd-root .sd-display-sm {
  font-family: var(--sd-font-display);
  font-size: clamp(1.375rem, 2vw, 1.75rem);
  font-weight: 600;
  line-height: 1.18;
  letter-spacing: -0.022em;
  color: var(--sd-text-primary);
  margin: 0;
}

.sd-root .sd-heading-md {
  font-family: var(--sd-font-display);
  font-size: 1.0625rem;
  font-weight: 500;
  line-height: 1.32;
  letter-spacing: -0.012em;
  color: var(--sd-text-primary);
  margin: 0;
}

.sd-root .sd-heading-sm {
  font-family: var(--sd-font-display);
  font-size: 0.9375rem;
  font-weight: 500;
  line-height: 1.4;
  letter-spacing: -0.006em;
  color: var(--sd-text-primary);
  margin: 0;
}

.sd-root .sd-body {
  font-family: var(--sd-font-body);
  font-size: 0.875rem;
  line-height: 1.55;
  color: var(--sd-text-secondary);
}

.sd-root .sd-body-sm {
  font-family: var(--sd-font-body);
  font-size: 0.8125rem;
  line-height: 1.52;
  letter-spacing: 0.004em;
  color: var(--sd-text-secondary);
}

.sd-root .sd-eyebrow {
  font-family: var(--sd-font-body);
  font-size: 0.72rem;
  font-weight: 500;
  line-height: 1.35;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--sd-text-tertiary);
}

.sd-root .sd-mono {
  font-family: var(--sd-font-mono);
  font-size: 0.75rem;
  line-height: 1.5;
  letter-spacing: 0.01em;
}

.sd-root .sd-num {
  font-variant-numeric: tabular-nums;
}

.sd-root .sd-break {
  overflow-wrap: anywhere;
  word-break: break-word;
}

/* Bento Cards */
.sd-root .sd-bento-card {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 14px;
  padding: var(--sd-bento-pad);
  border-radius: var(--sd-radius-bento);
  background: var(--sd-bg-surface);
  border: 1px solid var(--sd-border-default);
  box-shadow: var(--sd-shadow-card);
  overflow: hidden;
  min-width: 0;
  color: var(--sd-text-primary);
  transition: transform var(--sd-dur-normal) var(--sd-ease-out),
              border-color var(--sd-dur-normal) var(--sd-ease-out),
              box-shadow var(--sd-dur-normal) var(--sd-ease-out),
              background-color var(--sd-dur-normal) var(--sd-ease-out);
}

.sd-root .sd-bento-card--compact {
  padding: 18px;
  border-radius: var(--sd-radius-card);
  gap: 12px;
}

.sd-root .sd-bento-card--elevated {
  background: var(--sd-bg-surface-elevated);
}

.sd-root .sd-bento-card--brand {
  background: var(--sd-bg-surface-brand);
}

.sd-root .sd-bento-card::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  opacity: 0;
  background: radial-gradient(
    420px circle at var(--pointer-x, 50%) var(--pointer-y, 0%),
    var(--sd-sheen-color),
    transparent 65%
  );
  transition: opacity var(--sd-dur-normal) var(--sd-ease-out);
}

.sd-root .sd-bento-card:hover::before {
  opacity: 1;
}

.sd-root .sd-bento-card > * {
  position: relative;
  z-index: 2;
}

.sd-root .sd-bento-card--interactive {
  cursor: pointer;
  text-align: left;
  width: 100%;
}

.sd-root .sd-bento-card--interactive:hover {
  transform: translateY(-2px);
  border-color: var(--sd-border-strong);
  box-shadow: var(--sd-shadow-card-hover);
}

.sd-root .sd-bento-card--interactive:active {
  transform: translateY(0);
}

/* Recessed Bento Tile */
.sd-root .sd-tile {
  background: var(--sd-bg-tile);
  border: 1px solid var(--sd-border-subtle);
  border-radius: var(--sd-radius-tile);
  box-shadow: var(--sd-shadow-tile);
  min-width: 0;
}

/* 12-Column Modular Bento Grid */
.sd-root .sd-bento-grid-12 {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: var(--sd-bento-gap);
  align-items: stretch;
}

.sd-root .sd-span-12 { grid-column: span 12; }
.sd-root .sd-span-8  { grid-column: span 8; }
.sd-root .sd-span-7  { grid-column: span 7; }
.sd-root .sd-span-6  { grid-column: span 6; }
.sd-root .sd-span-5  { grid-column: span 5; }
.sd-root .sd-span-4  { grid-column: span 4; }
.sd-root .sd-span-3  { grid-column: span 3; }

.sd-root .sd-grid-2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--sd-bento-gap);
}

.sd-root .sd-grid-3 {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--sd-bento-gap);
}

.sd-root .sd-grid-4 {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
}

@media (max-width: 1024px) {
  .sd-root .sd-span-8,
  .sd-root .sd-span-7,
  .sd-root .sd-span-6,
  .sd-root .sd-span-5,
  .sd-root .sd-span-4,
  .sd-root .sd-span-3 {
    grid-column: span 12;
  }
  .sd-root .sd-grid-3 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .sd-root .sd-grid-4 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .sd-root .sd-bento-grid-12,
  .sd-root .sd-grid-2,
  .sd-root .sd-grid-3 {
    gap: var(--sd-bento-gap-mobile);
    grid-template-columns: 1fr;
  }
  .sd-root .sd-bento-card {
    border-radius: var(--sd-radius-mobile);
    padding: 20px;
  }
}

/* Brand Lockup & 24px Clear Space */
.sd-root .sd-brand-lockup {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
}

.sd-root .sd-brand-clearspace {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  border-radius: var(--sd-radius-card);
  background: var(--sd-bg-surface-brand);
  border: 1px solid var(--sd-border-default);
  box-shadow: var(--sd-shadow-tile);
  color: var(--sd-text-primary);
  flex-shrink: 0;
}

.sd-root .sd-brand-divider {
  width: 1px;
  height: 28px;
  background: var(--sd-border-default);
}

/* Tactile Dual-Polarity Theme Switch Pill */
.sd-root .sd-theme-switch {
  position: relative;
  display: inline-flex;
  align-items: center;
  width: 64px;
  height: 34px;
  padding: 3px;
  border-radius: var(--sd-radius-pill);
  background: var(--sd-bg-tile);
  border: 1px solid var(--sd-border-default);
  box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.24);
  cursor: pointer;
  flex-shrink: 0;
  transition: background-color var(--sd-dur-normal) var(--sd-ease-out),
              border-color var(--sd-dur-normal) var(--sd-ease-out);
}

.sd-root .sd-theme-switch:hover {
  border-color: var(--sd-border-strong);
}

.sd-root .sd-theme-switch__thumb {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border-radius: var(--sd-radius-pill);
  background: var(--sd-accent-solid);
  color: var(--sd-accent-on-solid);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.28);
  transform: translateX(30px);
  transition: transform var(--sd-dur-normal) var(--sd-ease-spring),
              background-color var(--sd-dur-normal) var(--sd-ease-out);
}

.sd-root[data-theme="light"] .sd-theme-switch__thumb {
  transform: translateX(0);
}

/* Segmented Navigation Control */
.sd-root .sd-segmented {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 3px;
  padding: 4px;
  border-radius: var(--sd-radius-control);
  background: var(--sd-bg-tile);
  border: 1px solid var(--sd-border-subtle);
  max-width: 100%;
}

.sd-root .sd-segmented__btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  min-height: 34px;
  padding: 6px 13px;
  border-radius: 9px;
  border: 1px solid transparent;
  background: transparent;
  font-family: var(--sd-font-body);
  font-size: 0.8125rem;
  font-weight: 500;
  color: var(--sd-text-secondary);
  white-space: nowrap;
  cursor: pointer;
  transition: background-color var(--sd-dur-fast) var(--sd-ease-out),
              color var(--sd-dur-fast) var(--sd-ease-out),
              border-color var(--sd-dur-fast) var(--sd-ease-out);
}

.sd-root .sd-segmented__btn:hover {
  color: var(--sd-text-primary);
}

.sd-root .sd-segmented__btn[aria-selected="true"] {
  background: var(--sd-bg-surface-elevated);
  color: var(--sd-text-primary);
  border-color: var(--sd-border-default);
  box-shadow: var(--sd-shadow-tile);
}

/* Circular Diagonal Arrow Motif */
.sd-root .sd-circle-arrow {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: var(--sd-radius-pill);
  background: var(--sd-bg-tile);
  border: 1px solid var(--sd-border-default);
  color: var(--sd-text-primary);
  box-shadow: var(--sd-shadow-tile);
  flex-shrink: 0;
  transition: background-color var(--sd-dur-fast) var(--sd-ease-out),
              border-color var(--sd-dur-fast) var(--sd-ease-out),
              transform var(--sd-dur-normal) var(--sd-ease-out);
}

.sd-root .sd-circle-arrow svg {
  transition: transform var(--sd-dur-normal) var(--sd-ease-out);
}

.sd-root .sd-bento-card--interactive:hover .sd-circle-arrow,
.sd-root .sd-circle-arrow:hover {
  background: var(--sd-bg-tile-hover);
  border-color: var(--sd-border-strong);
}

.sd-root .sd-bento-card--interactive:hover .sd-circle-arrow svg,
.sd-root .sd-circle-arrow:hover svg {
  transform: translate(2px, -2px);
}

/* Mineral Pills & Badges */
.sd-root .sd-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 24px;
  padding: 0 10px;
  border-radius: var(--sd-radius-pill);
  border: 1px solid var(--sd-border-default);
  background: var(--sd-bg-tile);
  color: var(--sd-text-secondary);
  font-size: 0.75rem;
  font-weight: 500;
  line-height: 1;
  white-space: nowrap;
}

.sd-root .sd-pill--badge {
  border-radius: var(--sd-radius-badge);
}

.sd-root .sd-pill--healthy { background: var(--sd-healthy-bg); border-color: var(--sd-healthy-border); color: var(--sd-healthy-fg); }
.sd-root .sd-pill--info { background: var(--sd-info-bg); border-color: var(--sd-info-border); color: var(--sd-info-fg); }
.sd-root .sd-pill--attention { background: var(--sd-attention-bg); border-color: var(--sd-attention-border); color: var(--sd-attention-fg); }
.sd-root .sd-pill--warning { background: var(--sd-warning-bg); border-color: var(--sd-warning-border); color: var(--sd-warning-fg); }
.sd-root .sd-pill--critical { background: var(--sd-critical-bg); border-color: var(--sd-critical-border); color: var(--sd-critical-fg); }
.sd-root .sd-pill--unknown { background: var(--sd-unknown-bg); border-color: var(--sd-unknown-border); color: var(--sd-unknown-fg); }
.sd-root .sd-pill--accent { background: var(--sd-bg-tile); border-color: var(--sd-border-strong); color: var(--sd-text-primary); }
.sd-root .sd-pill--dashed { border-style: dashed; }

.sd-root .sd-icon-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: var(--sd-radius-badge);
  background: var(--sd-bg-tile);
  border: 1px solid var(--sd-border-default);
  color: var(--sd-text-primary);
  box-shadow: var(--sd-shadow-tile);
  flex-shrink: 0;
}

/* Form Controls */
.sd-root .sd-control {
  height: 38px;
  padding: 0 12px;
  border-radius: var(--sd-radius-control);
  border: 1px solid var(--sd-border-default);
  background: var(--sd-bg-tile);
  color: var(--sd-text-primary);
  font-family: var(--sd-font-body);
  font-size: 0.8125rem;
  transition: border-color var(--sd-dur-fast) var(--sd-ease-out),
              background-color var(--sd-dur-fast) var(--sd-ease-out);
}

.sd-root .sd-control:hover {
  border-color: var(--sd-border-strong);
}

.sd-root .sd-control:focus {
  outline: none;
  border-color: var(--sd-accent-solid);
  background: var(--sd-bg-surface-elevated);
}

.sd-root .sd-control:focus-visible,
.sd-root button:focus-visible,
.sd-root summary:focus-visible {
  outline: none;
  box-shadow: var(--sd-focus-ring);
}

/* Monochrome Button Hierarchy */
.sd-root .sd-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  min-height: 36px;
  padding: 0 14px;
  border-radius: var(--sd-radius-control);
  border: 1px solid transparent;
  font-family: var(--sd-font-body);
  font-size: 0.8125rem;
  font-weight: 500;
  letter-spacing: -0.008em;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color var(--sd-dur-fast) var(--sd-ease-out),
              border-color var(--sd-dur-fast) var(--sd-ease-out),
              color var(--sd-dur-fast) var(--sd-ease-out),
              transform var(--sd-dur-fast) var(--sd-ease-out);
}

.sd-root .sd-btn--sm {
  min-height: 30px;
  padding: 0 11px;
  font-size: 0.75rem;
  border-radius: 10px;
}

.sd-root .sd-btn:disabled {
  opacity: 0.48;
  cursor: not-allowed;
  pointer-events: none;
}

.sd-root .sd-btn:active:not(:disabled) {
  transform: scale(0.98);
}

.sd-root .sd-btn--primary {
  background: var(--sd-accent-solid);
  color: var(--sd-accent-on-solid);
  border-color: var(--sd-accent-solid);
}

.sd-root .sd-btn--primary:hover:not(:disabled) {
  background: var(--sd-accent-solid-hover);
  border-color: var(--sd-accent-solid-hover);
}

.sd-root .sd-btn--secondary {
  background: var(--sd-bg-tile);
  color: var(--sd-text-primary);
  border-color: var(--sd-border-default);
  box-shadow: var(--sd-shadow-tile);
}

.sd-root .sd-btn--secondary:hover:not(:disabled) {
  background: var(--sd-bg-tile-hover);
  border-color: var(--sd-border-strong);
}

.sd-root .sd-btn--quiet {
  background: transparent;
  color: var(--sd-text-secondary);
  border-color: transparent;
}

.sd-root .sd-btn--quiet:hover:not(:disabled) {
  background: var(--sd-bg-tile);
  color: var(--sd-text-primary);
}

.sd-root .sd-btn--alert {
  background: var(--sd-critical-bg);
  color: var(--sd-critical-fg);
  border-color: var(--sd-critical-border);
}

.sd-root .sd-btn--alert:hover:not(:disabled) {
  border-color: var(--sd-critical-fg);
}

/* Mineral Status Banners */
.sd-root .sd-banner {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 14px;
  padding: 14px 16px;
  border-radius: var(--sd-radius-card);
  border: 1px solid var(--sd-border-default);
  border-left-width: 3px;
  background: var(--sd-bg-tile);
}

.sd-root .sd-banner--error,
.sd-root .sd-banner--daemon_offline {
  background: var(--sd-critical-bg);
  border-color: var(--sd-critical-border);
  border-left-color: var(--sd-critical-fg);
}

.sd-root .sd-banner--stale {
  background: var(--sd-warning-bg);
  border-color: var(--sd-warning-border);
  border-left-color: var(--sd-warning-fg);
}

.sd-root .sd-banner--permission_limited {
  background: var(--sd-unknown-bg);
  border-color: var(--sd-unknown-border);
  border-left-color: var(--sd-unknown-fg);
}

.sd-root .sd-banner--empty {
  background: var(--sd-bg-tile);
  border-color: var(--sd-border-default);
  border-left-color: var(--sd-border-strong);
}

.sd-root .sd-banner--loading {
  background: var(--sd-info-bg);
  border-color: var(--sd-info-border);
  border-left-color: var(--sd-info-fg);
}

/* Detail Drawer */
.sd-root .sd-drawer {
  background: var(--sd-bg-surface-elevated);
  border: 1px solid var(--sd-border-default);
  border-radius: var(--sd-radius-bento);
  box-shadow: var(--sd-shadow-drawer);
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
}

/* Interactive List Rows & Matrix Segments */
.sd-root .sd-row-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;
  padding: 14px 16px;
  text-align: left;
  background: var(--sd-bg-surface);
  border: 1px solid var(--sd-border-default);
  border-left: 3px solid transparent;
  border-radius: var(--sd-radius-card);
  color: var(--sd-text-primary);
  cursor: pointer;
  min-width: 0;
  transition: background-color var(--sd-dur-fast) var(--sd-ease-out),
              border-color var(--sd-dur-fast) var(--sd-ease-out);
}

.sd-root .sd-row-item:hover {
  background: var(--sd-bg-tile);
  border-color: var(--sd-border-strong);
}

.sd-root .sd-row-item[aria-pressed="true"] {
  background: var(--sd-bg-tile-hover);
  border-color: var(--sd-border-strong);
  border-left-color: var(--sd-accent-solid);
}

.sd-root .sd-matrix-grid {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 8px;
}

@media (max-width: 900px) {
  .sd-root .sd-matrix-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 520px) {
  .sd-root .sd-matrix-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.sd-root .sd-matrix-seg {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 10px 12px;
  border-radius: var(--sd-radius-tile);
  border: 1px solid var(--sd-border-subtle);
  background: var(--sd-bg-tile);
  box-shadow: var(--sd-shadow-tile);
  color: var(--sd-text-primary);
  text-align: left;
  cursor: pointer;
  min-width: 0;
  transition: background-color var(--sd-dur-fast) var(--sd-ease-out),
              border-color var(--sd-dur-fast) var(--sd-ease-out),
              transform var(--sd-dur-fast) var(--sd-ease-out);
}

.sd-root .sd-matrix-seg:hover {
  background: var(--sd-bg-tile-hover);
  border-color: var(--sd-border-strong);
  transform: translateY(-1px);
}

/* Progress Bars */
.sd-root .sd-progress-track {
  position: relative;
  height: 8px;
  width: 100%;
  overflow: hidden;
  border-radius: var(--sd-radius-pill);
  background: var(--sd-bg-tile);
  border: 1px solid var(--sd-border-subtle);
}

.sd-root .sd-progress-fill {
  height: 100%;
  border-radius: var(--sd-radius-pill);
  background: var(--sd-accent-solid);
  transition: width var(--sd-dur-normal) var(--sd-ease-out);
}

/* Monochrome Skeleton Loader */
@keyframes sd-skeleton-pulse {
  0%, 100% { opacity: 0.45; }
  50% { opacity: 0.85; }
}

.sd-root .sd-skeleton-bar {
  border-radius: 8px;
  background: var(--sd-bg-tile);
  border: 1px solid var(--sd-border-subtle);
  animation: sd-skeleton-pulse 1.6s var(--sd-ease-out) infinite;
}

/* Scoped Layout & Text Helpers (framework-independent) */
.sd-root .sd-col { display: flex; flex-direction: column; min-width: 0; }
.sd-root .sd-row { display: flex; flex-direction: row; align-items: center; min-width: 0; }
.sd-root .sd-row-start { display: flex; flex-direction: row; align-items: flex-start; min-width: 0; }
.sd-root .sd-between { justify-content: space-between; }
.sd-root .sd-end { justify-content: flex-end; }
.sd-root .sd-wrap { flex-wrap: wrap; }
.sd-root .sd-flex-1 { flex: 1 1 0%; min-width: 0; }
.sd-root .sd-min-w-0 { min-width: 0; }
.sd-root .sd-w-full { width: 100%; }
.sd-root .sd-gap-1 { gap: 4px; }
.sd-root .sd-gap-2 { gap: 8px; }
.sd-root .sd-gap-3 { gap: 12px; }
.sd-root .sd-gap-4 { gap: 16px; }
.sd-root .sd-gap-5 { gap: 20px; }
.sd-root .sd-pad-tile { padding: 14px; }
.sd-root .sd-pad-inset { padding: 12px 14px; }
.sd-root .sd-text-primary { color: var(--sd-text-primary); }
.sd-root .sd-text-secondary { color: var(--sd-text-secondary); }
.sd-root .sd-text-tertiary { color: var(--sd-text-tertiary); }
.sd-root .sd-divider-b { padding-bottom: 12px; border-bottom: 1px solid var(--sd-border-subtle); }
.sd-root .sd-count-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: var(--sd-radius-pill);
  background: var(--sd-attention-bg);
  border: 1px solid var(--sd-attention-border);
  color: var(--sd-attention-fg);
  font-family: var(--sd-font-mono);
  font-size: 10px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.sd-root .sd-details {
  padding: 12px 14px;
  border-radius: var(--sd-radius-tile);
  background: var(--sd-bg-tile);
  border: 1px solid var(--sd-border-subtle);
}
.sd-root .sd-details summary {
  cursor: pointer;
  font-size: 0.75rem;
  font-weight: 500;
  color: var(--sd-text-secondary);
}
.sd-root .sd-details summary:hover {
  color: var(--sd-text-primary);
}
.sd-root .sd-pre {
  margin: 10px 0 0;
  overflow-x: auto;
  font-family: var(--sd-font-mono);
  font-size: 0.75rem;
  line-height: 1.5;
  color: var(--sd-text-secondary);
}
.sd-root .sd-list {
  margin: 0;
  padding-left: 18px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 0.75rem;
  line-height: 1.5;
  color: var(--sd-text-secondary);
}

@media (prefers-reduced-motion: reduce) {
  .sd-root *,
  .sd-root *::before,
  .sd-root *::after {
    transition-duration: 0.01ms !important;
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
  }
}
`;

// src/design/StyleSheet.tsx
import { jsx as jsx8 } from "react/jsx-runtime";
function StyleSheet() {
  return /* @__PURE__ */ jsx8("style", { "data-sd-design-system": "husain-bento", children: SD_DESIGN_STYLESHEET });
}

// src/views/CollectorsView.tsx
import { Badge as Badge3 } from "@hermes/plugin-sdk";
import { useMemo as useMemo2, useState } from "react";

// src/components/CollectorCard.tsx
import { Badge, StatusDot as StatusDot4 } from "@hermes/plugin-sdk";

// src/components/AvailabilityBadge.tsx
import { StatusDot as StatusDot3 } from "@hermes/plugin-sdk";
import { jsx as jsx9, jsxs as jsxs5 } from "react/jsx-runtime";
var AVAILABILITY_META = {
  available: {
    label: "Available",
    tone: "good",
    description: "Telemetry source is accessible and returning real data.",
    pillClass: "sd-pill--healthy"
  },
  degraded: {
    label: "Degraded",
    tone: "warn",
    description: "Some features are unavailable or permission-limited.",
    pillClass: "sd-pill--warning"
  },
  unavailable: {
    label: "Unavailable",
    tone: "bad",
    description: "Collector could not access telemetry.",
    pillClass: "sd-pill--critical"
  },
  permission_limited: {
    label: "Permission Limited",
    tone: "muted",
    description: "Restricted by unprivileged user boundary (never inferred as zero).",
    pillClass: "sd-pill--unknown sd-pill--dashed"
  },
  not_detected: {
    label: "Not Detected",
    tone: "muted",
    description: "Hardware or subsystem is not present on this host.",
    pillClass: "sd-pill--unknown sd-pill--dashed"
  },
  unsupported: {
    label: "Unsupported",
    tone: "muted",
    description: "Interface is not supported on this platform.",
    pillClass: "sd-pill--unknown sd-pill--dashed"
  },
  dependency_missing: {
    label: "Dependency Missing",
    tone: "warn",
    description: "Optional host library or service is not installed.",
    pillClass: "sd-pill--attention sd-pill--dashed"
  },
  temporarily_unavailable: {
    label: "Temporarily Unavailable",
    tone: "warn",
    description: "Host service did not respond in time or is currently offline.",
    pillClass: "sd-pill--warning"
  },
  disabled_by_policy: {
    label: "Disabled by Policy",
    tone: "muted",
    description: "Intentionally disabled by security policy.",
    pillClass: "sd-pill--info sd-pill--dashed"
  },
  unknown: {
    label: "Unknown",
    tone: "muted",
    description: "Availability has not been determined yet.",
    pillClass: "sd-pill--unknown sd-pill--dashed"
  }
};
function getAvailabilityMeta(state) {
  return AVAILABILITY_META[state];
}
function AvailabilityBadge({ availability, reason, className = "" }) {
  const meta = getAvailabilityMeta(availability);
  return /* @__PURE__ */ jsxs5(
    "span",
    {
      title: reason ?? meta.description,
      "aria-label": `Availability: ${meta.label}`,
      "data-sd-availability": availability,
      className: `sd-pill ${meta.pillClass} ${className}`.trim(),
      children: [
        /* @__PURE__ */ jsx9(StatusDot3, { tone: meta.tone }),
        /* @__PURE__ */ jsx9("span", { children: meta.label })
      ]
    }
  );
}

// src/components/formatters.ts
var DOMAIN_META = {
  hardware: {
    id: "hardware",
    label: "Hardware",
    glyph: "\u2B21",
    subtitle: "Processor scaling, thermal sensors, cooling fan, and graphics presence",
    cadenceLabel: "15s tier"
  },
  power: {
    id: "power",
    label: "Power",
    glyph: "\u26A1",
    subtitle: "Battery charge, health wear, charge thresholds, and read-only power profile",
    cadenceLabel: "30s tier"
  },
  storage: {
    id: "storage",
    label: "Storage",
    glyph: "\u25EB",
    subtitle: "Filesystem capacity, UDisks2 NVMe SMART health, and snapshot visibility",
    cadenceLabel: "300s tier"
  },
  network: {
    id: "network",
    label: "Network",
    glyph: "\u25C8",
    subtitle: "Connectivity, DNS resolver, FirewallD posture, and listening socket exposure",
    cadenceLabel: "60s tier"
  },
  security: {
    id: "security",
    label: "Security",
    glyph: "\u26E8",
    subtitle: "SELinux enforcement, audit/journal boundaries, and kernel security posture",
    cadenceLabel: "60s tier"
  },
  services: {
    id: "services",
    label: "Services",
    glyph: "\u2699",
    subtitle: "System and current-user systemd managers, failed units, and attribution limits",
    cadenceLabel: "30s tier"
  }
};
var SENSITIVE_KEY_RE = /(?:password|secret|token|psk|api_?key|credential|private_?key|authorization|cookie|passphrase)/i;
function asObj(v) {
  return typeof v === "object" && v !== null && !Array.isArray(v) ? v : null;
}
function asNum(v) {
  return typeof v === "number" && Number.isFinite(v) ? v : null;
}
function asStr(v) {
  return typeof v === "string" && v.length > 0 ? v : null;
}
function asBoolVal(v) {
  return typeof v === "boolean" ? v : null;
}
function asArr(v) {
  return Array.isArray(v) ? v : [];
}
function asStrList(v) {
  return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
}
function formatBytes(bytes) {
  if (bytes === null || bytes === void 0 || !Number.isFinite(bytes) || bytes < 0) {
    return "Unavailable";
  }
  const gib = 1024 ** 3;
  const tib = 1024 ** 4;
  const mib = 1024 ** 2;
  if (bytes >= tib) return `${(bytes / tib).toFixed(2)} TiB`;
  if (bytes >= gib) return `${(bytes / gib).toFixed(1)} GiB`;
  if (bytes >= mib) return `${(bytes / mib).toFixed(1)} MiB`;
  if (bytes >= 1024) return `${Math.round(bytes / 1024)} KiB`;
  return `${Math.round(bytes)} B`;
}
function formatUptime(seconds) {
  if (seconds === null || seconds === void 0 || !Number.isFinite(seconds) || seconds < 0) {
    return "Unavailable";
  }
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor(seconds % 86400 / 3600);
  const mins = Math.floor(seconds % 3600 / 60);
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${mins}m`;
  return `${mins}m`;
}
function formatTempC(val) {
  const num = asNum(val);
  return num === null ? "Unavailable" : `${num.toFixed(1)} \xB0C`;
}
function formatPercent(val, digits = 1) {
  const num = asNum(val);
  return num === null ? "Unavailable" : `${num.toFixed(digits)}%`;
}
function formatMhz(val) {
  const num = asNum(val);
  if (num === null) return "Unavailable";
  if (num >= 1e3) return `${(num / 1e3).toFixed(2)} GHz`;
  return `${Math.round(num)} MHz`;
}
function formatFeatureName(feature) {
  if (feature.startsWith("mount_usage:")) {
    return `Mount ${feature.slice("mount_usage:".length)}`;
  }
  if (feature.startsWith("nvme_smart:")) {
    return `NVMe SMART \xB7 ${feature.slice("nvme_smart:".length)}`;
  }
  if (feature.startsWith("listener:")) {
    return `Listener ${feature.slice("listener:".length)}`;
  }
  if (feature.startsWith("systemd_manager:")) {
    const scope = feature.slice("systemd_manager:".length);
    return scope === "system" ? "System Manager (systemd --system)" : "User Manager (systemd --user)";
  }
  if (feature.startsWith("systemd_failed_unit:")) {
    return `Failed Unit \xB7 ${feature.slice("systemd_failed_unit:".length)}`;
  }
  return feature.replaceAll("_", " ").replaceAll(":", " \xB7 ").replace(/\b\w/g, (c) => c.toUpperCase());
}
function redactSensitiveEntries(obj) {
  const pairs = [];
  for (const [key, val] of Object.entries(obj)) {
    if (SENSITIVE_KEY_RE.test(key)) {
      pairs.push([key, "[redacted]"]);
      continue;
    }
    if (val === null || val === void 0) {
      pairs.push([key, "Unavailable"]);
    } else if (typeof val === "boolean") {
      pairs.push([key, val ? "Yes" : "No"]);
    } else if (typeof val === "number") {
      pairs.push([key, Number.isFinite(val) ? String(val) : "Unavailable"]);
    } else if (typeof val === "string") {
      pairs.push([key, val]);
    } else if (Array.isArray(val)) {
      pairs.push([key, val.length === 0 ? "None" : `${val.length} item(s)`]);
    } else {
      pairs.push([key, "Structured record"]);
    }
  }
  return pairs;
}
function summarizeObservationValue(obs) {
  if (obs.availability === "permission_limited") {
    return "Permission-limited (unavailable)";
  }
  if (obs.availability === "not_detected") {
    return "Not detected";
  }
  if (obs.availability === "disabled_by_policy") {
    return "Disabled by policy";
  }
  if (obs.availability !== "available" && obs.value === null) {
    return `Unavailable (${obs.availability})`;
  }
  if (obs.value === null || obs.value === void 0) {
    return "Unavailable";
  }
  if (typeof obs.value === "number") {
    if (obs.unit === "celsius") return formatTempC(obs.value);
    if (obs.unit === "percent") return formatPercent(obs.value);
    return obs.unit ? `${obs.value} ${obs.unit}` : String(obs.value);
  }
  if (typeof obs.value === "boolean") {
    return obs.value ? "Yes" : "No";
  }
  if (typeof obs.value === "string") {
    return obs.value;
  }
  if (Array.isArray(obs.value)) {
    return `${obs.value.length} item(s)`;
  }
  const obj = asObj(obs.value);
  if (!obj) return "Unavailable";
  const entries = redactSensitiveEntries(obj).slice(0, 4);
  return entries.map(([k, v]) => `${k}: ${v}`).join(" \xB7 ");
}
function findObservation(observations, feature) {
  return observations.find((o) => o.feature === feature);
}
function filterObservationsByPrefix(observations, prefix) {
  return observations.filter((o) => o.feature.startsWith(prefix));
}
function formatTimestampShort(iso) {
  if (!iso) return "Unavailable";
  const parsed = Date.parse(iso);
  if (Number.isNaN(parsed)) return iso;
  return new Date(parsed).toISOString().replace("T", " ").slice(0, 19) + "Z";
}
function formatDurationMs(ms) {
  if (ms === null || ms === void 0 || !Number.isFinite(ms) || ms < 0) {
    return "Unavailable";
  }
  if (ms >= 1e3) return `${(ms / 1e3).toFixed(2)} s`;
  return `${ms.toFixed(1)} ms`;
}
function formatIntervalSeconds(seconds) {
  if (seconds === null || seconds === void 0 || !Number.isFinite(seconds) || seconds <= 0) {
    return "Unavailable";
  }
  if (seconds >= 60 && seconds % 60 === 0) {
    return `${seconds / 60}m (${seconds}s)`;
  }
  return `${Math.round(seconds)}s`;
}
function deriveFreshnessPresentation(freshness) {
  if (!freshness) {
    return {
      state: "unknown",
      label: "Unknown",
      tone: "muted",
      uiDerived: false,
      detail: "No freshness metadata reported by backend."
    };
  }
  if (freshness.last_success_at === null && freshness.collected_at === null) {
    return {
      state: "unavailable",
      label: "Unavailable",
      tone: "muted",
      uiDerived: false,
      detail: "No successful collection recorded yet."
    };
  }
  if (freshness.stale) {
    return {
      state: "stale",
      label: "Stale",
      tone: "warn",
      uiDerived: false,
      detail: `Exceeded backend staleness threshold (${formatIntervalSeconds(freshness.stale_after_seconds)}).`
    };
  }
  if (freshness.age_seconds !== null && freshness.interval_seconds > 0 && freshness.age_seconds >= freshness.interval_seconds) {
    return {
      state: "aging",
      label: "Aging (UI)",
      tone: "warn",
      uiDerived: true,
      detail: `UI presentation: age (${Math.round(freshness.age_seconds)}s) exceeds expected cadence (${formatIntervalSeconds(freshness.interval_seconds)}) but remains below backend stale threshold (${formatIntervalSeconds(freshness.stale_after_seconds)}).`
    };
  }
  return {
    state: "fresh",
    label: "Fresh",
    tone: "good",
    uiDerived: false,
    detail: `Within expected cadence (${formatIntervalSeconds(freshness.interval_seconds)}).`
  };
}
function sanitizeStructuredValue(value, depth = 0) {
  if (depth > 6) return "[truncated]";
  if (value === null || value === void 0) return value;
  if (typeof value === "string") {
    return value.length > 512 ? `${value.slice(0, 512)}\u2026` : value;
  }
  if (typeof value === "number" || typeof value === "boolean") return value;
  if (Array.isArray(value)) {
    return value.slice(0, 100).map((item) => sanitizeStructuredValue(item, depth + 1));
  }
  const obj = asObj(value);
  if (!obj) return String(value);
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    if (SENSITIVE_KEY_RE.test(k)) {
      out[k] = "[redacted]";
    } else {
      out[k] = sanitizeStructuredValue(v, depth + 1);
    }
  }
  return out;
}
function sanitizeErrorMessage(message) {
  if (!message) return null;
  const firstLine = message.split(/\r?\n/).map((line) => line.trim()).find(
    (line) => line.length > 0 && !line.startsWith("Traceback") && !line.startsWith('File "') && !line.startsWith("at ")
  );
  const cleaned = (firstLine ?? message.split(/\r?\n/, 1)[0] ?? "").trim();
  if (!cleaned) return "Error details redacted";
  const redacted = cleaned.replace(
    /\b(?:token|password|secret|psk|api_?key)\s*[:=]\s*\S+/gi,
    "[redacted]"
  );
  return redacted.length > 220 ? `${redacted.slice(0, 220)}\u2026` : redacted;
}
function collectorToDomain(collector) {
  if (collector === "hardware" || collector === "power" || collector === "storage" || collector === "network" || collector === "security" || collector === "services") {
    return collector;
  }
  return null;
}
function formatCollectorLabel(collector) {
  const dom = collectorToDomain(collector);
  if (dom) return `${DOMAIN_META[dom].label} Collector`;
  switch (collector) {
    case "host_metrics":
      return "Host Metrics Probe";
    case "systemd_probe":
      return "Systemd Probe";
    case "journal_probe":
      return "Journal Scope Probe";
    default:
      return formatFeatureName(collector);
  }
}

// src/components/FreshnessScale.tsx
import { jsx as jsx10, jsxs as jsxs6 } from "react/jsx-runtime";
function FreshnessScale({ freshness }) {
  const presentation = deriveFreshnessPresentation(freshness);
  if (!freshness || freshness.age_seconds === null || freshness.stale_after_seconds <= 0) {
    return /* @__PURE__ */ jsx10("div", { className: "sd-col sd-gap-1", "aria-label": `Freshness scale: ${presentation.label}`, children: /* @__PURE__ */ jsx10(
      "div",
      {
        style: {
          height: "6px",
          width: "100%",
          borderRadius: "var(--sd-radius-pill)",
          background: "var(--sd-bg-tile)",
          border: "1px dashed var(--sd-border-default)"
        }
      }
    ) });
  }
  const ratio = Math.min(100, Math.max(4, freshness.age_seconds / freshness.stale_after_seconds * 100));
  const cadenceMark = Math.min(
    96,
    Math.max(4, freshness.interval_seconds / freshness.stale_after_seconds * 100)
  );
  const fillColor = presentation.state === "stale" ? "var(--sd-warning-fg)" : presentation.state === "aging" ? "var(--sd-attention-fg)" : "var(--sd-healthy-fg)";
  return /* @__PURE__ */ jsx10(
    "div",
    {
      className: "sd-col sd-gap-1",
      title: presentation.detail,
      "aria-label": `Freshness scale: ${presentation.label}`,
      children: /* @__PURE__ */ jsxs6(
        "div",
        {
          style: {
            position: "relative",
            height: "6px",
            width: "100%",
            overflow: "hidden",
            borderRadius: "var(--sd-radius-pill)",
            background: "var(--sd-bg-tile)",
            border: "1px solid var(--sd-border-subtle)"
          },
          children: [
            /* @__PURE__ */ jsx10(
              "div",
              {
                style: {
                  height: "100%",
                  borderRadius: "var(--sd-radius-pill)",
                  width: `${ratio}%`,
                  background: fillColor
                }
              }
            ),
            /* @__PURE__ */ jsx10(
              "div",
              {
                "aria-hidden": "true",
                title: `Expected cadence: ${formatIntervalSeconds(freshness.interval_seconds)}`,
                style: {
                  position: "absolute",
                  top: 0,
                  bottom: 0,
                  left: `${cadenceMark}%`,
                  width: "1.5px",
                  background: "var(--sd-text-tertiary)",
                  opacity: 0.75
                }
              }
            )
          ]
        }
      )
    }
  );
}

// src/components/CollectorCard.tsx
import { jsx as jsx11, jsxs as jsxs7 } from "react/jsx-runtime";
function CollectorCard({ item, selected, onSelect }) {
  const { collector, capability, freshness } = item;
  const domain = collectorToDomain(collector);
  const fresh = deriveFreshnessPresentation(freshness);
  const ageText = freshness?.age_seconds !== null && freshness?.age_seconds !== void 0 ? formatAgeSeconds(freshness.age_seconds) : null;
  const sanitizedError = sanitizeErrorMessage(freshness?.last_error);
  return /* @__PURE__ */ jsxs7(
    "button",
    {
      type: "button",
      "aria-pressed": selected,
      onClick: () => onSelect(collector),
      className: "sd-row-item",
      children: [
        /* @__PURE__ */ jsxs7("div", { className: "sd-row-start sd-between sd-wrap sd-gap-2", children: [
          /* @__PURE__ */ jsxs7("div", { className: "sd-col sd-flex-1 sd-gap-1", children: [
            /* @__PURE__ */ jsxs7("div", { className: "sd-row sd-wrap sd-gap-2", children: [
              domain ? /* @__PURE__ */ jsx11(DomainIcon, { domain, size: 14, className: "sd-text-tertiary" }) : null,
              /* @__PURE__ */ jsx11("span", { className: "sd-text-primary", style: { fontSize: "0.8125rem", fontWeight: 600 }, children: formatCollectorLabel(collector) }),
              /* @__PURE__ */ jsx11(Badge, { variant: "default", className: "sd-pill sd-pill--badge", children: domain ? DOMAIN_META[domain].label : "Host Probe" }),
              /* @__PURE__ */ jsx11("span", { className: "sd-mono sd-text-tertiary", style: { fontSize: "0.7rem" }, children: collector })
            ] }),
            capability.reason ? /* @__PURE__ */ jsx11("span", { className: "sd-break sd-body-sm", style: { fontSize: "0.75rem" }, children: capability.reason }) : null
          ] }),
          /* @__PURE__ */ jsxs7("div", { className: "sd-row sd-wrap sd-gap-2", children: [
            /* @__PURE__ */ jsx11(AvailabilityBadge, { availability: capability.status, reason: capability.reason }),
            /* @__PURE__ */ jsxs7(
              "span",
              {
                title: fresh.detail,
                "aria-label": `Freshness: ${fresh.label}`,
                className: "sd-pill sd-num",
                children: [
                  /* @__PURE__ */ jsx11(StatusDot4, { tone: fresh.tone }),
                  /* @__PURE__ */ jsx11("span", { children: ageText ? `${fresh.label} \xB7 ${ageText}` : fresh.label })
                ]
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsx11(FreshnessScale, { freshness }),
        /* @__PURE__ */ jsxs7("div", { className: "sd-grid-4 sd-text-secondary", style: { fontSize: "0.75rem" }, children: [
          /* @__PURE__ */ jsxs7("span", { children: [
            "Cadence: ",
            formatIntervalSeconds(freshness?.interval_seconds)
          ] }),
          /* @__PURE__ */ jsxs7("span", { children: [
            "Duration: ",
            formatDurationMs(freshness?.last_duration_ms)
          ] }),
          /* @__PURE__ */ jsxs7("span", { className: "sd-num", children: [
            "Failures: ",
            freshness ? freshness.consecutive_failures : "Unavailable"
          ] }),
          /* @__PURE__ */ jsxs7("span", { className: "sd-num", children: [
            "Features: ",
            capability.available_features.length,
            " avail",
            capability.unavailable_features.length > 0 ? ` \xB7 ${capability.unavailable_features.length} limited` : ""
          ] })
        ] }),
        /* @__PURE__ */ jsxs7("div", { className: "sd-row sd-between sd-wrap sd-gap-2 sd-mono sd-text-tertiary", style: { fontSize: "0.7rem" }, children: [
          /* @__PURE__ */ jsxs7("span", { children: [
            "Last success: ",
            formatTimestampShort(freshness?.last_success_at)
          ] }),
          /* @__PURE__ */ jsxs7("span", { children: [
            "Last check: ",
            formatTimestampShort(freshness?.collected_at ?? capability.last_checked_at)
          ] })
        ] }),
        sanitizedError ? /* @__PURE__ */ jsxs7(
          "div",
          {
            className: "sd-break sd-mono",
            style: {
              padding: "6px 10px",
              borderRadius: "var(--sd-radius-badge)",
              background: "var(--sd-critical-bg)",
              border: "1px solid var(--sd-critical-border)",
              color: "var(--sd-critical-fg)",
              fontSize: "0.7rem"
            },
            children: [
              "Last error: ",
              sanitizedError
            ]
          }
        ) : null
      ]
    }
  );
}

// src/components/CollectorDetail.tsx
import { Badge as Badge2, StatusDot as StatusDot5 } from "@hermes/plugin-sdk";

// src/components/DetailDrawer.tsx
import { jsx as jsx12, jsxs as jsxs8 } from "react/jsx-runtime";
function DetailDrawer({ title, subtitle, badges, onClose, children }) {
  return /* @__PURE__ */ jsxs8(
    "aside",
    {
      role: "region",
      "aria-label": `Details: ${title}`,
      onKeyDown: (e) => {
        if (e.key === "Escape") {
          onClose();
        }
      },
      className: "sd-drawer",
      children: [
        /* @__PURE__ */ jsxs8("div", { className: "sd-row-start sd-between sd-wrap sd-gap-2 sd-divider-b", children: [
          /* @__PURE__ */ jsxs8("div", { className: "sd-col sd-flex-1 sd-gap-1", style: { gap: "6px" }, children: [
            /* @__PURE__ */ jsxs8("div", { className: "sd-row sd-wrap sd-gap-2", children: [
              /* @__PURE__ */ jsx12("h3", { className: "sd-heading-sm sd-break", children: title }),
              badges
            ] }),
            subtitle ? /* @__PURE__ */ jsx12("span", { className: "sd-break sd-mono sd-text-tertiary", style: { fontSize: "0.7rem" }, children: subtitle }) : null
          ] }),
          /* @__PURE__ */ jsxs8(ActionButton, { intent: "quiet", size: "sm", onClick: onClose, children: [
            /* @__PURE__ */ jsx12(UiIcon, { name: "close", size: 12 }),
            /* @__PURE__ */ jsx12("span", { children: "Close" })
          ] })
        ] }),
        /* @__PURE__ */ jsx12("div", { className: "sd-col sd-gap-3", children })
      ]
    }
  );
}

// src/components/MetricCard.tsx
import { jsx as jsx13, jsxs as jsxs9 } from "react/jsx-runtime";
function MetricCard({ label, value, subtext, badge, mono = false }) {
  return /* @__PURE__ */ jsxs9("div", { className: "sd-tile sd-pad-inset sd-col sd-gap-1", children: [
    /* @__PURE__ */ jsxs9("div", { className: "sd-row sd-between sd-gap-2", children: [
      /* @__PURE__ */ jsx13("span", { className: "sd-eyebrow", children: label }),
      badge
    ] }),
    /* @__PURE__ */ jsx13(
      "span",
      {
        className: `sd-break sd-num ${mono ? "sd-mono" : "sd-heading-sm"}`,
        style: {
          color: "var(--sd-text-primary)",
          fontWeight: 600
        },
        children: value
      }
    ),
    subtext ? /* @__PURE__ */ jsx13("span", { className: "sd-break sd-body-sm", style: { fontSize: "0.75rem" }, children: subtext }) : null
  ] });
}

// src/components/CollectorDetail.tsx
import { Fragment, jsx as jsx14, jsxs as jsxs10 } from "react/jsx-runtime";
function CollectorDetail({
  item,
  associatedObservations,
  onClose,
  onOpenDomain,
  onOpenObservation
}) {
  const { collector, capability, freshness } = item;
  const domain = collectorToDomain(collector);
  const fresh = deriveFreshnessPresentation(freshness);
  const sanitizedError = sanitizeErrorMessage(freshness?.last_error);
  return /* @__PURE__ */ jsxs10(
    DetailDrawer,
    {
      title: formatCollectorLabel(collector),
      subtitle: `Capability ID: ${collector}`,
      badges: /* @__PURE__ */ jsxs10(Fragment, { children: [
        /* @__PURE__ */ jsx14(Badge2, { variant: "default", className: "sd-pill sd-pill--badge", children: domain ? `${DOMAIN_META[domain].glyph} ${DOMAIN_META[domain].label}` : "Host Probe" }),
        /* @__PURE__ */ jsx14(AvailabilityBadge, { availability: capability.status, reason: capability.reason }),
        /* @__PURE__ */ jsxs10("span", { title: fresh.detail, className: "sd-pill", children: [
          /* @__PURE__ */ jsx14(StatusDot5, { tone: fresh.tone }),
          /* @__PURE__ */ jsx14("span", { children: fresh.label })
        ] })
      ] }),
      onClose,
      children: [
        /* @__PURE__ */ jsx14(FreshnessScale, { freshness }),
        /* @__PURE__ */ jsxs10("div", { className: "sd-grid-2", children: [
          /* @__PURE__ */ jsx14(MetricCard, { label: "Capability Status", value: capability.status, mono: true }),
          /* @__PURE__ */ jsx14(
            MetricCard,
            {
              label: "Freshness State",
              value: fresh.label,
              subtext: fresh.uiDerived ? "Derived from cadence (UI)" : "Backend status"
            }
          ),
          /* @__PURE__ */ jsx14(
            MetricCard,
            {
              label: "Collection Cadence",
              value: formatIntervalSeconds(freshness?.interval_seconds)
            }
          ),
          /* @__PURE__ */ jsx14(
            MetricCard,
            {
              label: "Last Duration",
              value: formatDurationMs(freshness?.last_duration_ms)
            }
          )
        ] }),
        /* @__PURE__ */ jsxs10("div", { className: "sd-tile sd-pad-tile sd-grid-2", children: [
          /* @__PURE__ */ jsxs10("div", { className: "sd-col sd-gap-1", children: [
            /* @__PURE__ */ jsx14("span", { className: "sd-eyebrow", children: "Freshness & Timestamps" }),
            /* @__PURE__ */ jsxs10("span", { className: "sd-mono sd-text-secondary", children: [
              "Last success: ",
              formatTimestampShort(freshness?.last_success_at)
            ] }),
            /* @__PURE__ */ jsxs10("span", { className: "sd-mono sd-text-secondary", children: [
              "Last attempt: ",
              formatTimestampShort(freshness?.collected_at ?? capability.last_checked_at)
            ] }),
            /* @__PURE__ */ jsxs10("span", { className: "sd-mono sd-text-secondary", children: [
              "Age: ",
              formatAgeSeconds(freshness?.age_seconds),
              " \xB7 Stale after:",
              " ",
              formatIntervalSeconds(freshness?.stale_after_seconds)
            ] })
          ] }),
          /* @__PURE__ */ jsxs10("div", { className: "sd-col sd-gap-1", children: [
            /* @__PURE__ */ jsx14("span", { className: "sd-eyebrow", children: "Reliability & Boundaries" }),
            /* @__PURE__ */ jsxs10("span", { className: "sd-mono sd-text-secondary", children: [
              "Consecutive failures: ",
              freshness ? freshness.consecutive_failures : "Unavailable"
            ] }),
            /* @__PURE__ */ jsxs10("span", { className: "sd-mono sd-text-secondary", children: [
              "Capability checked: ",
              formatTimestampShort(capability.last_checked_at)
            ] }),
            capability.reason ? /* @__PURE__ */ jsxs10("span", { className: "sd-body-sm", children: [
              "Note: ",
              capability.reason
            ] }) : null,
            domain ? /* @__PURE__ */ jsx14("div", { style: { paddingTop: "4px" }, children: /* @__PURE__ */ jsxs10(ActionButton, { intent: "secondary", size: "sm", onClick: () => onOpenDomain(domain), children: [
              "Open ",
              DOMAIN_META[domain].label,
              " Domain"
            ] }) }) : null
          ] })
        ] }),
        sanitizedError ? /* @__PURE__ */ jsxs10("div", { className: "sd-tile sd-pad-tile sd-col sd-gap-1", children: [
          /* @__PURE__ */ jsx14("span", { className: "sd-text-primary", style: { fontSize: "0.75rem", fontWeight: 600 }, children: "Last Reported Error" }),
          /* @__PURE__ */ jsx14("span", { className: "sd-mono sd-text-secondary", children: sanitizedError })
        ] }) : null,
        /* @__PURE__ */ jsxs10("div", { className: "sd-grid-2", children: [
          /* @__PURE__ */ jsxs10("div", { className: "sd-tile sd-pad-tile sd-col sd-gap-2", children: [
            /* @__PURE__ */ jsxs10("span", { className: "sd-text-primary", style: { fontSize: "0.75rem", fontWeight: 600 }, children: [
              "Available Features (",
              capability.available_features.length,
              ")"
            ] }),
            capability.available_features.length === 0 ? /* @__PURE__ */ jsx14("span", { className: "sd-body-sm sd-text-tertiary", children: "None reported." }) : /* @__PURE__ */ jsx14("div", { className: "sd-row sd-wrap sd-gap-1", style: { gap: "6px" }, children: capability.available_features.map((f) => /* @__PURE__ */ jsx14(Badge2, { variant: "default", className: "sd-pill sd-pill--badge", children: f }, f)) })
          ] }),
          /* @__PURE__ */ jsxs10("div", { className: "sd-tile sd-pad-tile sd-col sd-gap-2", children: [
            /* @__PURE__ */ jsxs10("span", { className: "sd-text-primary", style: { fontSize: "0.75rem", fontWeight: 600 }, children: [
              "Unavailable / Permission-Limited (",
              capability.unavailable_features.length,
              ")"
            ] }),
            capability.unavailable_features.length === 0 ? /* @__PURE__ */ jsx14("span", { className: "sd-body-sm sd-text-tertiary", children: "No feature limitations reported." }) : /* @__PURE__ */ jsx14("div", { className: "sd-row sd-wrap sd-gap-1", style: { gap: "6px" }, children: capability.unavailable_features.map((f) => /* @__PURE__ */ jsx14(Badge2, { variant: "default", className: "sd-pill sd-pill--badge", children: f }, f)) }),
            capability.missing_permissions.length > 0 ? /* @__PURE__ */ jsxs10("span", { className: "sd-mono sd-text-tertiary", children: [
              "Missing permissions: ",
              capability.missing_permissions.join(", ")
            ] }) : null
          ] })
        ] }),
        associatedObservations.length > 0 ? /* @__PURE__ */ jsxs10("div", { className: "sd-col sd-gap-2", children: [
          /* @__PURE__ */ jsxs10("span", { className: "sd-eyebrow", children: [
            "Associated Observations (",
            associatedObservations.length,
            ")"
          ] }),
          /* @__PURE__ */ jsx14("div", { className: "sd-col sd-gap-2", children: associatedObservations.slice(0, 8).map((obs) => /* @__PURE__ */ jsx14(
            "button",
            {
              type: "button",
              onClick: () => onOpenObservation(obs.observation_id, obs.domain),
              className: "sd-row-item",
              style: { padding: "10px 12px" },
              children: /* @__PURE__ */ jsxs10("div", { className: "sd-row sd-between sd-wrap sd-gap-2", children: [
                /* @__PURE__ */ jsx14("span", { className: "sd-text-primary", style: { fontSize: "0.75rem", fontWeight: 600 }, children: formatFeatureName(obs.feature) }),
                /* @__PURE__ */ jsx14("span", { className: "sd-text-secondary", style: { fontSize: "0.75rem" }, children: summarizeObservationValue(obs) })
              ] })
            },
            obs.observation_id
          )) })
        ] }) : null,
        /* @__PURE__ */ jsx14("p", { className: "sd-body-sm sd-text-tertiary", style: { margin: 0, fontSize: "0.75rem" }, children: "Read-only collector inspection: scheduling is controlled exclusively by sd-daemon. Direct collector execution, restarts, and reconfiguration are disabled." })
      ]
    }
  );
}

// src/components/FilterBar.tsx
import { jsx as jsx15, jsxs as jsxs11 } from "react/jsx-runtime";
function FilterBar({
  ariaLabel,
  selects,
  searchValue,
  searchPlaceholder = "Search...",
  onSearchChange,
  hasActiveFilters = false,
  onReset,
  trailing
}) {
  return /* @__PURE__ */ jsxs11(
    "div",
    {
      role: "search",
      "aria-label": ariaLabel,
      className: "sd-tile sd-pad-tile sd-row sd-wrap sd-gap-3",
      style: { alignItems: "flex-end" },
      children: [
        selects.map((sel) => /* @__PURE__ */ jsxs11("label", { htmlFor: sel.id, className: "sd-col sd-gap-1", children: [
          /* @__PURE__ */ jsx15("span", { className: "sd-eyebrow", style: { fontSize: "0.6875rem" }, children: sel.label }),
          /* @__PURE__ */ jsx15(
            "select",
            {
              id: sel.id,
              value: sel.value,
              onChange: (e) => sel.onChange(e.target.value),
              className: "sd-control",
              children: sel.options.map((opt) => /* @__PURE__ */ jsx15("option", { value: opt.value, children: opt.label }, opt.value))
            }
          )
        ] }, sel.id)),
        onSearchChange !== void 0 ? /* @__PURE__ */ jsxs11(
          "label",
          {
            htmlFor: `${ariaLabel}-search`,
            className: "sd-col sd-flex-1 sd-gap-1",
            style: { minWidth: "180px" },
            children: [
              /* @__PURE__ */ jsx15("span", { className: "sd-eyebrow", style: { fontSize: "0.6875rem" }, children: "Search" }),
              /* @__PURE__ */ jsx15(
                "input",
                {
                  id: `${ariaLabel}-search`,
                  type: "search",
                  value: searchValue ?? "",
                  placeholder: searchPlaceholder,
                  onChange: (e) => onSearchChange(e.target.value),
                  className: "sd-control sd-w-full"
                }
              )
            ]
          }
        ) : null,
        hasActiveFilters && onReset ? /* @__PURE__ */ jsx15(ActionButton, { intent: "quiet", onClick: onReset, children: "Reset Filters" }) : null,
        trailing
      ]
    }
  );
}

// src/components/StateBanner.tsx
import { StatusDot as StatusDot6 } from "@hermes/plugin-sdk";
import { jsx as jsx16, jsxs as jsxs12 } from "react/jsx-runtime";
var BANNER_META = {
  loading: {
    tone: "muted",
    role: "status",
    defaultTitle: "Loading System Details telemetry..."
  },
  error: {
    tone: "bad",
    role: "alert",
    defaultTitle: "Unable to load telemetry"
  },
  daemon_offline: {
    tone: "bad",
    role: "alert",
    defaultTitle: "System Details daemon is offline"
  },
  stale: {
    tone: "warn",
    role: "status",
    defaultTitle: "Telemetry may be stale"
  },
  permission_limited: {
    tone: "muted",
    role: "status",
    defaultTitle: "Visibility limited by unprivileged permissions"
  },
  empty: {
    tone: "good",
    role: "status",
    defaultTitle: "Nothing to report"
  }
};
function StateBanner({
  kind,
  title,
  message,
  actionLabel,
  onAction,
  className = ""
}) {
  const meta = BANNER_META[kind];
  const heading = title ?? meta.defaultTitle;
  return /* @__PURE__ */ jsxs12(
    "div",
    {
      role: meta.role,
      "data-sd-banner": kind,
      className: `sd-banner sd-banner--${kind} ${className}`.trim(),
      children: [
        /* @__PURE__ */ jsxs12("div", { className: "sd-col sd-flex-1 sd-gap-1", children: [
          /* @__PURE__ */ jsxs12(
            "div",
            {
              className: "sd-row sd-gap-2 sd-text-primary",
              style: { fontSize: "0.8125rem", fontWeight: 600 },
              children: [
                kind === "permission_limited" ? /* @__PURE__ */ jsx16(UiIcon, { name: "lock", size: 13, className: "sd-text-tertiary" }) : /* @__PURE__ */ jsx16(StatusDot6, { tone: meta.tone }),
                /* @__PURE__ */ jsx16("span", { className: "sd-break", children: heading })
              ]
            }
          ),
          message ? /* @__PURE__ */ jsx16("p", { className: "sd-break sd-body-sm", style: { margin: 0, fontSize: "0.75rem" }, children: message }) : null
        ] }),
        actionLabel && onAction ? /* @__PURE__ */ jsx16(
          ActionButton,
          {
            intent: kind === "error" || kind === "daemon_offline" ? "alert" : "primary",
            size: "sm",
            onClick: onAction,
            children: actionLabel
          }
        ) : null
      ]
    }
  );
}

// src/views/CollectorsView.tsx
import { jsx as jsx17, jsxs as jsxs13 } from "react/jsx-runtime";
function filterCollectors(collectors, statusFilter, freshnessFilter, searchText) {
  const q = searchText.trim().toLowerCase();
  return collectors.filter((item) => {
    if (statusFilter !== "all" && item.capability.status !== statusFilter) {
      return false;
    }
    if (freshnessFilter !== "all" && deriveFreshnessPresentation(item.freshness).state !== freshnessFilter) {
      return false;
    }
    if (q) {
      const label = formatCollectorLabel(item.collector).toLowerCase();
      const hit = item.collector.toLowerCase().includes(q) || label.includes(q) || (item.capability.reason?.toLowerCase().includes(q) ?? false) || item.capability.available_features.some((f) => f.toLowerCase().includes(q)) || item.capability.unavailable_features.some((f) => f.toLowerCase().includes(q));
      if (!hit) return false;
    }
    return true;
  });
}
function CollectorsView({
  ctx,
  capabilitiesFreshness,
  isLoading,
  error,
  selectedCollector,
  onSelectCollector,
  onRefresh,
  onOpenDomain,
  onOpenObservation
}) {
  const [statusFilter, setStatusFilter] = useState("all");
  const [freshnessFilter, setFreshnessFilter] = useState("all");
  const [searchText, setSearchText] = useState("");
  const journalQuery = useJournalProbeQuery(ctx, true);
  const collectors = capabilitiesFreshness?.collectors ?? [];
  const selectedItem = useMemo2(
    () => selectedCollector ? collectors.find((c) => c.collector === selectedCollector) ?? null : null,
    [collectors, selectedCollector]
  );
  const selectedDomain = selectedItem ? collectorToDomain(selectedItem.collector) : null;
  const assocObsQuery = useDomainObservationsQuery(
    ctx,
    selectedDomain ?? "hardware",
    25,
    selectedDomain !== null
  );
  const filteredCollectors = useMemo2(
    () => filterCollectors(collectors, statusFilter, freshnessFilter, searchText),
    [collectors, statusFilter, freshnessFilter, searchText]
  );
  const totalCount = collectors.length;
  const availableCount = collectors.filter((c) => c.capability.status === "available").length;
  const degradedCount = collectors.filter((c) => c.capability.status === "degraded").length;
  const unavailableCount = collectors.filter((c) => c.capability.status === "unavailable").length;
  const failingCount = collectors.filter((c) => (c.freshness?.consecutive_failures ?? 0) > 0).length;
  const staleCount = collectors.filter((c) => c.freshness?.stale === true).length;
  const availableButStaleCount = collectors.filter(
    (c) => c.capability.status === "available" && c.freshness?.stale === true
  ).length;
  const selects = [
    {
      id: "sd-col-status",
      label: "Capability Availability",
      value: statusFilter,
      options: [
        { value: "all", label: "All capabilities" },
        ...ALL_COLLECTOR_STATUSES.map((s) => ({
          value: s,
          label: s.charAt(0).toUpperCase() + s.slice(1)
        }))
      ],
      onChange: (v) => setStatusFilter(v === "all" ? "all" : v)
    },
    {
      id: "sd-col-freshness",
      label: "Freshness State",
      value: freshnessFilter,
      options: [
        { value: "all", label: "All freshness" },
        { value: "fresh", label: "Fresh" },
        { value: "aging", label: "Aging (UI)" },
        { value: "stale", label: "Stale" },
        { value: "unavailable", label: "Unavailable" },
        { value: "unknown", label: "Unknown" }
      ],
      onChange: (v) => setFreshnessFilter(v === "all" ? "all" : v)
    }
  ];
  const hasActiveFilters = statusFilter !== "all" || freshnessFilter !== "all" || searchText.trim().length > 0;
  const handleReset = () => {
    setStatusFilter("all");
    setFreshnessFilter("all");
    setSearchText("");
  };
  return /* @__PURE__ */ jsxs13("div", { className: "sd-col sd-gap-4", children: [
    /* @__PURE__ */ jsxs13(BentoCard, { compact: true, ariaLabel: "Collectors and freshness overview", children: [
      /* @__PURE__ */ jsxs13("div", { className: "sd-row sd-between sd-wrap sd-gap-2", children: [
        /* @__PURE__ */ jsxs13("div", { className: "sd-col sd-gap-1", children: [
          /* @__PURE__ */ jsx17("h2", { className: "sd-heading-sm", children: "Collectors & Freshness" }),
          /* @__PURE__ */ jsx17("p", { className: "sd-body-sm", style: { margin: 0 }, children: "Capability availability and observation freshness are tracked independently. A permission-limited feature is not a collector failure." })
        ] }),
        /* @__PURE__ */ jsx17(ActionButton, { intent: "secondary", size: "sm", onClick: onRefresh, children: "Refresh Inventory" })
      ] }),
      /* @__PURE__ */ jsxs13("div", { className: "sd-grid-3", children: [
        /* @__PURE__ */ jsx17(MetricCard, { label: "Known Collectors", value: String(totalCount) }),
        /* @__PURE__ */ jsx17(MetricCard, { label: "Available", value: String(availableCount) }),
        /* @__PURE__ */ jsx17(MetricCard, { label: "Degraded", value: String(degradedCount) }),
        /* @__PURE__ */ jsx17(MetricCard, { label: "Unavailable", value: String(unavailableCount) }),
        /* @__PURE__ */ jsx17(MetricCard, { label: "Consecutive Failures", value: String(failingCount) }),
        /* @__PURE__ */ jsx17(MetricCard, { label: "Stale", value: String(staleCount) })
      ] }),
      availableButStaleCount > 0 ? /* @__PURE__ */ jsx17(
        StateBanner,
        {
          kind: "stale",
          title: `${availableButStaleCount} available collector(s) have stale data`,
          message: "Capability remains available, but the last successful collection exceeded the freshness threshold."
        }
      ) : null
    ] }),
    journalQuery.data?.probe ? /* @__PURE__ */ jsxs13(
      "section",
      {
        "aria-label": "Journal probe security policy",
        className: "sd-tile sd-pad-inset sd-row sd-between sd-wrap sd-gap-2",
        style: { fontSize: "0.75rem" },
        children: [
          /* @__PURE__ */ jsxs13("div", { className: "sd-row sd-wrap sd-gap-2", children: [
            /* @__PURE__ */ jsx17("span", { className: "sd-text-primary", style: { fontWeight: 600 }, children: "Journal Scope Policy:" }),
            /* @__PURE__ */ jsxs13(Badge3, { variant: "default", className: "sd-pill sd-pill--badge sd-mono", children: [
              "SD_JOURNAL_SCOPE=",
              journalQuery.data.probe.journal_scope
            ] }),
            /* @__PURE__ */ jsxs13("span", { className: "sd-text-secondary", children: [
              "System journal:",
              " ",
              journalQuery.data.probe.system_journal_policy_disabled ? "Disabled by policy" : journalQuery.data.probe.system_journal_readable ? "Readable" : "Unavailable"
            ] })
          ] }),
          /* @__PURE__ */ jsxs13("span", { className: "sd-mono sd-text-tertiary", children: [
            "Payload cap:",
            " ",
            journalQuery.data.probe.data_threshold_bytes !== null ? `${journalQuery.data.probe.data_threshold_bytes} bytes` : "Unavailable",
            " ",
            "\xB7 Cached: ",
            journalQuery.data.probe.cached ? "yes" : "no"
          ] })
        ]
      }
    ) : null,
    /* @__PURE__ */ jsx17(
      FilterBar,
      {
        ariaLabel: "Filter collectors",
        selects,
        searchValue: searchText,
        searchPlaceholder: "Search collector name or feature...",
        onSearchChange: setSearchText,
        hasActiveFilters,
        onReset: handleReset
      }
    ),
    error ? /* @__PURE__ */ jsx17(
      StateBanner,
      {
        kind: error instanceof ApiClientError && error.kind === "daemon_offline" ? "daemon_offline" : "error",
        title: error instanceof ApiClientError && error.kind === "daemon_offline" ? "System Details daemon is unreachable" : "Failed loading collector inventory",
        message: error instanceof Error ? error.message : String(error),
        actionLabel: "Retry",
        onAction: onRefresh
      }
    ) : null,
    /* @__PURE__ */ jsxs13("div", { className: "sd-bento-grid-12", children: [
      /* @__PURE__ */ jsx17(
        "section",
        {
          "aria-label": "Collector capability and freshness list",
          className: `sd-col sd-gap-2 ${selectedItem ? "sd-span-7" : "sd-span-12"}`,
          children: isLoading && collectors.length === 0 ? /* @__PURE__ */ jsx17(
            StateBanner,
            {
              kind: "loading",
              title: "Loading collector inventory...",
              message: "Fetching capability and freshness telemetry from sd-daemon."
            }
          ) : filteredCollectors.length === 0 ? /* @__PURE__ */ jsx17(
            StateBanner,
            {
              kind: "empty",
              title: "No collectors match current filters",
              message: collectors.length === 0 ? "No collectors were reported by /daemon/capabilities/freshness." : "Clear or adjust capability and freshness filters to see other collectors."
            }
          ) : filteredCollectors.map((item) => /* @__PURE__ */ jsx17(
            CollectorCard,
            {
              item,
              selected: item.collector === selectedCollector,
              onSelect: (name) => onSelectCollector(name === selectedCollector ? null : name)
            },
            item.collector
          ))
        }
      ),
      selectedItem ? /* @__PURE__ */ jsx17("div", { className: "sd-span-5", children: /* @__PURE__ */ jsx17(
        CollectorDetail,
        {
          item: selectedItem,
          associatedObservations: selectedDomain ? assocObsQuery.data?.items ?? [] : [],
          onClose: () => onSelectCollector(null),
          onOpenDomain,
          onOpenObservation
        }
      ) }) : null
    ] })
  ] });
}

// src/views/DomainsView.tsx
import { StatusDot as StatusDot7 } from "@hermes/plugin-sdk";

// src/components/DomainHeader.tsx
import { Badge as Badge4 } from "@hermes/plugin-sdk";
import { Fragment as Fragment2, jsx as jsx18, jsxs as jsxs14 } from "react/jsx-runtime";
function DomainHeader({
  domain,
  assessment,
  collectorInfo,
  onBackToOverview
}) {
  const meta = DOMAIN_META[domain];
  const severity = assessment?.severity ?? "unknown";
  const sevVars = SEVERITY_CSS_VARS[severity];
  const collectorStatus = collectorInfo?.capability.status ?? "unknown";
  const isStale = assessment?.stale === true || collectorInfo?.freshness?.stale === true;
  return /* @__PURE__ */ jsxs14("div", { className: "sd-col sd-gap-3", children: [
    /* @__PURE__ */ jsxs14(
      BentoCard,
      {
        variant: "elevated",
        compact: true,
        ariaLabel: `${meta.label} header`,
        style: { borderTop: `2.5px solid ${sevVars.color}` },
        children: [
          /* @__PURE__ */ jsxs14("div", { className: "sd-row-start sd-between sd-wrap sd-gap-3", children: [
            /* @__PURE__ */ jsxs14("div", { className: "sd-row-start sd-gap-3", children: [
              /* @__PURE__ */ jsx18(
                "span",
                {
                  className: "sd-icon-badge",
                  style: {
                    background: sevVars.soft,
                    borderColor: sevVars.border,
                    color: sevVars.text
                  },
                  children: /* @__PURE__ */ jsx18(DomainIcon, { domain, size: 16 })
                }
              ),
              /* @__PURE__ */ jsxs14("div", { className: "sd-col sd-gap-1", children: [
                /* @__PURE__ */ jsxs14("div", { className: "sd-row sd-wrap sd-gap-2", children: [
                  /* @__PURE__ */ jsxs14("h2", { className: "sd-heading-sm", children: [
                    meta.label,
                    " Intelligence"
                  ] }),
                  /* @__PURE__ */ jsx18(SeverityBadge, { severity }),
                  /* @__PURE__ */ jsx18(
                    AvailabilityBadge,
                    {
                      availability: collectorStatus,
                      reason: collectorInfo?.capability.reason
                    }
                  ),
                  /* @__PURE__ */ jsx18("span", { className: "sd-pill", children: meta.cadenceLabel })
                ] }),
                /* @__PURE__ */ jsx18("p", { className: "sd-body-sm", style: { margin: 0 }, children: meta.subtitle })
              ] })
            ] }),
            /* @__PURE__ */ jsxs14("div", { className: "sd-row sd-wrap sd-gap-2", children: [
              /* @__PURE__ */ jsx18(
                FreshnessBadge,
                {
                  stale: isStale,
                  ageSeconds: collectorInfo?.freshness?.age_seconds ?? null,
                  timestamp: assessment?.evaluated_at ?? collectorInfo?.freshness?.last_success_at
                }
              ),
              /* @__PURE__ */ jsxs14(ActionButton, { intent: "quiet", size: "sm", onClick: onBackToOverview, children: [
                /* @__PURE__ */ jsx18(UiIcon, { name: "chevron-left", size: 12 }),
                /* @__PURE__ */ jsx18("span", { children: "Overview" })
              ] })
            ] })
          ] }),
          /* @__PURE__ */ jsx18("p", { className: "sd-body sd-text-primary", style: { margin: 0, fontSize: "0.8125rem" }, children: assessment?.summary ?? `Waiting for ${meta.label.toLowerCase()} domain health assessment.` }),
          /* @__PURE__ */ jsxs14("div", { className: "sd-row sd-wrap sd-gap-3 sd-text-tertiary", style: { fontSize: "0.75rem" }, children: [
            /* @__PURE__ */ jsxs14("span", { children: [
              "Confidence: ",
              assessment?.confidence ?? "unknown"
            ] }),
            /* @__PURE__ */ jsx18("span", { children: "\xB7" }),
            /* @__PURE__ */ jsxs14("span", { className: "sd-num", children: [
              "Observations: ",
              assessment?.observation_count ?? 0
            ] }),
            collectorInfo?.freshness?.last_duration_ms !== null && collectorInfo?.freshness?.last_duration_ms !== void 0 ? /* @__PURE__ */ jsxs14(Fragment2, { children: [
              /* @__PURE__ */ jsx18("span", { children: "\xB7" }),
              /* @__PURE__ */ jsxs14("span", { className: "sd-mono sd-num", children: [
                "Last collect: ",
                collectorInfo.freshness.last_duration_ms.toFixed(1),
                " ms"
              ] })
            ] }) : null
          ] })
        ]
      }
    ),
    assessment && assessment.data_quality_notes.length > 0 ? /* @__PURE__ */ jsxs14(
      "section",
      {
        "aria-label": "Data quality and permission notes",
        className: "sd-tile sd-pad-tile sd-col sd-gap-2",
        children: [
          /* @__PURE__ */ jsx18("span", { className: "sd-eyebrow", children: "Data Quality & Capability Notes" }),
          /* @__PURE__ */ jsx18("ul", { className: "sd-list", children: assessment.data_quality_notes.map((note) => /* @__PURE__ */ jsx18("li", { children: note }, note)) })
        ]
      }
    ) : null,
    assessment && assessment.findings.length > 0 ? /* @__PURE__ */ jsxs14("section", { "aria-label": "Evaluated health findings", className: "sd-col sd-gap-2", children: [
      /* @__PURE__ */ jsxs14("span", { className: "sd-eyebrow", children: [
        "Evaluated Findings (",
        assessment.findings.length,
        ")"
      ] }),
      /* @__PURE__ */ jsx18("div", { className: "sd-col sd-gap-2", children: assessment.findings.map((finding) => /* @__PURE__ */ jsxs14(
        BentoCard,
        {
          as: "div",
          compact: true,
          style: { borderLeft: `3px solid ${SEVERITY_CSS_VARS[finding.severity].color}` },
          children: [
            /* @__PURE__ */ jsxs14("div", { className: "sd-row sd-between sd-wrap sd-gap-2", children: [
              /* @__PURE__ */ jsxs14("div", { className: "sd-row sd-wrap sd-gap-2", children: [
                /* @__PURE__ */ jsx18(SeverityBadge, { severity: finding.severity }),
                /* @__PURE__ */ jsx18("span", { className: "sd-text-primary", style: { fontSize: "0.8125rem", fontWeight: 600 }, children: finding.title })
              ] }),
              /* @__PURE__ */ jsx18(Badge4, { variant: "default", className: "sd-pill sd-pill--badge", children: finding.is_incident_candidate ? "Incident candidate" : "Informational context" })
            ] }),
            /* @__PURE__ */ jsx18("p", { className: "sd-body-sm", style: { margin: 0 }, children: finding.explanation }),
            /* @__PURE__ */ jsxs14("span", { className: "sd-mono sd-text-tertiary", children: [
              finding.rule_id,
              " \xB7 ",
              finding.provenance
            ] })
          ]
        },
        `${finding.rule_id}-${finding.fingerprint}`
      )) })
    ] }) : null
  ] });
}

// src/components/ObservationCard.tsx
import { jsx as jsx19, jsxs as jsxs15 } from "react/jsx-runtime";
function ObservationCard({ observation }) {
  return /* @__PURE__ */ jsxs15("div", { className: "sd-tile sd-pad-inset sd-col sd-gap-2", style: { gap: "6px" }, children: [
    /* @__PURE__ */ jsxs15("div", { className: "sd-row sd-between sd-wrap sd-gap-2", children: [
      /* @__PURE__ */ jsx19("span", { className: "sd-text-primary", style: { fontSize: "0.75rem", fontWeight: 600 }, children: formatFeatureName(observation.feature) }),
      /* @__PURE__ */ jsxs15("div", { className: "sd-row sd-wrap sd-gap-2", children: [
        /* @__PURE__ */ jsx19(
          AvailabilityBadge,
          {
            availability: observation.availability,
            reason: observation.availability_reason
          }
        ),
        /* @__PURE__ */ jsx19(
          FreshnessBadge,
          {
            stale: observation.freshness.stale,
            ageSeconds: observation.freshness.age_seconds,
            timestamp: observation.collected_at
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsx19("div", { className: "sd-break sd-body-sm", style: { fontSize: "0.75rem" }, children: summarizeObservationValue(observation) }),
    observation.availability_reason ? /* @__PURE__ */ jsx19("div", { className: "sd-break sd-text-tertiary", style: { fontSize: "0.75rem" }, children: observation.availability_reason }) : null,
    /* @__PURE__ */ jsxs15("div", { className: "sd-row sd-wrap sd-gap-2 sd-mono sd-text-tertiary", style: { fontSize: "0.7rem" }, children: [
      /* @__PURE__ */ jsx19("span", { children: observation.provenance }),
      /* @__PURE__ */ jsx19("span", { children: "\xB7" }),
      /* @__PURE__ */ jsxs15("span", { children: [
        "confidence=",
        observation.confidence
      ] }),
      /* @__PURE__ */ jsx19("span", { children: "\xB7" }),
      /* @__PURE__ */ jsxs15("span", { children: [
        "collector=",
        observation.source_collector
      ] })
    ] })
  ] });
}

// src/components/ProgressBar.tsx
import { jsx as jsx20, jsxs as jsxs16 } from "react/jsx-runtime";
function clampPercent(value) {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, value));
}
var TONE_FILL = {
  accent: "var(--sd-accent-solid)",
  healthy: "var(--sd-healthy-fg)",
  attention: "var(--sd-attention-fg)",
  warning: "var(--sd-warning-fg)",
  critical: "var(--sd-critical-fg)"
};
function ProgressBar({
  value,
  label,
  valueText,
  thresholdStart,
  thresholdEnd,
  tone = "accent",
  className = ""
}) {
  const pct = clampPercent(value);
  const hasRange = typeof thresholdStart === "number" && typeof thresholdEnd === "number" && thresholdEnd >= thresholdStart;
  const rangeStart = hasRange ? clampPercent(thresholdStart) : 0;
  const rangeWidth = hasRange ? clampPercent(thresholdEnd) - rangeStart : 0;
  return /* @__PURE__ */ jsxs16("div", { className: `sd-col sd-gap-1 ${className}`.trim(), style: { gap: "6px" }, children: [
    /* @__PURE__ */ jsxs16("div", { className: "sd-row sd-between sd-gap-2", style: { fontSize: "0.75rem" }, children: [
      /* @__PURE__ */ jsx20("span", { className: "sd-text-secondary", style: { fontWeight: 500 }, children: label }),
      /* @__PURE__ */ jsx20("span", { className: "sd-mono sd-num sd-text-primary", children: valueText ?? `${pct.toFixed(1)}%` })
    ] }),
    /* @__PURE__ */ jsxs16(
      "div",
      {
        role: "progressbar",
        "aria-label": label,
        "aria-valuemin": 0,
        "aria-valuemax": 100,
        "aria-valuenow": Math.round(pct),
        className: "sd-progress-track",
        children: [
          hasRange ? /* @__PURE__ */ jsx20(
            "div",
            {
              "aria-hidden": "true",
              style: {
                position: "absolute",
                top: 0,
                bottom: 0,
                left: `${rangeStart}%`,
                width: `${rangeWidth}%`,
                background: "var(--sd-healthy-bg)",
                borderLeft: "1.5px solid var(--sd-healthy-fg)",
                borderRight: "1.5px solid var(--sd-healthy-fg)"
              }
            }
          ) : null,
          /* @__PURE__ */ jsx20(
            "div",
            {
              className: "sd-progress-fill",
              style: { width: `${pct}%`, background: TONE_FILL[tone] }
            }
          )
        ]
      }
    )
  ] });
}

// src/views/domains/HardwareView.tsx
import { Fragment as Fragment3, jsx as jsx21, jsxs as jsxs17 } from "react/jsx-runtime";
function HardwareView({ observations, hostMetrics }) {
  const cpuObs = findObservation(observations, "cpu_scaling");
  const pkgTempObs = findObservation(observations, "cpu_package_temp");
  const maxSensorObs = findObservation(observations, "thermal_sensors_max");
  const fanObs = findObservation(observations, "fan_telemetry");
  const gpuObs = findObservation(observations, "discrete_gpu");
  const cpu = asObj(cpuObs?.value);
  const maxSensor = asObj(maxSensorObs?.value);
  const fans = asArr(fanObs?.value).map(asObj).filter((f) => f !== null);
  const gpu = asObj(gpuObs?.value);
  const curMhz = asNum(cpu?.current_freq_mhz);
  const minMhz = asNum(cpu?.min_freq_mhz);
  const maxMhz = asNum(cpu?.max_freq_mhz);
  const freqPct = curMhz !== null && maxMhz !== null && maxMhz > 0 ? Math.min(100, curMhz / maxMhz * 100) : null;
  if (observations.length === 0 && !hostMetrics) {
    return /* @__PURE__ */ jsx21(
      StateBanner,
      {
        kind: "empty",
        title: "No hardware observations available",
        message: "Hardware telemetry has not been reported by sd-daemon yet."
      }
    );
  }
  return /* @__PURE__ */ jsxs17("div", { className: "sd-col sd-gap-4", children: [
    /* @__PURE__ */ jsxs17("section", { "aria-label": "Processor and frequency scaling", className: "sd-col sd-gap-2", children: [
      /* @__PURE__ */ jsx21("h3", { className: "sd-eyebrow", style: { margin: 0 }, children: "Processor & Scaling" }),
      cpu ? /* @__PURE__ */ jsxs17(BentoCard, { as: "div", compact: true, children: [
        /* @__PURE__ */ jsxs17("div", { className: "sd-row sd-between sd-wrap sd-gap-2", children: [
          /* @__PURE__ */ jsxs17("div", { className: "sd-col sd-gap-1", children: [
            /* @__PURE__ */ jsx21("span", { className: "sd-heading-sm", children: asStr(cpu.model_name) ?? "Processor identity unavailable" }),
            /* @__PURE__ */ jsxs17("span", { className: "sd-body-sm", children: [
              asStr(cpu.vendor_id) ?? "Unknown vendor",
              " \xB7",
              " ",
              asStr(cpu.architecture) ?? "Unknown arch",
              " \xB7 ",
              asNum(cpu.physical_cores) ?? "?",
              " ",
              "cores / ",
              asNum(cpu.logical_cpus) ?? "?",
              " threads"
            ] })
          ] }),
          cpuObs ? /* @__PURE__ */ jsx21(AvailabilityBadge, { availability: cpuObs.availability }) : null
        ] }),
        /* @__PURE__ */ jsxs17("div", { className: "sd-grid-3", children: [
          /* @__PURE__ */ jsx21(MetricCard, { label: "Scaling Driver", value: asStr(cpu.scaling_driver) ?? "Unavailable", mono: true }),
          /* @__PURE__ */ jsx21(MetricCard, { label: "Governor", value: asStr(cpu.scaling_governor) ?? "Unavailable", mono: true }),
          /* @__PURE__ */ jsx21(
            MetricCard,
            {
              label: "Energy Preference",
              value: asStr(cpu.energy_performance_preference) ?? "Unavailable",
              mono: true
            }
          )
        ] }),
        freqPct !== null ? /* @__PURE__ */ jsx21(
          ProgressBar,
          {
            label: "Current Frequency",
            value: freqPct,
            valueText: `${formatMhz(curMhz)} (range ${formatMhz(minMhz)} \u2013 ${formatMhz(maxMhz)})`
          }
        ) : null
      ] }) : /* @__PURE__ */ jsx21(
        StateBanner,
        {
          kind: "empty",
          title: "Processor scaling data unavailable",
          message: cpuObs?.availability_reason ?? "CPU topology or cpufreq telemetry not exposed."
        }
      )
    ] }),
    /* @__PURE__ */ jsxs17("section", { "aria-label": "Thermal sensors and cooling", className: "sd-col sd-gap-2", children: [
      /* @__PURE__ */ jsx21("h3", { className: "sd-eyebrow", style: { margin: 0 }, children: "Thermals & Cooling" }),
      /* @__PURE__ */ jsxs17("div", { className: "sd-grid-3", children: [
        /* @__PURE__ */ jsx21(
          MetricCard,
          {
            label: "CPU Package Temp",
            value: pkgTempObs?.availability === "available" ? formatTempC(pkgTempObs.value) : "Unavailable",
            subtext: pkgTempObs?.availability_reason ?? (pkgTempObs ? `Source: ${pkgTempObs.provenance}` : null),
            badge: pkgTempObs ? /* @__PURE__ */ jsx21(AvailabilityBadge, { availability: pkgTempObs.availability }) : null
          }
        ),
        /* @__PURE__ */ jsx21(
          MetricCard,
          {
            label: "Peak Hardware Sensor",
            value: maxSensor ? formatTempC(maxSensor.temp_c) : "Unavailable",
            subtext: maxSensor ? `${asStr(maxSensor.label) ?? asStr(maxSensor.driver) ?? "Sensor"} \xB7 ${asNum(maxSensor.sensor_count) ?? "?"} active, ${asNum(maxSensor.filtered_count) ?? 0} invalid/inactive filtered` : "No hwmon peak sensor reported"
          }
        ),
        /* @__PURE__ */ jsx21(
          MetricCard,
          {
            label: "Cooling Fan",
            value: fans.length > 0 && asNum(fans[0]?.rpm) !== null ? `${asNum(fans[0]?.rpm)} RPM` : fanObs?.availability === "not_detected" ? "Not detected" : "Unavailable",
            subtext: fans.length > 0 ? `${asStr(fans[0]?.driver) ?? "fan"} \xB7 level=${asStr(fans[0]?.level) ?? "unknown"}${asNum(fans[0]?.rpm) === 0 && asStr(fans[0]?.level) === "auto" ? " (0 RPM idle under auto control is normal)" : ""}` : fanObs?.availability_reason,
            badge: fanObs ? /* @__PURE__ */ jsx21(AvailabilityBadge, { availability: fanObs.availability }) : null
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsxs17("div", { className: "sd-grid-2", children: [
      /* @__PURE__ */ jsxs17(BentoCard, { compact: true, ariaLabel: "System memory", children: [
        /* @__PURE__ */ jsx21("span", { className: "sd-eyebrow", children: "System Memory" }),
        hostMetrics && hostMetrics.mem_used_percent !== null ? /* @__PURE__ */ jsxs17(Fragment3, { children: [
          /* @__PURE__ */ jsx21(
            ProgressBar,
            {
              label: "Memory Utilization",
              value: hostMetrics.mem_used_percent,
              valueText: `${hostMetrics.mem_used_percent.toFixed(1)}%`
            }
          ),
          /* @__PURE__ */ jsxs17("div", { className: "sd-row sd-between sd-wrap sd-gap-2 sd-body-sm", children: [
            /* @__PURE__ */ jsxs17("span", { children: [
              "Total: ",
              formatBytes(hostMetrics.mem_total_bytes)
            ] }),
            /* @__PURE__ */ jsxs17("span", { children: [
              "Available: ",
              formatBytes(hostMetrics.mem_available_bytes)
            ] })
          ] })
        ] }) : /* @__PURE__ */ jsx21("span", { className: "sd-body-sm sd-text-tertiary", children: "Memory telemetry unavailable." })
      ] }),
      /* @__PURE__ */ jsxs17(BentoCard, { compact: true, ariaLabel: "Graphics devices", children: [
        /* @__PURE__ */ jsxs17("div", { className: "sd-row sd-between sd-gap-2", children: [
          /* @__PURE__ */ jsx21("span", { className: "sd-eyebrow", children: "Graphics & Discrete GPU" }),
          gpuObs ? /* @__PURE__ */ jsx21(
            AvailabilityBadge,
            {
              availability: gpuObs.availability,
              reason: gpuObs.availability_reason
            }
          ) : null
        ] }),
        gpu ? /* @__PURE__ */ jsxs17(Fragment3, { children: [
          /* @__PURE__ */ jsx21("div", { className: "sd-text-primary", style: { fontSize: "0.8125rem", fontWeight: 500 }, children: asBoolVal(gpu.detected) === true ? "Discrete GPU detected" : "Integrated graphics only (no discrete GPU present \u2014 normal)" }),
          /* @__PURE__ */ jsxs17("div", { className: "sd-mono sd-text-secondary", children: [
            "DRM devices: ",
            asStrList(gpu.drm_cards).join(", ") || "None",
            " \xB7 Drivers:",
            " ",
            asStrList(gpu.drivers).join(", ") || "None"
          ] })
        ] }) : /* @__PURE__ */ jsx21("span", { className: "sd-body-sm sd-text-tertiary", children: "Graphics telemetry unavailable." })
      ] })
    ] })
  ] });
}

// src/views/domains/NetworkView.tsx
import { Badge as Badge5 } from "@hermes/plugin-sdk";
import { jsx as jsx22, jsxs as jsxs18 } from "react/jsx-runtime";
function classificationLabel(cls) {
  switch (cls) {
    case "known_expected_application":
      return "Known Expected Application (Info)";
    case "loopback_only":
      return "Loopback Only";
    case "permission_limited_listener":
      return "Permission-Limited Attribution";
    case "unidentified_listener":
      return "Unidentified Listener";
    default:
      return "Unknown";
  }
}
function listenerSortRank(cls) {
  if (cls === "known_expected_application") return 0;
  if (cls === "unidentified_listener") return 1;
  if (cls === "permission_limited_listener") return 2;
  return 3;
}
function NetworkView({ observations }) {
  const nmObs = findObservation(observations, "network_connectivity");
  const dnsObs = findObservation(observations, "dns_status");
  const fwObs = findObservation(observations, "firewall_status");
  const listenerObs = filterObservationsByPrefix(observations, "listener:");
  const nm = asObj(nmObs?.value);
  const dns = asObj(dnsObs?.value);
  const fw = asObj(fwObs?.value);
  if (observations.length === 0) {
    return /* @__PURE__ */ jsx22(
      StateBanner,
      {
        kind: "empty",
        title: "No network observations available",
        message: "NetworkManager, DNS, FirewallD, and socket telemetry has not been reported yet."
      }
    );
  }
  const sortedListeners = [...listenerObs].sort((a, b) => {
    const ao = asObj(a.value);
    const bo = asObj(b.value);
    const rDiff = listenerSortRank(asStr(ao?.classification)) - listenerSortRank(asStr(bo?.classification));
    if (rDiff !== 0) return rDiff;
    return (asNum(ao?.port) ?? 0) - (asNum(bo?.port) ?? 0);
  });
  return /* @__PURE__ */ jsxs18("div", { className: "sd-col sd-gap-4", children: [
    /* @__PURE__ */ jsxs18("section", { "aria-label": "Connectivity, DNS, and Firewall posture", className: "sd-col sd-gap-2", children: [
      /* @__PURE__ */ jsx22("h3", { className: "sd-eyebrow", style: { margin: 0 }, children: "Connectivity, DNS & Firewall" }),
      /* @__PURE__ */ jsxs18("div", { className: "sd-grid-3", children: [
        /* @__PURE__ */ jsx22(
          MetricCard,
          {
            label: "NetworkManager",
            value: asStr(nm?.state) ?? "Unavailable",
            subtext: nm ? `Connectivity: ${asStr(nm.connectivity) ?? "unknown"} \xB7 Active connections: ${asNum(nm.active_connection_count) ?? "?"}${asBoolVal(nm.tailscale_present) ? " \xB7 Tailscale active" : ""}` : nmObs?.availability_reason,
            badge: nmObs ? /* @__PURE__ */ jsx22(AvailabilityBadge, { availability: nmObs.availability }) : null
          }
        ),
        /* @__PURE__ */ jsx22(
          MetricCard,
          {
            label: "DNS (systemd-resolved)",
            value: asBoolVal(dns?.service_available) === true ? `${asNum(dns?.server_count) ?? "?"} resolver(s)` : "Unavailable",
            subtext: dns ? `Search: ${asStrList(dns.search_domains).join(", ") || "none"} \xB7 Stub: ${asStr(dns.stub_listener) ?? "?"} \xB7 DNSSEC: ${asStr(dns.dnssec) ?? "?"}` : dnsObs?.availability_reason,
            badge: dnsObs ? /* @__PURE__ */ jsx22(AvailabilityBadge, { availability: dnsObs.availability }) : null
          }
        ),
        /* @__PURE__ */ jsx22(
          MetricCard,
          {
            label: "FirewallD",
            value: fwObs?.availability === "permission_limited" ? "Permission-Limited" : asBoolVal(fw?.running) === true ? `Active (${asStr(fw?.default_zone) ?? "default"})` : asBoolVal(fw?.running) === false ? "Inactive" : "Unavailable",
            subtext: fw ? `Active zones: ${asStrList(fw.active_zones).join(", ") || "none"}` : fwObs?.availability_reason,
            badge: fwObs ? /* @__PURE__ */ jsx22(AvailabilityBadge, { availability: fwObs.availability }) : null
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsxs18("section", { "aria-label": "Listening sockets and exposure context", className: "sd-col sd-gap-2", children: [
      /* @__PURE__ */ jsxs18("div", { className: "sd-row sd-between sd-wrap sd-gap-2", children: [
        /* @__PURE__ */ jsxs18("h3", { className: "sd-eyebrow", style: { margin: 0 }, children: [
          "Non-Loopback Listening Sockets (",
          sortedListeners.length,
          ")"
        ] }),
        /* @__PURE__ */ jsx22("span", { className: "sd-body-sm sd-text-tertiary", style: { fontSize: "0.75rem" }, children: "External reachability is never verified by active scanning" })
      ] }),
      sortedListeners.length === 0 ? /* @__PURE__ */ jsx22(
        StateBanner,
        {
          kind: "empty",
          title: "No non-loopback listeners reported",
          message: "No non-loopback TCP/UDP listening sockets were found in current observations."
        }
      ) : /* @__PURE__ */ jsx22("div", { className: "sd-col sd-gap-2", children: sortedListeners.map((obs) => {
        const s = asObj(obs.value);
        if (!s) return null;
        const proto = asStr(s.protocol) ?? "?";
        const bind = asStr(s.bind_address) ?? "?";
        const port = asNum(s.port);
        const cls = asStr(s.classification);
        const appLabel = asStr(s.application_label);
        const unit = asStr(s.unit_name);
        const proc = asStr(s.process_name);
        const uid = asNum(s.owner_uid);
        const attrAvail = asStr(s.attribution_availability);
        const fwPermits = asBoolVal(s.firewall_permits_port);
        const fwZones = asStrList(s.firewall_permitted_zones);
        const ifaces = asStrList(s.potential_interfaces);
        const notes = asStrList(s.notes);
        return /* @__PURE__ */ jsxs18(BentoCard, { as: "div", compact: true, children: [
          /* @__PURE__ */ jsxs18("div", { className: "sd-row sd-between sd-wrap sd-gap-2", children: [
            /* @__PURE__ */ jsxs18("div", { className: "sd-row sd-wrap sd-gap-2", children: [
              /* @__PURE__ */ jsxs18("span", { className: "sd-mono sd-text-primary", style: { fontWeight: 600 }, children: [
                proto,
                " ",
                bind,
                ":",
                port ?? "?"
              ] }),
              /* @__PURE__ */ jsx22(Badge5, { variant: "default", className: "sd-pill sd-pill--badge", children: classificationLabel(cls) }),
              appLabel ? /* @__PURE__ */ jsx22(Badge5, { variant: "default", className: "sd-pill sd-pill--badge", children: appLabel }) : null
            ] }),
            /* @__PURE__ */ jsx22("span", { className: "sd-body-sm sd-text-tertiary", style: { fontSize: "0.75rem" }, children: "External reachability: Not verified" })
          ] }),
          /* @__PURE__ */ jsxs18("div", { className: "sd-grid-3 sd-body-sm", style: { fontSize: "0.75rem" }, children: [
            /* @__PURE__ */ jsxs18("span", { children: [
              "Process:",
              " ",
              attrAvail === "available" ? `${proc ?? "unknown"}${unit ? ` (${unit})` : ""}` : attrAvail === "permission_limited" ? `Permission-limited (UID ${uid ?? "?"})` : "Unattributed"
            ] }),
            /* @__PURE__ */ jsxs18("span", { children: [
              "Local Firewall:",
              " ",
              fwPermits === true ? `Permitted (${fwZones.join(", ") || "zone"})` : fwPermits === false ? "Not permitted by active zones" : "Unknown"
            ] }),
            /* @__PURE__ */ jsxs18("span", { children: [
              "Potential Interfaces: ",
              ifaces.length > 0 ? ifaces.join(", ") : "None matched"
            ] })
          ] }),
          notes.length > 0 ? /* @__PURE__ */ jsx22("p", { className: "sd-body-sm sd-text-tertiary", style: { margin: 0, fontSize: "0.75rem" }, children: notes.join(" ") }) : null
        ] }, obs.observation_id);
      }) })
    ] })
  ] });
}

// src/views/domains/PowerView.tsx
import { Badge as Badge6 } from "@hermes/plugin-sdk";
import { Fragment as Fragment4, jsx as jsx23, jsxs as jsxs19 } from "react/jsx-runtime";
function formatChargeStateLabel(chargeState, thresholdPause) {
  if (thresholdPause || chargeState === "threshold_controlled") {
    return "Threshold-Controlled Pause";
  }
  switch (chargeState) {
    case "charging":
      return "Charging";
    case "discharging":
      return "Discharging";
    case "full":
      return "Full";
    case "not_charging":
      return "Not Charging";
    default:
      return "Unknown";
  }
}
function PowerView({ observations }) {
  const acObs = findObservation(observations, "ac_power");
  const chargeObs = findObservation(observations, "battery_charge");
  const healthObs = findObservation(observations, "battery_health");
  const profileObs = findObservation(observations, "power_profile");
  const charge = asObj(chargeObs?.value);
  const health = asObj(healthObs?.value);
  const profile = asObj(profileObs?.value);
  if (observations.length === 0) {
    return /* @__PURE__ */ jsx23(
      StateBanner,
      {
        kind: "empty",
        title: "No power observations available",
        message: "Power and battery telemetry has not been reported by sd-daemon yet."
      }
    );
  }
  const onAc = asBoolVal(acObs?.value) ?? asBoolVal(charge?.on_ac_power);
  const pct = asNum(charge?.percentage);
  const startThreshold = asNum(charge?.charge_start_threshold);
  const endThreshold = asNum(charge?.charge_end_threshold);
  const thresholdPause = asBoolVal(charge?.threshold_controlled_pause) === true;
  const chargeState = asStr(charge?.charge_state);
  const rawStatus = asStr(charge?.raw_status);
  const healthPct = asNum(health?.health_percent);
  const cycles = asNum(health?.cycle_count);
  const fullWh = asNum(health?.energy_full_wh);
  const designWh = asNum(health?.energy_full_design_wh);
  const activeProfile = asStr(profile?.active_profile);
  const availableProfiles = asStrList(profile?.available_profiles);
  const profileDriver = asStr(profile?.driver);
  return /* @__PURE__ */ jsxs19("div", { className: "sd-col sd-gap-4", children: [
    /* @__PURE__ */ jsxs19("section", { "aria-label": "Battery charge and thresholds", className: "sd-col sd-gap-2", children: [
      /* @__PURE__ */ jsxs19("div", { className: "sd-row sd-between sd-gap-2", children: [
        /* @__PURE__ */ jsx23("h3", { className: "sd-eyebrow", style: { margin: 0 }, children: "Charge Level & Thresholds" }),
        chargeObs ? /* @__PURE__ */ jsx23(
          AvailabilityBadge,
          {
            availability: chargeObs.availability,
            reason: chargeObs.availability_reason
          }
        ) : null
      ] }),
      chargeObs?.availability === "not_detected" ? /* @__PURE__ */ jsx23(
        StateBanner,
        {
          kind: "empty",
          title: "No battery detected",
          message: "No battery was reported via sysfs or UPower on this host."
        }
      ) : charge ? /* @__PURE__ */ jsxs19(BentoCard, { as: "div", compact: true, children: [
        /* @__PURE__ */ jsxs19("div", { className: "sd-row sd-between sd-wrap sd-gap-2", children: [
          /* @__PURE__ */ jsxs19("div", { className: "sd-row sd-wrap sd-gap-2", children: [
            /* @__PURE__ */ jsx23("span", { className: "sd-heading-sm sd-num", children: formatPercent(pct, 0) }),
            /* @__PURE__ */ jsx23(Badge6, { variant: "default", className: "sd-pill sd-pill--badge", children: formatChargeStateLabel(chargeState, thresholdPause) }),
            /* @__PURE__ */ jsx23(Badge6, { variant: "default", className: "sd-pill sd-pill--badge", children: onAc === true ? "AC Connected" : onAc === false ? "On Battery" : "AC Unknown" })
          ] }),
          startThreshold !== null && endThreshold !== null ? /* @__PURE__ */ jsxs19("span", { className: "sd-mono sd-num sd-text-secondary", children: [
            "Thresholds: ",
            startThreshold,
            "% \u2013 ",
            endThreshold,
            "%"
          ] }) : null
        ] }),
        pct !== null ? /* @__PURE__ */ jsx23(
          ProgressBar,
          {
            label: "Current Charge",
            value: pct,
            valueText: formatPercent(pct, 0),
            thresholdStart: startThreshold,
            thresholdEnd: endThreshold
          }
        ) : null,
        thresholdPause ? /* @__PURE__ */ jsxs19("p", { className: "sd-body-sm", style: { margin: 0 }, children: [
          "Charging is intentionally paused within the configured ",
          startThreshold ?? "?",
          "%\u2013",
          endThreshold ?? "?",
          "% hardware charge thresholds while on AC power (raw status:",
          " ",
          rawStatus ?? "Not charging",
          "). This is expected protective behavior, not a fault."
        ] }) : rawStatus ? /* @__PURE__ */ jsxs19("p", { className: "sd-body-sm sd-text-tertiary", style: { margin: 0 }, children: [
          "Hardware status: ",
          rawStatus
        ] }) : null
      ] }) : /* @__PURE__ */ jsx23(
        StateBanner,
        {
          kind: "empty",
          title: "Battery charge telemetry unavailable",
          message: chargeObs?.availability_reason ?? "Unable to read current battery charge."
        }
      )
    ] }),
    /* @__PURE__ */ jsxs19("section", { "aria-label": "Battery health and long-term wear", className: "sd-col sd-gap-2", children: [
      /* @__PURE__ */ jsx23("h3", { className: "sd-eyebrow", style: { margin: 0 }, children: "Battery Health & Wear (Independent of Charge Level)" }),
      health ? /* @__PURE__ */ jsxs19(BentoCard, { as: "div", compact: true, children: [
        healthPct !== null ? /* @__PURE__ */ jsx23(
          ProgressBar,
          {
            label: "Retained Design Capacity",
            value: Math.min(100, healthPct),
            valueText: formatPercent(healthPct, 2)
          }
        ) : null,
        /* @__PURE__ */ jsxs19("div", { className: "sd-grid-3", children: [
          /* @__PURE__ */ jsx23(MetricCard, { label: "Battery Health", value: formatPercent(healthPct, 2) }),
          /* @__PURE__ */ jsx23(
            MetricCard,
            {
              label: "Cycle Count",
              value: cycles !== null ? `${cycles} cycles` : "Unavailable"
            }
          ),
          /* @__PURE__ */ jsx23(
            MetricCard,
            {
              label: "Full vs Design Capacity",
              value: fullWh !== null && designWh !== null ? `${fullWh.toFixed(2)} / ${designWh.toFixed(2)} Wh` : "Unavailable"
            }
          )
        ] })
      ] }) : /* @__PURE__ */ jsx23(
        StateBanner,
        {
          kind: "empty",
          title: "Battery health wear data unavailable",
          message: healthObs?.availability_reason ?? "Design capacity telemetry not available."
        }
      )
    ] }),
    /* @__PURE__ */ jsxs19(BentoCard, { compact: true, ariaLabel: "Power profile (read-only)", children: [
      /* @__PURE__ */ jsxs19("div", { className: "sd-row sd-between sd-wrap sd-gap-2", children: [
        /* @__PURE__ */ jsx23("span", { className: "sd-eyebrow", children: "System Power Profile (Read-Only)" }),
        profileObs ? /* @__PURE__ */ jsx23(
          AvailabilityBadge,
          {
            availability: profileObs.availability,
            reason: profileObs.availability_reason
          }
        ) : null
      ] }),
      profile ? /* @__PURE__ */ jsxs19(Fragment4, { children: [
        /* @__PURE__ */ jsxs19("div", { className: "sd-row sd-wrap sd-gap-2", children: [
          /* @__PURE__ */ jsx23("span", { className: "sd-heading-sm", children: activeProfile ?? "Unavailable" }),
          profileDriver ? /* @__PURE__ */ jsxs19("span", { className: "sd-mono sd-text-tertiary", children: [
            "driver=",
            profileDriver
          ] }) : null
        ] }),
        availableProfiles.length > 0 ? /* @__PURE__ */ jsxs19("div", { className: "sd-row sd-wrap sd-gap-2 sd-body-sm", children: [
          /* @__PURE__ */ jsx23("span", { children: "Available profiles:" }),
          availableProfiles.map((p) => /* @__PURE__ */ jsx23(Badge6, { variant: "default", className: "sd-pill sd-pill--badge", children: p === activeProfile ? `${p} (active)` : p }, p))
        ] }) : null,
        /* @__PURE__ */ jsx23("p", { className: "sd-body-sm sd-text-tertiary", style: { margin: 0, fontSize: "0.75rem" }, children: "Read-only observation via UPower.PowerProfiles. Profile and threshold changes are disabled in strictly read-only mode." })
      ] }) : /* @__PURE__ */ jsx23("span", { className: "sd-body-sm sd-text-tertiary", children: "Power profile telemetry unavailable." })
    ] })
  ] });
}

// src/views/domains/SecurityView.tsx
import { Badge as Badge7 } from "@hermes/plugin-sdk";
import { jsx as jsx24, jsxs as jsxs20 } from "react/jsx-runtime";
function SecurityView({ observations, journalProbe, onOpenNetwork }) {
  const seObs = findObservation(observations, "selinux_status");
  const auditObs = findObservation(observations, "audit_avc_visibility");
  const kernelObs = findObservation(observations, "kernel_security_posture");
  const listenerSumObs = findObservation(observations, "listener_exposure_summary");
  const se = asObj(seObs?.value);
  const audit = asObj(auditObs?.value);
  const kernel = asObj(kernelObs?.value);
  const lsum = asObj(listenerSumObs?.value);
  if (observations.length === 0 && !journalProbe) {
    return /* @__PURE__ */ jsx24(
      StateBanner,
      {
        kind: "empty",
        title: "No security observations available",
        message: "SELinux, audit visibility, and kernel security telemetry has not been reported yet."
      }
    );
  }
  const avcCount = asNum(audit?.avc_record_count);
  const journalScope = journalProbe?.probe?.journal_scope ?? asStr(audit?.journal_scope) ?? "user_only";
  const dataThreshold = journalProbe?.probe?.data_threshold_bytes ?? null;
  return /* @__PURE__ */ jsxs20("div", { className: "sd-col sd-gap-4", children: [
    /* @__PURE__ */ jsxs20("section", { "aria-label": "SELinux enforcement posture", className: "sd-col sd-gap-2", children: [
      /* @__PURE__ */ jsxs20("div", { className: "sd-row sd-between sd-gap-2", children: [
        /* @__PURE__ */ jsx24("h3", { className: "sd-eyebrow", style: { margin: 0 }, children: "SELinux Posture" }),
        seObs ? /* @__PURE__ */ jsx24(AvailabilityBadge, { availability: seObs.availability, reason: seObs.availability_reason }) : null
      ] }),
      se ? /* @__PURE__ */ jsxs20("div", { className: "sd-grid-4", children: [
        /* @__PURE__ */ jsx24(
          MetricCard,
          {
            label: "Observed Mode",
            value: asStr(se.mode) ?? "unknown",
            subtext: asBoolVal(se.enabled) === true ? "SELinux enabled" : "Not enabled"
          }
        ),
        /* @__PURE__ */ jsx24(
          MetricCard,
          {
            label: "Configured Mode",
            value: asStr(se.configured_mode) ?? "Unavailable",
            subtext: "/etc/selinux/config"
          }
        ),
        /* @__PURE__ */ jsx24(
          MetricCard,
          {
            label: "Policy Type",
            value: asStr(se.policy_type) ?? "Unavailable",
            subtext: asNum(se.policy_version) !== null ? `Policy v${asNum(se.policy_version)}` : null
          }
        ),
        /* @__PURE__ */ jsx24(
          MetricCard,
          {
            label: "selinuxfs",
            value: asBoolVal(se.selinuxfs_mounted) === true ? "Mounted" : "Not mounted"
          }
        )
      ] }) : /* @__PURE__ */ jsx24(
        StateBanner,
        {
          kind: "empty",
          title: "SELinux status unavailable",
          message: seObs?.availability_reason ?? "Unable to read SELinux runtime state."
        }
      )
    ] }),
    /* @__PURE__ */ jsxs20("section", { "aria-label": "Audit and journal visibility boundaries", className: "sd-col sd-gap-2", children: [
      /* @__PURE__ */ jsx24("h3", { className: "sd-eyebrow", style: { margin: 0 }, children: "Audit & Journal Visibility Boundaries" }),
      /* @__PURE__ */ jsxs20("div", { className: "sd-grid-2", children: [
        /* @__PURE__ */ jsxs20(BentoCard, { as: "div", compact: true, children: [
          /* @__PURE__ */ jsxs20("div", { className: "sd-row sd-between sd-gap-2", children: [
            /* @__PURE__ */ jsx24("span", { className: "sd-text-primary", style: { fontSize: "0.8125rem", fontWeight: 600 }, children: "Audit Service & AVC Visibility" }),
            auditObs ? /* @__PURE__ */ jsx24(
              AvailabilityBadge,
              {
                availability: auditObs.availability,
                reason: auditObs.availability_reason
              }
            ) : null
          ] }),
          /* @__PURE__ */ jsxs20("div", { className: "sd-body-sm", children: [
            "auditd.service:",
            " ",
            /* @__PURE__ */ jsx24("span", { className: "sd-mono", children: asStr(audit?.audit_service_active_state) ?? "unknown" }),
            " ",
            "(",
            asStr(audit?.audit_service_availability) ?? "unknown",
            ")"
          ] }),
          /* @__PURE__ */ jsxs20("div", { className: "sd-body-sm", children: [
            "AVC Record Count:",
            " ",
            /* @__PURE__ */ jsx24("span", { className: "sd-mono", children: avcCount !== null ? String(avcCount) : "Unavailable (permission-limited \u2014 not zero)" })
          ] }),
          /* @__PURE__ */ jsx24("p", { className: "sd-body-sm sd-text-tertiary", style: { margin: 0, fontSize: "0.75rem" }, children: auditObs?.availability_reason ?? "Audit logs require privileged access; unprivileged mode never infers zero AVC events." })
        ] }),
        /* @__PURE__ */ jsxs20(BentoCard, { as: "div", compact: true, children: [
          /* @__PURE__ */ jsxs20("div", { className: "sd-row sd-between sd-wrap sd-gap-2", children: [
            /* @__PURE__ */ jsx24("span", { className: "sd-text-primary", style: { fontSize: "0.8125rem", fontWeight: 600 }, children: "Journal Scope Policy" }),
            /* @__PURE__ */ jsxs20(Badge7, { variant: "default", className: "sd-pill sd-pill--badge sd-mono", children: [
              "SD_JOURNAL_SCOPE=",
              journalScope
            ] })
          ] }),
          /* @__PURE__ */ jsxs20("div", { className: "sd-body-sm", children: [
            "System journal:",
            " ",
            journalProbe?.probe?.system_journal_policy_disabled !== false ? "Disabled by policy (user_only)" : journalProbe?.probe?.system_journal_readable ? "Readable" : "Unavailable"
          ] }),
          /* @__PURE__ */ jsxs20("div", { className: "sd-body-sm", children: [
            "User journal:",
            " ",
            journalProbe?.probe?.user_journal_readable === true ? "Readable" : journalProbe?.probe?.user_journal_readable === false ? "Unavailable" : "Not probed yet",
            dataThreshold !== null ? ` \xB7 Payload cap: ${dataThreshold} bytes` : ""
          ] }),
          /* @__PURE__ */ jsx24("p", { className: "sd-body-sm sd-text-tertiary", style: { margin: 0, fontSize: "0.75rem" }, children: "Strict least-privilege policy enforced inside sd-daemon; no privileged log escalation." })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxs20("div", { className: "sd-grid-2", children: [
      /* @__PURE__ */ jsxs20(BentoCard, { compact: true, ariaLabel: "Kernel security posture", children: [
        /* @__PURE__ */ jsxs20("div", { className: "sd-row sd-between sd-gap-2", children: [
          /* @__PURE__ */ jsx24("span", { className: "sd-eyebrow", children: "Kernel Security Posture" }),
          kernelObs ? /* @__PURE__ */ jsx24(AvailabilityBadge, { availability: kernelObs.availability }) : null
        ] }),
        kernel ? /* @__PURE__ */ jsxs20("div", { className: "sd-col sd-gap-1 sd-body-sm", children: [
          /* @__PURE__ */ jsxs20("span", { children: [
            "Lockdown mode: ",
            asStr(kernel.lockdown_mode) ?? "Unavailable"
          ] }),
          /* @__PURE__ */ jsxs20("span", { className: "sd-mono", children: [
            "kptr_restrict=",
            asNum(kernel.kptr_restrict) ?? "?",
            " \xB7 yama.ptrace_scope=",
            asNum(kernel.yama_ptrace_scope) ?? "?",
            " \xB7 unprivileged_bpf_disabled=",
            asNum(kernel.unprivileged_bpf_disabled) ?? "?"
          ] }),
          /* @__PURE__ */ jsxs20("span", { children: [
            "Security mounts: ",
            asStrList(kernel.security_mounts).join(", ") || "None detected"
          ] })
        ] }) : /* @__PURE__ */ jsx24("span", { className: "sd-body-sm sd-text-tertiary", children: "Kernel security posture unavailable." })
      ] }),
      /* @__PURE__ */ jsxs20(BentoCard, { compact: true, ariaLabel: "Listener exposure summary", children: [
        /* @__PURE__ */ jsxs20("div", { className: "sd-row sd-between sd-wrap sd-gap-2", children: [
          /* @__PURE__ */ jsx24("span", { className: "sd-eyebrow", children: "Listening Socket Summary" }),
          /* @__PURE__ */ jsx24(ActionButton, { intent: "secondary", size: "sm", onClick: onOpenNetwork, children: "Inspect in Network" })
        ] }),
        lsum ? /* @__PURE__ */ jsxs20("div", { className: "sd-grid-2 sd-body-sm sd-num", style: { fontSize: "0.75rem" }, children: [
          /* @__PURE__ */ jsxs20("span", { children: [
            "Total listeners: ",
            asNum(lsum.total_listeners) ?? "?"
          ] }),
          /* @__PURE__ */ jsxs20("span", { children: [
            "Known expected: ",
            asNum(lsum.known_expected_count) ?? "?"
          ] }),
          /* @__PURE__ */ jsxs20("span", { children: [
            "Loopback only: ",
            asNum(lsum.loopback_only_count) ?? "?"
          ] }),
          /* @__PURE__ */ jsxs20("span", { children: [
            "Unidentified wildcard: ",
            asNum(lsum.unidentified_wildcard_count) ?? "?"
          ] }),
          /* @__PURE__ */ jsxs20("span", { className: "sd-text-tertiary", style: { gridColumn: "1 / -1" }, children: [
            "Permission-limited attribution (other UIDs):",
            " ",
            asNum(lsum.permission_limited_attribution_count) ?? "?"
          ] })
        ] }) : /* @__PURE__ */ jsx24("span", { className: "sd-body-sm sd-text-tertiary", children: "Listener exposure summary unavailable." })
      ] })
    ] })
  ] });
}

// src/views/domains/ServicesView.tsx
import { Badge as Badge8 } from "@hermes/plugin-sdk";
import { Fragment as Fragment5, jsx as jsx25, jsxs as jsxs21 } from "react/jsx-runtime";
function ManagerCard({
  title,
  subtitle,
  obs,
  extraLine
}) {
  const val = asObj(obs?.value);
  const failedCount = asNum(val?.failed_count);
  return /* @__PURE__ */ jsxs21(BentoCard, { compact: true, ariaLabel: title, children: [
    /* @__PURE__ */ jsxs21("div", { className: "sd-row sd-between sd-wrap sd-gap-2", children: [
      /* @__PURE__ */ jsxs21("div", { className: "sd-col sd-gap-1", children: [
        /* @__PURE__ */ jsx25("span", { className: "sd-heading-sm", children: title }),
        /* @__PURE__ */ jsx25("span", { className: "sd-body-sm sd-text-tertiary", style: { fontSize: "0.75rem" }, children: subtitle })
      ] }),
      obs ? /* @__PURE__ */ jsx25(AvailabilityBadge, { availability: obs.availability, reason: obs.availability_reason }) : /* @__PURE__ */ jsx25(AvailabilityBadge, { availability: "unknown" })
    ] }),
    val ? /* @__PURE__ */ jsxs21(Fragment5, { children: [
      /* @__PURE__ */ jsxs21("div", { className: "sd-grid-3", children: [
        /* @__PURE__ */ jsx25(MetricCard, { label: "Manager State", value: asStr(val.manager_state) ?? "unknown", mono: true }),
        /* @__PURE__ */ jsx25(
          MetricCard,
          {
            label: "Running Units",
            value: asNum(val.running_count) !== null ? String(asNum(val.running_count)) : "Unavailable"
          }
        ),
        /* @__PURE__ */ jsx25(
          MetricCard,
          {
            label: "Failed Units",
            value: failedCount !== null ? String(failedCount) : "Unavailable"
          }
        ),
        /* @__PURE__ */ jsx25(
          MetricCard,
          {
            label: "Loaded Units",
            value: asNum(val.loaded_count) !== null ? String(asNum(val.loaded_count)) : "Unavailable"
          }
        ),
        /* @__PURE__ */ jsx25(
          MetricCard,
          {
            label: "Active Units",
            value: asNum(val.active_count) !== null ? String(asNum(val.active_count)) : "Unavailable"
          }
        ),
        /* @__PURE__ */ jsx25(
          MetricCard,
          {
            label: "Service Units",
            value: asNum(val.service_count) !== null ? String(asNum(val.service_count)) : "Unavailable"
          }
        )
      ] }),
      extraLine ? /* @__PURE__ */ jsx25("div", { className: "sd-body-sm", children: extraLine }) : null
    ] }) : /* @__PURE__ */ jsx25("span", { className: "sd-body-sm sd-text-tertiary", children: obs?.availability_reason ?? "Manager summary unavailable." })
  ] });
}
function ServicesView({ observations, systemdProbe }) {
  const sysObs = findObservation(observations, "systemd_manager:system");
  const usrObs = findObservation(observations, "systemd_manager:user");
  const attrObs = findObservation(observations, "process_attribution");
  const failedUnitObs = filterObservationsByPrefix(observations, "systemd_failed_unit:");
  if (observations.length === 0 && !systemdProbe) {
    return /* @__PURE__ */ jsx25(
      StateBanner,
      {
        kind: "empty",
        title: "No services observations available",
        message: "System and user systemd manager telemetry has not been reported yet."
      }
    );
  }
  const hermesSummary = systemdProbe?.hermes_gateway_active_state ? `hermes-gateway.service: ${systemdProbe.hermes_gateway_active_state} (${systemdProbe.hermes_gateway_sub_state ?? "unknown"})` : null;
  return /* @__PURE__ */ jsxs21("div", { className: "sd-col sd-gap-4", children: [
    /* @__PURE__ */ jsxs21("div", { className: "sd-grid-2", children: [
      /* @__PURE__ */ jsx25(
        ManagerCard,
        {
          title: "System Service Manager",
          subtitle: "systemd --system (host services; read-only visibility)",
          obs: sysObs
        }
      ),
      /* @__PURE__ */ jsx25(
        ManagerCard,
        {
          title: "Current User Service Manager",
          subtitle: "systemd --user (current UID session only; other users never inspected)",
          obs: usrObs,
          extraLine: hermesSummary
        }
      )
    ] }),
    /* @__PURE__ */ jsxs21("section", { "aria-label": "Failed systemd units", className: "sd-col sd-gap-2", children: [
      /* @__PURE__ */ jsxs21("h3", { className: "sd-eyebrow", style: { margin: 0 }, children: [
        "Failed Units (",
        failedUnitObs.length,
        ")"
      ] }),
      failedUnitObs.length === 0 ? /* @__PURE__ */ jsx25(
        StateBanner,
        {
          kind: "empty",
          title: "No failed system or user units",
          message: "Both system and current-user systemd managers report zero failed units. Service controls are disabled in strictly read-only mode."
        }
      ) : /* @__PURE__ */ jsx25("div", { className: "sd-col sd-gap-2", children: failedUnitObs.map((obs) => {
        const u = asObj(obs.value);
        const name = asStr(u?.name) ?? obs.feature;
        const scope = asStr(u?.scope) ?? "unknown";
        return /* @__PURE__ */ jsx25(BentoCard, { as: "div", compact: true, children: /* @__PURE__ */ jsxs21("div", { className: "sd-row sd-between sd-wrap sd-gap-2", children: [
          /* @__PURE__ */ jsxs21("div", { className: "sd-col sd-gap-1", children: [
            /* @__PURE__ */ jsxs21("div", { className: "sd-row sd-wrap sd-gap-2", children: [
              /* @__PURE__ */ jsx25("span", { className: "sd-mono sd-text-primary", style: { fontWeight: 600 }, children: name }),
              /* @__PURE__ */ jsx25(Badge8, { variant: "default", className: "sd-pill sd-pill--badge", children: scope }),
              /* @__PURE__ */ jsxs21(Badge8, { variant: "default", className: "sd-pill sd-pill--badge", children: [
                asStr(u?.active_state) ?? "failed",
                "/",
                asStr(u?.sub_state) ?? "failed"
              ] })
            ] }),
            asStr(u?.description) ? /* @__PURE__ */ jsx25("span", { className: "sd-body-sm", children: asStr(u?.description) }) : null
          ] }),
          /* @__PURE__ */ jsx25("span", { className: "sd-mono sd-text-tertiary", children: obs.provenance })
        ] }) }, obs.observation_id);
      }) })
    ] }),
    attrObs && attrObs.availability === "permission_limited" ? /* @__PURE__ */ jsx25(
      StateBanner,
      {
        kind: "permission_limited",
        title: "Other-UID service process attribution is permission-limited",
        message: attrObs.availability_reason ?? "Unprivileged mode reads unit state safely without escalating to inspect other users\u2019 private process state."
      }
    ) : null
  ] });
}

// src/views/domains/StorageView.tsx
import { Badge as Badge9 } from "@hermes/plugin-sdk";
import { jsx as jsx26, jsxs as jsxs22 } from "react/jsx-runtime";
function toNvmeSeverity(classification) {
  if (classification === "healthy" || classification === "attention" || classification === "warning" || classification === "critical") {
    return classification;
  }
  return "unknown";
}
function StorageView({ observations }) {
  const mountObsList = filterObservationsByPrefix(observations, "mount_usage:");
  const nvmeObsList = filterObservationsByPrefix(observations, "nvme_smart:");
  const nvmeCapFallback = findObservation(observations, "nvme_smart");
  const snapperObs = findObservation(observations, "snapper_snapshots");
  const btrfsObs = findObservation(observations, "btrfs_chunk_detail");
  if (observations.length === 0) {
    return /* @__PURE__ */ jsx26(
      StateBanner,
      {
        kind: "empty",
        title: "No storage observations available",
        message: "Storage capacity and NVMe SMART telemetry has not been reported by sd-daemon yet."
      }
    );
  }
  const snapperVal = asObj(snapperObs?.value);
  const snapperConfigs = asArr(snapperVal?.configs).map(asObj).filter((c) => c !== null);
  return /* @__PURE__ */ jsxs22("div", { className: "sd-col sd-gap-4", children: [
    /* @__PURE__ */ jsxs22("section", { "aria-label": "Physical NVMe drive health", className: "sd-col sd-gap-2", children: [
      /* @__PURE__ */ jsx26("h3", { className: "sd-eyebrow", style: { margin: 0 }, children: "Physical NVMe Health (UDisks2 Read-Only SMART)" }),
      nvmeObsList.length > 0 ? /* @__PURE__ */ jsx26("div", { className: "sd-col sd-gap-3", children: nvmeObsList.map((obs) => {
        const val = asObj(obs.value);
        const smart = asObj(val?.smart);
        const health = asObj(val?.health);
        const model = asStr(val?.model) ?? obs.feature.slice("nvme_smart:".length);
        const cls = asStr(health?.classification);
        const warnings = asStrList(smart?.critical_warnings);
        const mediaErrors = asNum(smart?.media_errors);
        const healthNotes = asStrList(health?.notes);
        return /* @__PURE__ */ jsxs22(BentoCard, { as: "div", compact: true, children: [
          /* @__PURE__ */ jsxs22("div", { className: "sd-row sd-between sd-wrap sd-gap-2", children: [
            /* @__PURE__ */ jsxs22("div", { className: "sd-row sd-wrap sd-gap-2", children: [
              /* @__PURE__ */ jsx26("span", { className: "sd-heading-sm", children: model }),
              /* @__PURE__ */ jsx26(SeverityBadge, { severity: toNvmeSeverity(cls) })
            ] }),
            /* @__PURE__ */ jsx26(
              AvailabilityBadge,
              {
                availability: obs.availability,
                reason: obs.availability_reason
              }
            )
          ] }),
          /* @__PURE__ */ jsxs22("div", { className: "sd-grid-4", children: [
            /* @__PURE__ */ jsx26(
              MetricCard,
              {
                label: "Temperature",
                value: formatTempC(smart?.temperature_c),
                subtext: asNum(smart?.warning_temp_c) !== null ? `Warn >= ${formatTempC(smart?.warning_temp_c)}` : null
              }
            ),
            /* @__PURE__ */ jsx26(
              MetricCard,
              {
                label: "Estimated Wear",
                value: asNum(smart?.percent_used) !== null ? `${asNum(smart?.percent_used)}% used` : "Unavailable"
              }
            ),
            /* @__PURE__ */ jsx26(
              MetricCard,
              {
                label: "Available Spare",
                value: asNum(smart?.available_spare_percent) !== null ? `${asNum(smart?.available_spare_percent)}%` : "Unavailable",
                subtext: asNum(smart?.spare_threshold_percent) !== null ? `Threshold: ${asNum(smart?.spare_threshold_percent)}%` : null
              }
            ),
            /* @__PURE__ */ jsx26(
              MetricCard,
              {
                label: "Media Errors",
                value: mediaErrors !== null ? String(mediaErrors) : "Unavailable",
                subtext: mediaErrors !== null && mediaErrors > 0 && cls === "attention" ? "Historical counter only (not critical alone)" : `Critical flags: ${warnings.length === 0 ? "None" : warnings.join(", ")}`
              }
            )
          ] }),
          /* @__PURE__ */ jsxs22("div", { className: "sd-row sd-wrap sd-gap-3 sd-mono sd-text-tertiary", children: [
            /* @__PURE__ */ jsxs22("span", { children: [
              "Power-on hours:",
              " ",
              asNum(smart?.power_on_hours) !== null ? asNum(smart?.power_on_hours) : "Unavailable"
            ] }),
            /* @__PURE__ */ jsx26("span", { children: "\xB7" }),
            /* @__PURE__ */ jsxs22("span", { children: [
              "Read: ",
              formatBytes(asNum(smart?.total_data_read_bytes))
            ] }),
            /* @__PURE__ */ jsx26("span", { children: "\xB7" }),
            /* @__PURE__ */ jsxs22("span", { children: [
              "Written: ",
              formatBytes(asNum(smart?.total_data_written_bytes))
            ] })
          ] }),
          healthNotes.length > 0 ? /* @__PURE__ */ jsx26("p", { className: "sd-body-sm", style: { margin: 0 }, children: healthNotes.join(" \xB7 ") }) : null
        ] }, obs.observation_id);
      }) }) : /* @__PURE__ */ jsx26(
        StateBanner,
        {
          kind: "empty",
          title: "NVMe SMART telemetry unavailable",
          message: nvmeCapFallback?.availability_reason ?? "No UDisks2 NVMe controller objects detected or SMART unavailable."
        }
      )
    ] }),
    /* @__PURE__ */ jsxs22("section", { "aria-label": "Filesystem capacity and mounts", className: "sd-col sd-gap-2", children: [
      /* @__PURE__ */ jsxs22("h3", { className: "sd-eyebrow", style: { margin: 0 }, children: [
        "Filesystem Mounts (",
        mountObsList.length,
        ")"
      ] }),
      mountObsList.length > 0 ? /* @__PURE__ */ jsx26("div", { className: "sd-col sd-gap-2", style: { gap: "10px" }, children: mountObsList.map((obs) => {
        const m = asObj(obs.value);
        const mp = asStr(m?.mountpoint) ?? obs.feature.slice("mount_usage:".length);
        const fstype = asStr(m?.fstype) ?? "unknown";
        const device = asStr(m?.device) ?? "unknown";
        const usedPct = asNum(m?.used_percent);
        const usedBytes = asNum(m?.used_bytes);
        const totalBytes = asNum(m?.total_bytes);
        const availBytes = asNum(m?.available_bytes);
        return /* @__PURE__ */ jsxs22(BentoCard, { as: "div", compact: true, children: [
          /* @__PURE__ */ jsxs22("div", { className: "sd-row sd-between sd-wrap sd-gap-2", children: [
            /* @__PURE__ */ jsxs22("div", { className: "sd-row sd-gap-2", children: [
              /* @__PURE__ */ jsx26("span", { className: "sd-mono sd-text-primary", style: { fontWeight: 600 }, children: mp }),
              /* @__PURE__ */ jsx26(Badge9, { variant: "default", className: "sd-pill sd-pill--badge", children: fstype })
            ] }),
            /* @__PURE__ */ jsx26("span", { className: "sd-mono sd-text-tertiary", children: device })
          ] }),
          usedPct !== null ? /* @__PURE__ */ jsx26(
            ProgressBar,
            {
              label: `${formatBytes(usedBytes)} used of ${formatBytes(totalBytes)}`,
              value: usedPct,
              valueText: `${usedPct.toFixed(1)}% (${formatBytes(availBytes)} free)`
            }
          ) : /* @__PURE__ */ jsx26("span", { className: "sd-body-sm sd-text-tertiary", children: "Capacity unavailable" })
        ] }, obs.observation_id);
      }) }) : /* @__PURE__ */ jsx26(
        StateBanner,
        {
          kind: "empty",
          title: "No persistent filesystem mounts reported",
          message: "Mount usage telemetry is currently unavailable."
        }
      )
    ] }),
    /* @__PURE__ */ jsxs22("section", { "aria-label": "Snapshot and Btrfs visibility", className: "sd-col sd-gap-2", children: [
      /* @__PURE__ */ jsx26("h3", { className: "sd-eyebrow", style: { margin: 0 }, children: "Snapshot & Btrfs Visibility" }),
      /* @__PURE__ */ jsxs22("div", { className: "sd-grid-2", children: [
        /* @__PURE__ */ jsxs22(BentoCard, { as: "div", compact: true, children: [
          /* @__PURE__ */ jsxs22("div", { className: "sd-row sd-between sd-gap-2", children: [
            /* @__PURE__ */ jsx26("span", { className: "sd-text-primary", style: { fontSize: "0.8125rem", fontWeight: 600 }, children: "Snapper Snapshots" }),
            snapperObs ? /* @__PURE__ */ jsx26(
              AvailabilityBadge,
              {
                availability: snapperObs.availability,
                reason: snapperObs.availability_reason
              }
            ) : null
          ] }),
          snapperConfigs.length > 0 ? /* @__PURE__ */ jsxs22("div", { className: "sd-body-sm", children: [
            "Configs:",
            " ",
            snapperConfigs.map((c) => `${asStr(c.config_name) ?? "?"} -> ${asStr(c.subvolume) ?? "?"}`).join(", ")
          ] }) : null,
          /* @__PURE__ */ jsx26("div", { className: "sd-body-sm sd-text-tertiary", children: snapperObs?.availability === "permission_limited" ? "Snapshot count: Unavailable (permission-limited \u2014 not zero)." : snapperObs?.availability_reason ?? "Snapshot status reported by org.opensuse.Snapper." })
        ] }),
        btrfsObs ? /* @__PURE__ */ jsxs22(BentoCard, { as: "div", compact: true, children: [
          /* @__PURE__ */ jsxs22("div", { className: "sd-row sd-between sd-gap-2", children: [
            /* @__PURE__ */ jsx26(
              "span",
              {
                className: "sd-text-primary",
                style: { fontSize: "0.8125rem", fontWeight: 600 },
                children: "Btrfs Chunk Allocation"
              }
            ),
            /* @__PURE__ */ jsx26(
              AvailabilityBadge,
              {
                availability: btrfsObs.availability,
                reason: btrfsObs.availability_reason
              }
            )
          ] }),
          /* @__PURE__ */ jsx26("div", { className: "sd-body-sm sd-text-tertiary", children: btrfsObs.availability_reason ?? "Detailed Btrfs chunk allocation requires privileged root ioctl." })
        ] }) : null
      ] })
    ] })
  ] });
}

// src/views/DomainsView.tsx
import { Fragment as Fragment6, jsx as jsx27, jsxs as jsxs23 } from "react/jsx-runtime";
function renderDomainError(error, onRetry) {
  if (error instanceof ApiClientError && error.kind === "daemon_offline") {
    return /* @__PURE__ */ jsx27(
      StateBanner,
      {
        kind: "daemon_offline",
        title: "System Details daemon is unreachable",
        message: "Unable to fetch live domain telemetry from sd-daemon.service.",
        actionLabel: "Retry",
        onAction: onRetry
      }
    );
  }
  return /* @__PURE__ */ jsx27(
    StateBanner,
    {
      kind: "error",
      title: "Failed loading domain telemetry",
      message: error instanceof Error ? error.message : String(error),
      actionLabel: "Retry",
      onAction: onRetry
    }
  );
}
function DomainsView({
  ctx,
  selectedDomain,
  systemHealth,
  overview,
  capabilitiesFreshness,
  onSelectDomain,
  onBackToOverview
}) {
  const domainHealthQuery = useDomainHealthQuery(ctx, selectedDomain, true);
  const domainObsQuery = useDomainObservationsQuery(ctx, selectedDomain, 100, true);
  const journalProbeQuery = useJournalProbeQuery(ctx, selectedDomain === "security");
  const assessment = domainHealthQuery.data?.assessment ?? systemHealth?.domains[selectedDomain];
  const observations = domainObsQuery.data?.items ?? [];
  const collectorInfo = capabilitiesFreshness?.collectors.find(
    (c) => c.collector === selectedDomain
  );
  const error = domainHealthQuery.error ?? domainObsQuery.error ?? null;
  const isInitialLoading = domainHealthQuery.isPending && domainObsQuery.isPending && !assessment && observations.length === 0;
  const handleRetry = () => {
    void domainHealthQuery.refetch();
    void domainObsQuery.refetch();
    if (selectedDomain === "security") {
      void journalProbeQuery.refetch();
    }
  };
  return /* @__PURE__ */ jsxs23("div", { className: "sd-col sd-gap-4", children: [
    /* @__PURE__ */ jsx27("nav", { "aria-label": "Select intelligence domain", children: /* @__PURE__ */ jsx27("div", { role: "tablist", "aria-label": "Intelligence domains", className: "sd-segmented", children: ALL_DOMAINS.map((dom) => {
      const meta = DOMAIN_META[dom];
      const active = selectedDomain === dom;
      const domSeverity = systemHealth?.domains[dom]?.severity ?? "unknown";
      const sevMeta = getSeverityMeta(domSeverity);
      return /* @__PURE__ */ jsxs23(
        "button",
        {
          type: "button",
          role: "tab",
          id: `sd-domain-tab-${dom}`,
          "aria-selected": active,
          "aria-controls": `sd-domain-panel-${dom}`,
          onClick: () => onSelectDomain(dom),
          className: "sd-segmented__btn",
          children: [
            /* @__PURE__ */ jsx27(StatusDot7, { tone: sevMeta.tone }),
            /* @__PURE__ */ jsx27(DomainIcon, { domain: dom, size: 13 }),
            /* @__PURE__ */ jsx27("span", { children: meta.label })
          ]
        },
        dom
      );
    }) }) }),
    /* @__PURE__ */ jsxs23(
      "div",
      {
        role: "tabpanel",
        id: `sd-domain-panel-${selectedDomain}`,
        "aria-labelledby": `sd-domain-tab-${selectedDomain}`,
        className: "sd-col sd-gap-4",
        children: [
          error ? renderDomainError(error, handleRetry) : null,
          isInitialLoading ? /* @__PURE__ */ jsx27(
            StateBanner,
            {
              kind: "loading",
              title: `Loading ${DOMAIN_META[selectedDomain].label} intelligence...`,
              message: "Fetching cached domain health assessment and normalized observations."
            }
          ) : /* @__PURE__ */ jsxs23(Fragment6, { children: [
            /* @__PURE__ */ jsx27(
              DomainHeader,
              {
                domain: selectedDomain,
                assessment,
                collectorInfo,
                onBackToOverview
              }
            ),
            assessment?.stale || collectorInfo?.freshness?.stale ? /* @__PURE__ */ jsx27(
              StateBanner,
              {
                kind: "stale",
                title: `${DOMAIN_META[selectedDomain].label} telemetry is stale`,
                message: "Last successful collection exceeded the configured freshness window."
              }
            ) : null,
            selectedDomain === "hardware" ? /* @__PURE__ */ jsx27(
              HardwareView,
              {
                observations,
                hostMetrics: overview?.host_metrics ?? null
              }
            ) : selectedDomain === "power" ? /* @__PURE__ */ jsx27(PowerView, { observations }) : selectedDomain === "storage" ? /* @__PURE__ */ jsx27(StorageView, { observations }) : selectedDomain === "network" ? /* @__PURE__ */ jsx27(NetworkView, { observations }) : selectedDomain === "security" ? /* @__PURE__ */ jsx27(
              SecurityView,
              {
                observations,
                journalProbe: journalProbeQuery.data ?? null,
                onOpenNetwork: () => onSelectDomain("network")
              }
            ) : /* @__PURE__ */ jsx27(
              ServicesView,
              {
                observations,
                systemdProbe: overview?.systemd_probe ?? null
              }
            ),
            observations.length > 0 ? /* @__PURE__ */ jsxs23("details", { className: "sd-details", children: [
              /* @__PURE__ */ jsxs23("summary", { children: [
                "Underlying Normalized Observations (",
                observations.length,
                ")"
              ] }),
              /* @__PURE__ */ jsx27("div", { className: "sd-col sd-gap-2", style: { marginTop: "12px" }, children: observations.map((obs) => /* @__PURE__ */ jsx27(ObservationCard, { observation: obs }, obs.observation_id)) })
            ] }) : null
          ] })
        ]
      }
    )
  ] });
}

// src/views/IncidentsView.tsx
import { Badge as Badge12 } from "@hermes/plugin-sdk";
import { useMemo as useMemo3, useState as useState2 } from "react";

// src/components/IncidentCard.tsx
import { Badge as Badge10 } from "@hermes/plugin-sdk";
import { jsx as jsx28, jsxs as jsxs24 } from "react/jsx-runtime";
function formatIncidentStatusLabel(status) {
  switch (status) {
    case "active":
      return "Active";
    case "acknowledged":
      return "Acknowledged";
    case "resolved":
      return "Resolved";
  }
}
function IncidentCard({ incident, selected, onSelect }) {
  const domainMeta = DOMAIN_META[incident.domain];
  const sevVars = SEVERITY_CSS_VARS[incident.severity];
  return /* @__PURE__ */ jsxs24(
    "button",
    {
      type: "button",
      "aria-pressed": selected,
      onClick: () => onSelect(incident.incident_id),
      className: "sd-row-item",
      style: {
        borderLeftColor: selected ? "var(--sd-accent-solid)" : sevVars.color
      },
      children: [
        /* @__PURE__ */ jsxs24("div", { className: "sd-row-start sd-between sd-wrap sd-gap-2", children: [
          /* @__PURE__ */ jsxs24("div", { className: "sd-row sd-wrap sd-gap-2", children: [
            /* @__PURE__ */ jsx28(SeverityBadge, { severity: incident.severity }),
            /* @__PURE__ */ jsx28(Badge10, { variant: "default", className: "sd-pill sd-pill--badge", children: formatIncidentStatusLabel(incident.status) }),
            /* @__PURE__ */ jsxs24("span", { className: "sd-pill", children: [
              /* @__PURE__ */ jsx28(DomainIcon, { domain: incident.domain, size: 11 }),
              /* @__PURE__ */ jsx28("span", { children: domainMeta.label })
            ] })
          ] }),
          /* @__PURE__ */ jsxs24("span", { className: "sd-mono sd-num sd-text-tertiary", style: { fontSize: "0.7rem" }, children: [
            "Seen ",
            incident.occurrence_count,
            "x \xB7 ",
            incident.observation_ids.length,
            " obs"
          ] })
        ] }),
        /* @__PURE__ */ jsx28("div", { className: "sd-break sd-text-primary", style: { fontSize: "0.8125rem", fontWeight: 600 }, children: incident.title }),
        /* @__PURE__ */ jsx28("p", { className: "sd-break sd-body-sm", style: { margin: 0 }, children: incident.explanation }),
        /* @__PURE__ */ jsxs24("div", { className: "sd-row sd-between sd-wrap sd-gap-2 sd-mono sd-text-tertiary", style: { fontSize: "0.7rem" }, children: [
          /* @__PURE__ */ jsxs24("span", { children: [
            "First: ",
            formatTimestampShort(incident.first_seen_at),
            " \xB7 Last:",
            " ",
            formatTimestampShort(incident.last_seen_at)
          ] }),
          /* @__PURE__ */ jsx28("span", { className: "sd-break", children: incident.correlation_key ? `corr=${incident.correlation_key}` : `fp=${incident.fingerprint.slice(0, 12)}` })
        ] })
      ]
    }
  );
}

// src/components/IncidentDetail.tsx
import { Badge as Badge11 } from "@hermes/plugin-sdk";
import { Fragment as Fragment7, jsx as jsx29, jsxs as jsxs25 } from "react/jsx-runtime";
function IncidentDetail({
  incidentId,
  incident,
  domainAssessment,
  isLoading,
  error,
  onClose,
  onOpenDomain,
  onOpenObservation
}) {
  if (error instanceof ApiClientError && error.kind === "not_found") {
    return /* @__PURE__ */ jsx29(DetailDrawer, { title: "Incident Not Found", subtitle: incidentId, onClose, children: /* @__PURE__ */ jsx29(
      StateBanner,
      {
        kind: "empty",
        title: "Incident record is unavailable",
        message: `Incident '${incidentId}' was not found in sd-daemon storage (it may have been pruned or expired).`
      }
    ) });
  }
  if (error && !incident) {
    const isOffline = error instanceof ApiClientError && error.kind === "daemon_offline";
    return /* @__PURE__ */ jsx29(DetailDrawer, { title: "Incident Unavailable", subtitle: incidentId, onClose, children: /* @__PURE__ */ jsx29(
      StateBanner,
      {
        kind: isOffline ? "daemon_offline" : "error",
        title: isOffline ? "System Details daemon is unreachable" : "Failed loading incident detail",
        message: error instanceof Error ? error.message : String(error)
      }
    ) });
  }
  if (isLoading && !incident) {
    return /* @__PURE__ */ jsx29(DetailDrawer, { title: "Loading incident...", subtitle: incidentId, onClose, children: /* @__PURE__ */ jsx29(
      StateBanner,
      {
        kind: "loading",
        title: "Loading incident record...",
        message: "Fetching incident lifecycle state and provenance from sd-daemon."
      }
    ) });
  }
  if (!incident) {
    return /* @__PURE__ */ jsx29(DetailDrawer, { title: "Incident Not Found", subtitle: incidentId, onClose, children: /* @__PURE__ */ jsx29(
      StateBanner,
      {
        kind: "empty",
        title: "No incident data available",
        message: `Unable to display incident '${incidentId}'.`
      }
    ) });
  }
  const domainMeta = DOMAIN_META[incident.domain];
  return /* @__PURE__ */ jsxs25(
    DetailDrawer,
    {
      title: incident.title,
      subtitle: `ID: ${incident.incident_id} \xB7 Rule: ${incident.rule_id}`,
      badges: /* @__PURE__ */ jsxs25(Fragment7, { children: [
        /* @__PURE__ */ jsx29(SeverityBadge, { severity: incident.severity }),
        /* @__PURE__ */ jsx29(Badge11, { variant: "default", className: "sd-pill sd-pill--badge", children: formatIncidentStatusLabel(incident.status) }),
        /* @__PURE__ */ jsxs25(Badge11, { variant: "default", className: "sd-pill sd-pill--badge", children: [
          domainMeta.glyph,
          " ",
          domainMeta.label
        ] })
      ] }),
      onClose,
      children: [
        /* @__PURE__ */ jsx29("p", { className: "sd-body sd-text-primary", style: { margin: 0, fontSize: "0.8125rem" }, children: incident.explanation }),
        /* @__PURE__ */ jsxs25("div", { className: "sd-grid-2", children: [
          /* @__PURE__ */ jsx29(MetricCard, { label: "Lifecycle Status", value: formatIncidentStatusLabel(incident.status) }),
          /* @__PURE__ */ jsx29(MetricCard, { label: "Occurrences", value: `${incident.occurrence_count}x` }),
          /* @__PURE__ */ jsx29(MetricCard, { label: "Healthy Streak", value: String(incident.healthy_streak) }),
          /* @__PURE__ */ jsx29(MetricCard, { label: "Confidence", value: incident.confidence, mono: true })
        ] }),
        /* @__PURE__ */ jsxs25("div", { className: "sd-tile sd-pad-tile sd-grid-2", children: [
          /* @__PURE__ */ jsxs25("div", { className: "sd-col sd-gap-1", children: [
            /* @__PURE__ */ jsx29("span", { className: "sd-eyebrow", children: "Lifecycle Timestamps" }),
            /* @__PURE__ */ jsxs25("span", { className: "sd-mono sd-text-secondary", children: [
              "First seen: ",
              formatTimestampShort(incident.first_seen_at)
            ] }),
            /* @__PURE__ */ jsxs25("span", { className: "sd-mono sd-text-secondary", children: [
              "Last seen: ",
              formatTimestampShort(incident.last_seen_at)
            ] }),
            /* @__PURE__ */ jsxs25("span", { className: "sd-mono sd-text-secondary", children: [
              "Last evaluated: ",
              formatTimestampShort(incident.last_evaluated_at)
            ] }),
            incident.resolved_at ? /* @__PURE__ */ jsxs25("span", { className: "sd-mono sd-text-secondary", children: [
              "Resolved: ",
              formatTimestampShort(incident.resolved_at)
            ] }) : null
          ] }),
          /* @__PURE__ */ jsxs25("div", { className: "sd-col sd-gap-1", children: [
            /* @__PURE__ */ jsx29("span", { className: "sd-eyebrow", children: "Correlation & Provenance" }),
            /* @__PURE__ */ jsxs25("span", { className: "sd-break sd-mono sd-text-secondary", children: [
              "Fingerprint: ",
              incident.fingerprint
            ] }),
            /* @__PURE__ */ jsxs25("span", { className: "sd-break sd-mono sd-text-secondary", children: [
              "Correlation: ",
              incident.correlation_key ?? "None"
            ] }),
            /* @__PURE__ */ jsxs25("span", { className: "sd-break sd-mono sd-text-secondary", children: [
              "Provenance: ",
              incident.provenance
            ] })
          ] })
        ] }),
        domainAssessment ? /* @__PURE__ */ jsxs25("div", { className: "sd-tile sd-pad-tile sd-col sd-gap-2", children: [
          /* @__PURE__ */ jsxs25("div", { className: "sd-row sd-between sd-wrap sd-gap-2", children: [
            /* @__PURE__ */ jsxs25("div", { className: "sd-row sd-gap-2", children: [
              /* @__PURE__ */ jsxs25("span", { className: "sd-text-primary", style: { fontSize: "0.75rem", fontWeight: 600 }, children: [
                domainMeta.label,
                " Domain Context"
              ] }),
              /* @__PURE__ */ jsx29(SeverityBadge, { severity: domainAssessment.severity })
            ] }),
            /* @__PURE__ */ jsxs25(ActionButton, { intent: "secondary", size: "sm", onClick: () => onOpenDomain(incident.domain), children: [
              "Open ",
              domainMeta.label,
              " Domain"
            ] })
          ] }),
          /* @__PURE__ */ jsx29("p", { className: "sd-body-sm", style: { margin: 0 }, children: domainAssessment.summary }),
          domainAssessment.data_quality_notes.length > 0 ? /* @__PURE__ */ jsx29("ul", { className: "sd-list", children: domainAssessment.data_quality_notes.map((note) => /* @__PURE__ */ jsx29("li", { children: note }, note)) }) : null
        ] }) : null,
        /* @__PURE__ */ jsxs25("div", { className: "sd-col sd-gap-2", children: [
          /* @__PURE__ */ jsxs25("span", { className: "sd-eyebrow", children: [
            "Linked Observations (",
            incident.observation_ids.length,
            ")"
          ] }),
          incident.observation_ids.length === 0 ? /* @__PURE__ */ jsx29("span", { className: "sd-body-sm sd-text-tertiary", children: "No observation IDs linked to this incident record." }) : /* @__PURE__ */ jsx29("div", { className: "sd-row sd-wrap sd-gap-2", children: incident.observation_ids.map((obsId) => /* @__PURE__ */ jsx29(
            "button",
            {
              type: "button",
              onClick: () => onOpenObservation(obsId, incident.domain),
              className: "sd-btn sd-btn--secondary sd-btn--sm sd-mono",
              children: obsId
            },
            obsId
          )) })
        ] }),
        /* @__PURE__ */ jsx29("p", { className: "sd-body-sm sd-text-tertiary", style: { margin: 0, fontSize: "0.75rem" }, children: "Read-only view: incident lifecycle transitions are managed solely by the deterministic IncidentEngine inside sd-daemon." })
      ]
    }
  );
}

// src/components/IncidentFilters.tsx
import { jsx as jsx30, jsxs as jsxs26 } from "react/jsx-runtime";
var INCIDENT_LIMITS = [25, 50, 100, 200];
function IncidentFilters({
  mode,
  domain,
  severity,
  status,
  limit,
  searchText,
  onModeChange,
  onDomainChange,
  onSeverityChange,
  onStatusChange,
  onLimitChange,
  onSearchChange,
  onReset
}) {
  const selects = [
    {
      id: "sd-inc-domain",
      label: "Domain",
      value: domain,
      options: [
        { value: "all", label: "All domains" },
        ...ALL_DOMAINS.map((d) => ({ value: d, label: DOMAIN_META[d].label }))
      ],
      onChange: (v) => onDomainChange(v === "all" ? "all" : v)
    },
    {
      id: "sd-inc-severity",
      label: "Severity",
      value: severity,
      options: [
        { value: "all", label: "All severities" },
        ...ALL_SEVERITIES.map((s) => ({
          value: s,
          label: s.charAt(0).toUpperCase() + s.slice(1)
        }))
      ],
      onChange: (v) => onSeverityChange(v === "all" ? "all" : v)
    }
  ];
  if (mode === "history") {
    selects.push({
      id: "sd-inc-status",
      label: "Lifecycle Status",
      value: status,
      options: [
        { value: "all", label: "All statuses" },
        { value: "active", label: "Active" },
        { value: "acknowledged", label: "Acknowledged" },
        { value: "resolved", label: "Resolved" }
      ],
      onChange: (v) => onStatusChange(v === "all" ? "all" : v)
    });
  }
  selects.push({
    id: "sd-inc-limit",
    label: "Limit",
    value: String(limit),
    options: INCIDENT_LIMITS.map((n) => ({ value: String(n), label: `${n} max` })),
    onChange: (v) => onLimitChange(Number(v) || 50)
  });
  const hasActiveFilters = domain !== "all" || severity !== "all" || mode === "history" && status !== "all" || searchText.trim().length > 0;
  return /* @__PURE__ */ jsxs26("div", { className: "sd-col sd-gap-2", style: { gap: "10px" }, children: [
    /* @__PURE__ */ jsxs26("div", { role: "tablist", "aria-label": "Incident list scope", className: "sd-segmented", style: { width: "fit-content" }, children: [
      /* @__PURE__ */ jsx30(
        "button",
        {
          type: "button",
          role: "tab",
          "aria-selected": mode === "active",
          onClick: () => onModeChange("active"),
          className: "sd-segmented__btn",
          children: "Active Incidents"
        }
      ),
      /* @__PURE__ */ jsx30(
        "button",
        {
          type: "button",
          role: "tab",
          "aria-selected": mode === "history",
          onClick: () => onModeChange("history"),
          className: "sd-segmented__btn",
          children: "Incident History"
        }
      )
    ] }),
    /* @__PURE__ */ jsx30(
      FilterBar,
      {
        ariaLabel: "Filter incidents",
        selects,
        searchValue: searchText,
        searchPlaceholder: "Filter title, rule, correlation, provenance...",
        onSearchChange,
        hasActiveFilters,
        onReset
      }
    )
  ] });
}

// src/views/IncidentsView.tsx
import { jsx as jsx31, jsxs as jsxs27 } from "react/jsx-runtime";
function renderIncidentsError(error, onRetry) {
  if (error instanceof ApiClientError && error.kind === "daemon_offline") {
    return /* @__PURE__ */ jsx31(
      StateBanner,
      {
        kind: "daemon_offline",
        title: "System Details daemon is unreachable",
        message: "Unable to load correlated incidents while sd-daemon.service is offline.",
        actionLabel: "Retry",
        onAction: onRetry
      }
    );
  }
  return /* @__PURE__ */ jsx31(
    StateBanner,
    {
      kind: "error",
      title: "Failed loading incidents",
      message: error instanceof Error ? error.message : String(error),
      actionLabel: "Retry",
      onAction: onRetry
    }
  );
}
function filterIncidentsBySearch(items, query) {
  const q = query.trim().toLowerCase();
  if (!q) return [...items];
  return items.filter(
    (inc) => inc.title.toLowerCase().includes(q) || inc.explanation.toLowerCase().includes(q) || inc.rule_id.toLowerCase().includes(q) || inc.incident_id.toLowerCase().includes(q) || inc.provenance.toLowerCase().includes(q) || (inc.correlation_key?.toLowerCase().includes(q) ?? false) || inc.fingerprint.toLowerCase().includes(q)
  );
}
function IncidentsView({
  ctx,
  systemHealth,
  sharedActiveIncidents,
  selectedIncidentId,
  onSelectIncident,
  onOpenDomain,
  onOpenObservation
}) {
  const [mode, setMode] = useState2("active");
  const [domain, setDomain] = useState2("all");
  const [severity, setSeverity] = useState2("all");
  const [status, setStatus] = useState2("all");
  const [limit, setLimit] = useState2(50);
  const [searchText, setSearchText] = useState2("");
  const useSharedActive = mode === "active" && domain === "all" && severity === "all" && limit === 50;
  const activeQuery = useActiveIncidentsQuery(
    ctx,
    {
      domain: domain === "all" ? void 0 : domain,
      severity: severity === "all" ? void 0 : severity,
      limit
    },
    mode === "active" && !useSharedActive
  );
  const historyQuery = useIncidentHistoryQuery(
    ctx,
    {
      domain: domain === "all" ? void 0 : domain,
      status: status === "all" ? void 0 : status,
      severity: severity === "all" ? void 0 : severity,
      limit
    },
    mode === "history"
  );
  const detailQuery = useIncidentDetailQuery(ctx, selectedIncidentId, true);
  const activeResponse = useSharedActive ? sharedActiveIncidents : activeQuery.data;
  const currentResponse = mode === "active" ? activeResponse : historyQuery.data;
  const rawItems = currentResponse?.items ?? [];
  const filteredItems = useMemo3(
    () => filterIncidentsBySearch(rawItems, searchText),
    [rawItems, searchText]
  );
  const activePool = sharedActiveIncidents?.items ?? activeResponse?.items ?? [];
  const activeCount = sharedActiveIncidents?.count ?? systemHealth?.active_incident_count ?? activePool.length;
  const historyItems = historyQuery.data?.items ?? [];
  const resolvedCount = historyItems.filter((i) => i.status === "resolved").length;
  const latestActivity = useMemo3(() => {
    const all = mode === "history" ? historyItems : activePool;
    if (all.length === 0) return null;
    return all.reduce(
      (latest, item) => Date.parse(item.last_seen_at) > Date.parse(latest.last_seen_at) ? item : latest
    ).last_seen_at;
  }, [mode, historyItems, activePool]);
  const severityCounts = useMemo3(() => {
    const counts = /* @__PURE__ */ new Map();
    for (const item of rawItems) {
      counts.set(item.severity, (counts.get(item.severity) ?? 0) + 1);
    }
    return ALL_SEVERITIES.filter((s) => (counts.get(s) ?? 0) > 0).map((s) => ({
      severity: s,
      count: counts.get(s) ?? 0
    }));
  }, [rawItems]);
  const domainCounts = useMemo3(() => {
    const counts = /* @__PURE__ */ new Map();
    for (const item of rawItems) {
      counts.set(item.domain, (counts.get(item.domain) ?? 0) + 1);
    }
    return ALL_DOMAINS.filter((d) => (counts.get(d) ?? 0) > 0).map((d) => ({
      domain: d,
      count: counts.get(d) ?? 0
    }));
  }, [rawItems]);
  const cachedSelected = useMemo3(
    () => selectedIncidentId ? rawItems.find((i) => i.incident_id === selectedIncidentId) ?? activePool.find((i) => i.incident_id === selectedIncidentId) ?? null : null,
    [selectedIncidentId, rawItems, activePool]
  );
  const resolvedDetailIncident = detailQuery.data?.incident ?? cachedSelected;
  const listError = mode === "active" ? activeQuery.error : historyQuery.error;
  const isListLoading = mode === "active" ? !useSharedActive && activeQuery.isPending && !activeQuery.data : historyQuery.isPending && !historyQuery.data;
  const handleRefresh = () => {
    if (mode === "active" && !useSharedActive) {
      void activeQuery.refetch();
    } else if (mode === "history") {
      void historyQuery.refetch();
    }
    if (selectedIncidentId) {
      void detailQuery.refetch();
    }
  };
  const handleReset = () => {
    setDomain("all");
    setSeverity("all");
    setStatus("all");
    setSearchText("");
  };
  return /* @__PURE__ */ jsxs27("div", { className: "sd-col sd-gap-4", children: [
    /* @__PURE__ */ jsxs27(BentoCard, { compact: true, ariaLabel: "Incident center overview", children: [
      /* @__PURE__ */ jsxs27("div", { className: "sd-row sd-between sd-wrap sd-gap-2", children: [
        /* @__PURE__ */ jsxs27("div", { className: "sd-col sd-gap-1", children: [
          /* @__PURE__ */ jsx31("h2", { className: "sd-heading-sm", children: "Incident Center" }),
          /* @__PURE__ */ jsx31("p", { className: "sd-body-sm", style: { margin: 0 }, children: "Correlated, deduplicated incidents managed by the deterministic sd-daemon IncidentEngine. Strictly read-only." })
        ] }),
        /* @__PURE__ */ jsx31(ActionButton, { intent: "secondary", size: "sm", onClick: handleRefresh, children: "Refresh Incidents" })
      ] }),
      /* @__PURE__ */ jsxs27("div", { className: "sd-grid-4", children: [
        /* @__PURE__ */ jsx31(MetricCard, { label: "Active Incidents", value: String(activeCount) }),
        /* @__PURE__ */ jsx31(
          MetricCard,
          {
            label: mode === "history" ? "History Returned" : "Matching View",
            value: String(filteredItems.length),
            subtext: `of ${rawItems.length} returned`
          }
        ),
        /* @__PURE__ */ jsx31(
          MetricCard,
          {
            label: "Resolved (History)",
            value: mode === "history" ? String(resolvedCount) : "Open History tab"
          }
        ),
        /* @__PURE__ */ jsx31(
          MetricCard,
          {
            label: "Recent Activity",
            value: latestActivity ? formatTimestampShort(latestActivity) : "None",
            mono: true
          }
        )
      ] }),
      severityCounts.length > 0 || domainCounts.length > 0 ? /* @__PURE__ */ jsxs27("div", { className: "sd-row sd-wrap sd-gap-3", style: { fontSize: "0.75rem" }, children: [
        severityCounts.length > 0 ? /* @__PURE__ */ jsxs27("div", { className: "sd-row sd-wrap sd-gap-2", children: [
          /* @__PURE__ */ jsx31("span", { className: "sd-text-tertiary", children: "By severity:" }),
          severityCounts.map(({ severity: sev, count }) => /* @__PURE__ */ jsxs27("span", { className: "sd-row sd-gap-1", children: [
            /* @__PURE__ */ jsx31(SeverityBadge, { severity: sev }),
            /* @__PURE__ */ jsx31("span", { className: "sd-mono sd-num sd-text-secondary", children: count })
          ] }, sev))
        ] }) : null,
        domainCounts.length > 0 ? /* @__PURE__ */ jsxs27("div", { className: "sd-row sd-wrap sd-gap-2", children: [
          /* @__PURE__ */ jsx31("span", { className: "sd-text-tertiary", children: "By domain:" }),
          domainCounts.map(({ domain: dom, count }) => /* @__PURE__ */ jsxs27(Badge12, { variant: "default", className: "sd-pill sd-pill--badge", children: [
            DOMAIN_META[dom].glyph,
            " ",
            DOMAIN_META[dom].label,
            ": ",
            count
          ] }, dom))
        ] }) : null
      ] }) : null
    ] }),
    /* @__PURE__ */ jsx31(
      IncidentFilters,
      {
        mode,
        domain,
        severity,
        status,
        limit,
        searchText,
        onModeChange: (next) => {
          setMode(next);
          if (next === "active") setStatus("all");
        },
        onDomainChange: setDomain,
        onSeverityChange: setSeverity,
        onStatusChange: setStatus,
        onLimitChange: setLimit,
        onSearchChange: setSearchText,
        onReset: handleReset
      }
    ),
    listError ? renderIncidentsError(listError, handleRefresh) : null,
    /* @__PURE__ */ jsxs27("div", { className: "sd-bento-grid-12", children: [
      /* @__PURE__ */ jsx31(
        "section",
        {
          "aria-label": mode === "active" ? "Active incidents list" : "Incident history list",
          className: `sd-col sd-gap-2 ${selectedIncidentId ? "sd-span-7" : "sd-span-12"}`,
          children: isListLoading ? /* @__PURE__ */ jsx31(
            StateBanner,
            {
              kind: "loading",
              title: `Loading ${mode === "active" ? "active incidents" : "incident history"}...`,
              message: "Querying bounded read-only incident records from sd-daemon."
            }
          ) : filteredItems.length === 0 ? /* @__PURE__ */ jsx31(
            StateBanner,
            {
              kind: "empty",
              title: mode === "active" ? "No active incidents match current filters" : "No historical incidents match current filters",
              message: rawItems.length === 0 ? "Informational conditions (such as Hermes Webapp TCP 9120 or threshold-controlled battery pause) are not promoted to incidents." : "Clear or relax the active filter criteria to view other incident records."
            }
          ) : filteredItems.map((inc) => /* @__PURE__ */ jsx31(
            IncidentCard,
            {
              incident: inc,
              selected: inc.incident_id === selectedIncidentId,
              onSelect: (id) => onSelectIncident(id === selectedIncidentId ? null : id)
            },
            inc.incident_id
          ))
        }
      ),
      selectedIncidentId ? /* @__PURE__ */ jsx31("div", { className: "sd-span-5", children: /* @__PURE__ */ jsx31(
        IncidentDetail,
        {
          incidentId: selectedIncidentId,
          incident: resolvedDetailIncident,
          domainAssessment: resolvedDetailIncident ? systemHealth?.domains[resolvedDetailIncident.domain] ?? null : null,
          isLoading: detailQuery.isPending,
          error: detailQuery.error,
          onClose: () => onSelectIncident(null),
          onOpenDomain,
          onOpenObservation
        }
      ) }) : null
    ] })
  ] });
}

// src/views/ObservationsView.tsx
import { useMemo as useMemo4, useState as useState3 } from "react";

// src/components/ObservationDetail.tsx
import { Badge as Badge13, StatusDot as StatusDot8 } from "@hermes/plugin-sdk";
import { Fragment as Fragment8, jsx as jsx32, jsxs as jsxs28 } from "react/jsx-runtime";
function ObservationDetail({
  observationId,
  observation,
  domainAssessment,
  relatedIncidents = [],
  isLoading,
  error,
  onClose,
  onOpenDomain,
  onOpenIncident
}) {
  if (error instanceof ApiClientError && error.kind === "not_found") {
    return /* @__PURE__ */ jsx32(DetailDrawer, { title: "Observation Not Found", subtitle: observationId, onClose, children: /* @__PURE__ */ jsx32(
      StateBanner,
      {
        kind: "empty",
        title: "Observation record is unavailable",
        message: `Observation '${observationId}' was not found in sd-daemon storage (it may have rotated out of the 24h retention window).`
      }
    ) });
  }
  if (error && !observation) {
    const isOffline = error instanceof ApiClientError && error.kind === "daemon_offline";
    return /* @__PURE__ */ jsx32(DetailDrawer, { title: "Observation Unavailable", subtitle: observationId, onClose, children: /* @__PURE__ */ jsx32(
      StateBanner,
      {
        kind: isOffline ? "daemon_offline" : "error",
        title: isOffline ? "System Details daemon is unreachable" : "Failed loading observation detail",
        message: error instanceof Error ? error.message : String(error)
      }
    ) });
  }
  if (isLoading && !observation) {
    return /* @__PURE__ */ jsx32(DetailDrawer, { title: "Loading observation...", subtitle: observationId, onClose, children: /* @__PURE__ */ jsx32(
      StateBanner,
      {
        kind: "loading",
        title: "Loading observation detail...",
        message: "Fetching normalized observation record from sd-daemon."
      }
    ) });
  }
  if (!observation) {
    return /* @__PURE__ */ jsx32(DetailDrawer, { title: "Observation Not Found", subtitle: observationId, onClose, children: /* @__PURE__ */ jsx32(
      StateBanner,
      {
        kind: "empty",
        title: "No observation data available",
        message: `Unable to display observation '${observationId}'.`
      }
    ) });
  }
  const domainMeta = DOMAIN_META[observation.domain];
  const fresh = deriveFreshnessPresentation(observation.freshness);
  const objVal = asObj(observation.value);
  const redactedEntries = objVal ? redactSensitiveEntries(objVal) : [];
  const sanitizedJson = JSON.stringify(sanitizeStructuredValue(observation.value), null, 2);
  return /* @__PURE__ */ jsxs28(
    DetailDrawer,
    {
      title: formatFeatureName(observation.feature),
      subtitle: `ID: ${observation.observation_id} \xB7 Feature: ${observation.feature}`,
      badges: /* @__PURE__ */ jsxs28(Fragment8, { children: [
        /* @__PURE__ */ jsxs28(Badge13, { variant: "default", className: "sd-pill sd-pill--badge", children: [
          domainMeta.glyph,
          " ",
          domainMeta.label
        ] }),
        /* @__PURE__ */ jsx32(
          AvailabilityBadge,
          {
            availability: observation.availability,
            reason: observation.availability_reason
          }
        ),
        /* @__PURE__ */ jsxs28("span", { title: fresh.detail, className: "sd-pill", children: [
          /* @__PURE__ */ jsx32(StatusDot8, { tone: fresh.tone }),
          /* @__PURE__ */ jsx32("span", { children: fresh.label })
        ] })
      ] }),
      onClose,
      children: [
        /* @__PURE__ */ jsxs28("div", { className: "sd-tile sd-pad-tile sd-col sd-gap-1", style: { gap: "6px" }, children: [
          /* @__PURE__ */ jsx32("span", { className: "sd-eyebrow", children: "Observed Value" }),
          /* @__PURE__ */ jsx32("span", { className: "sd-break sd-text-primary", style: { fontSize: "0.875rem", fontWeight: 600 }, children: summarizeObservationValue(observation) }),
          observation.availability_reason ? /* @__PURE__ */ jsxs28("p", { className: "sd-break sd-body-sm", style: { margin: 0, fontSize: "0.75rem" }, children: [
            "Availability note: ",
            observation.availability_reason
          ] }) : null,
          observation.availability === "permission_limited" ? /* @__PURE__ */ jsx32("p", { className: "sd-body-sm sd-text-tertiary", style: { margin: 0, fontSize: "0.75rem" }, children: "Permission-limited telemetry is unavailable under the unprivileged user daemon and is never interpreted as zero or negative." }) : null
        ] }),
        /* @__PURE__ */ jsxs28("div", { className: "sd-grid-2", children: [
          /* @__PURE__ */ jsx32(MetricCard, { label: "Type", value: observation.observation_type, mono: true }),
          /* @__PURE__ */ jsx32(MetricCard, { label: "Unit", value: observation.unit ?? "None", mono: true }),
          /* @__PURE__ */ jsx32(MetricCard, { label: "Confidence", value: observation.confidence, mono: true }),
          /* @__PURE__ */ jsx32(MetricCard, { label: "Collector", value: observation.source_collector, mono: true })
        ] }),
        redactedEntries.length > 0 ? /* @__PURE__ */ jsxs28("div", { className: "sd-tile sd-pad-tile sd-col sd-gap-2", children: [
          /* @__PURE__ */ jsx32("span", { className: "sd-eyebrow", children: "Structured Attributes (Sensitive Keys Redacted)" }),
          /* @__PURE__ */ jsx32("dl", { className: "sd-grid-2", style: { margin: 0 }, children: redactedEntries.map(([key, val]) => /* @__PURE__ */ jsxs28("div", { className: "sd-col sd-gap-1", children: [
            /* @__PURE__ */ jsx32("dt", { className: "sd-mono sd-text-tertiary", children: key }),
            /* @__PURE__ */ jsx32("dd", { className: "sd-text-primary sd-break", style: { margin: 0, fontSize: "0.75rem" }, children: val })
          ] }, key)) })
        ] }) : null,
        /* @__PURE__ */ jsxs28("div", { className: "sd-tile sd-pad-tile sd-grid-2", children: [
          /* @__PURE__ */ jsxs28("div", { className: "sd-col sd-gap-1", children: [
            /* @__PURE__ */ jsx32("span", { className: "sd-eyebrow", children: "Freshness & Timing" }),
            /* @__PURE__ */ jsxs28("span", { className: "sd-mono sd-text-secondary", children: [
              "Collected: ",
              formatTimestampShort(observation.collected_at)
            ] }),
            /* @__PURE__ */ jsxs28("span", { className: "sd-mono sd-text-secondary", children: [
              "Source time: ",
              formatTimestampShort(observation.source_timestamp)
            ] }),
            /* @__PURE__ */ jsxs28("span", { className: "sd-mono sd-text-secondary", children: [
              "Age: ",
              formatAgeSeconds(observation.freshness.age_seconds),
              " \xB7 Cadence:",
              " ",
              formatIntervalSeconds(observation.freshness.interval_seconds)
            ] }),
            /* @__PURE__ */ jsxs28("span", { className: "sd-mono sd-text-secondary", children: [
              "Duration: ",
              formatDurationMs(observation.freshness.last_duration_ms),
              " \xB7 Failures:",
              " ",
              observation.freshness.consecutive_failures
            ] })
          ] }),
          /* @__PURE__ */ jsxs28("div", { className: "sd-col sd-gap-1", children: [
            /* @__PURE__ */ jsx32("span", { className: "sd-eyebrow", children: "Provenance & Identity" }),
            /* @__PURE__ */ jsxs28("span", { className: "sd-mono sd-text-secondary sd-break", children: [
              "Source: ",
              observation.provenance
            ] }),
            /* @__PURE__ */ jsxs28("span", { className: "sd-mono sd-text-secondary sd-break", children: [
              "Fingerprint: ",
              observation.fingerprint
            ] }),
            /* @__PURE__ */ jsxs28("span", { className: "sd-mono sd-text-secondary sd-break", children: [
              "Correlation: ",
              observation.correlation_key ?? "None"
            ] }),
            /* @__PURE__ */ jsx32("div", { style: { paddingTop: "4px" }, children: /* @__PURE__ */ jsxs28(
              ActionButton,
              {
                intent: "secondary",
                size: "sm",
                onClick: () => onOpenDomain(observation.domain),
                children: [
                  "Open ",
                  domainMeta.label,
                  " Domain"
                ]
              }
            ) })
          ] })
        ] }),
        domainAssessment && domainAssessment.data_quality_notes.length > 0 ? /* @__PURE__ */ jsxs28("div", { className: "sd-tile sd-pad-tile sd-col sd-gap-1", children: [
          /* @__PURE__ */ jsx32("span", { className: "sd-text-primary", style: { fontSize: "0.75rem", fontWeight: 600 }, children: "Domain Data-Quality Notes" }),
          /* @__PURE__ */ jsx32("ul", { className: "sd-list", children: domainAssessment.data_quality_notes.map((note) => /* @__PURE__ */ jsx32("li", { children: note }, note)) })
        ] }) : null,
        relatedIncidents.length > 0 ? /* @__PURE__ */ jsxs28("div", { className: "sd-col sd-gap-2", children: [
          /* @__PURE__ */ jsxs28("span", { className: "sd-eyebrow", children: [
            "Related Incidents (",
            relatedIncidents.length,
            ")"
          ] }),
          /* @__PURE__ */ jsx32("div", { className: "sd-col sd-gap-2", children: relatedIncidents.map((inc) => /* @__PURE__ */ jsx32(
            "button",
            {
              type: "button",
              onClick: () => onOpenIncident(inc.incident_id),
              className: "sd-row-item",
              style: { padding: "10px 12px" },
              children: /* @__PURE__ */ jsxs28("div", { className: "sd-row sd-between sd-wrap sd-gap-2", children: [
                /* @__PURE__ */ jsxs28("div", { className: "sd-row sd-gap-2", children: [
                  /* @__PURE__ */ jsx32(SeverityBadge, { severity: inc.severity }),
                  /* @__PURE__ */ jsx32("span", { className: "sd-text-primary", style: { fontSize: "0.75rem", fontWeight: 600 }, children: inc.title })
                ] }),
                /* @__PURE__ */ jsx32("span", { className: "sd-mono sd-text-tertiary", children: inc.incident_id })
              ] })
            },
            inc.incident_id
          )) })
        ] }) : null,
        /* @__PURE__ */ jsxs28("details", { className: "sd-details", children: [
          /* @__PURE__ */ jsx32("summary", { children: "Sanitized Structured Value (JSON \u2014 Collapsed by Default)" }),
          /* @__PURE__ */ jsx32("pre", { className: "sd-pre", children: sanitizedJson })
        ] })
      ]
    }
  );
}

// src/components/ObservationTable.tsx
import { StatusDot as StatusDot9 } from "@hermes/plugin-sdk";
import { jsx as jsx33, jsxs as jsxs29 } from "react/jsx-runtime";
function ObservationTable({
  observations,
  selectedObservationId,
  onSelect
}) {
  return /* @__PURE__ */ jsx33("div", { className: "sd-col sd-gap-2", role: "list", "aria-label": "Normalized observations", children: observations.map((obs) => {
    const selected = obs.observation_id === selectedObservationId;
    const domainMeta = DOMAIN_META[obs.domain];
    const fresh = deriveFreshnessPresentation(obs.freshness);
    const ageText = obs.freshness.age_seconds !== null ? formatAgeSeconds(obs.freshness.age_seconds) : null;
    return /* @__PURE__ */ jsxs29(
      "button",
      {
        type: "button",
        role: "listitem",
        "aria-pressed": selected,
        onClick: () => onSelect(obs.observation_id),
        className: "sd-row-item",
        children: [
          /* @__PURE__ */ jsxs29("div", { className: "sd-row sd-between sd-wrap sd-gap-2", children: [
            /* @__PURE__ */ jsxs29("div", { className: "sd-row sd-wrap sd-flex-1 sd-gap-2", children: [
              /* @__PURE__ */ jsx33("span", { className: "sd-text-primary", style: { fontSize: "0.8125rem", fontWeight: 600 }, children: formatFeatureName(obs.feature) }),
              /* @__PURE__ */ jsxs29("span", { className: "sd-pill", children: [
                /* @__PURE__ */ jsx33(DomainIcon, { domain: obs.domain, size: 11 }),
                /* @__PURE__ */ jsx33("span", { children: domainMeta.label })
              ] }),
              /* @__PURE__ */ jsx33("span", { className: "sd-break sd-mono sd-text-tertiary", style: { fontSize: "0.7rem" }, children: obs.feature })
            ] }),
            /* @__PURE__ */ jsxs29("div", { className: "sd-row sd-wrap sd-gap-2", children: [
              /* @__PURE__ */ jsx33(
                AvailabilityBadge,
                {
                  availability: obs.availability,
                  reason: obs.availability_reason
                }
              ),
              /* @__PURE__ */ jsxs29(
                "span",
                {
                  title: fresh.detail,
                  className: "sd-row sd-num sd-text-secondary",
                  style: { fontSize: "0.75rem", gap: "6px" },
                  children: [
                    /* @__PURE__ */ jsx33(StatusDot9, { tone: fresh.tone }),
                    /* @__PURE__ */ jsx33("span", { children: ageText ? `${fresh.label} \xB7 ${ageText}` : fresh.label })
                  ]
                }
              )
            ] })
          ] }),
          /* @__PURE__ */ jsxs29("div", { className: "sd-row sd-between sd-wrap sd-gap-2", style: { fontSize: "0.75rem" }, children: [
            /* @__PURE__ */ jsxs29("span", { className: "sd-break sd-text-primary", style: { fontWeight: 500 }, children: [
              summarizeObservationValue(obs),
              obs.unit && typeof obs.value !== "number" ? ` (${obs.unit})` : ""
            ] }),
            /* @__PURE__ */ jsxs29("span", { className: "sd-mono sd-text-tertiary", style: { fontSize: "0.7rem" }, children: [
              "confidence=",
              obs.confidence
            ] })
          ] }),
          /* @__PURE__ */ jsxs29("div", { className: "sd-row sd-between sd-wrap sd-gap-2 sd-mono sd-text-tertiary", style: { fontSize: "0.7rem" }, children: [
            /* @__PURE__ */ jsxs29("span", { className: "sd-break", children: [
              "collector=",
              obs.source_collector,
              " \xB7 ",
              obs.provenance
            ] }),
            /* @__PURE__ */ jsx33("span", { children: formatTimestampShort(obs.collected_at) })
          ] })
        ]
      },
      obs.observation_id
    );
  }) });
}

// src/views/ObservationsView.tsx
import { jsx as jsx34, jsxs as jsxs30 } from "react/jsx-runtime";
var OBSERVATION_LIMITS = [50, 100, 200, 500];
function filterObservationsClientSide(items, availability, freshness, searchText) {
  const q = searchText.trim().toLowerCase();
  return items.filter((obs) => {
    if (availability !== "all" && obs.availability !== availability) {
      return false;
    }
    if (freshness !== "all" && deriveFreshnessPresentation(obs.freshness).state !== freshness) {
      return false;
    }
    if (q) {
      const summary = summarizeObservationValue(obs).toLowerCase();
      const label = formatFeatureName(obs.feature).toLowerCase();
      const hit = obs.feature.toLowerCase().includes(q) || label.includes(q) || obs.source_collector.toLowerCase().includes(q) || obs.provenance.toLowerCase().includes(q) || obs.observation_id.toLowerCase().includes(q) || (obs.correlation_key?.toLowerCase().includes(q) ?? false) || summary.includes(q);
      if (!hit) return false;
    }
    return true;
  });
}
function ObservationsView({
  ctx,
  systemHealth,
  activeIncidents,
  domainFilter,
  selectedObservationId,
  onDomainFilterChange,
  onSelectObservation,
  onOpenDomain,
  onOpenIncident
}) {
  const [featureFilter, setFeatureFilter] = useState3("");
  const [availabilityFilter, setAvailabilityFilter] = useState3("all");
  const [freshnessFilter, setFreshnessFilter] = useState3("all");
  const [limit, setLimit] = useState3(100);
  const [searchText, setSearchText] = useState3("");
  const obsQuery = useObservationsQuery(
    ctx,
    {
      domain: domainFilter === "all" ? void 0 : domainFilter,
      feature: featureFilter.trim() || void 0,
      limit
    },
    true
  );
  const detailQuery = useObservationDetailQuery(ctx, selectedObservationId, true);
  const rawItems = obsQuery.data?.items ?? [];
  const filteredItems = useMemo4(
    () => filterObservationsClientSide(rawItems, availabilityFilter, freshnessFilter, searchText),
    [rawItems, availabilityFilter, freshnessFilter, searchText]
  );
  const permissionLimitedCount = useMemo4(
    () => rawItems.filter((o) => o.availability === "permission_limited").length,
    [rawItems]
  );
  const staleCount = useMemo4(
    () => rawItems.filter((o) => o.freshness.stale).length,
    [rawItems]
  );
  const cachedSelected = useMemo4(
    () => selectedObservationId ? rawItems.find((o) => o.observation_id === selectedObservationId) ?? null : null,
    [selectedObservationId, rawItems]
  );
  const resolvedObservation = detailQuery.data?.observation ?? cachedSelected;
  const relatedIncidents = useMemo4(() => {
    if (!resolvedObservation) return [];
    return activeIncidents.filter(
      (inc) => inc.observation_ids.includes(resolvedObservation.observation_id) || resolvedObservation.correlation_key !== null && inc.correlation_key === resolvedObservation.correlation_key
    );
  }, [resolvedObservation, activeIncidents]);
  const selects = [
    {
      id: "sd-obs-domain",
      label: "Domain (Server)",
      value: domainFilter,
      options: [
        { value: "all", label: "All domains" },
        ...ALL_DOMAINS.map((d) => ({ value: d, label: DOMAIN_META[d].label }))
      ],
      onChange: (v) => onDomainFilterChange(v === "all" ? "all" : v)
    },
    {
      id: "sd-obs-availability",
      label: "Availability",
      value: availabilityFilter,
      options: [
        { value: "all", label: "All states" },
        ...ALL_FEATURE_AVAILABILITIES.map((a) => ({
          value: a,
          label: a.replaceAll("_", " ")
        }))
      ],
      onChange: (v) => setAvailabilityFilter(v === "all" ? "all" : v)
    },
    {
      id: "sd-obs-freshness",
      label: "Freshness",
      value: freshnessFilter,
      options: [
        { value: "all", label: "All freshness" },
        { value: "fresh", label: "Fresh" },
        { value: "aging", label: "Aging (UI)" },
        { value: "stale", label: "Stale" },
        { value: "unavailable", label: "Unavailable" },
        { value: "unknown", label: "Unknown" }
      ],
      onChange: (v) => setFreshnessFilter(v === "all" ? "all" : v)
    },
    {
      id: "sd-obs-limit",
      label: "Limit",
      value: String(limit),
      options: OBSERVATION_LIMITS.map((n) => ({ value: String(n), label: `${n} max` })),
      onChange: (v) => setLimit(Number(v) || 100)
    }
  ];
  const hasActiveFilters = domainFilter !== "all" || featureFilter.trim().length > 0 || availabilityFilter !== "all" || freshnessFilter !== "all" || searchText.trim().length > 0;
  const handleReset = () => {
    onDomainFilterChange("all");
    setFeatureFilter("");
    setAvailabilityFilter("all");
    setFreshnessFilter("all");
    setSearchText("");
  };
  const handleRefresh = () => {
    void obsQuery.refetch();
    if (selectedObservationId) {
      void detailQuery.refetch();
    }
  };
  return /* @__PURE__ */ jsxs30("div", { className: "sd-col sd-gap-4", children: [
    /* @__PURE__ */ jsxs30(BentoCard, { compact: true, ariaLabel: "Observation explorer overview", children: [
      /* @__PURE__ */ jsxs30("div", { className: "sd-row sd-between sd-wrap sd-gap-2", children: [
        /* @__PURE__ */ jsxs30("div", { className: "sd-col sd-gap-1", children: [
          /* @__PURE__ */ jsx34("h2", { className: "sd-heading-sm", children: "Observation Explorer" }),
          /* @__PURE__ */ jsx34("p", { className: "sd-body-sm", style: { margin: 0 }, children: "Normalized read-only telemetry across all six domains. Missing, null, and permission-limited values are preserved honestly and never coerced to zero." })
        ] }),
        /* @__PURE__ */ jsx34(ActionButton, { intent: "secondary", size: "sm", onClick: handleRefresh, children: "Refresh Observations" })
      ] }),
      /* @__PURE__ */ jsxs30("div", { className: "sd-grid-4", children: [
        /* @__PURE__ */ jsx34(
          MetricCard,
          {
            label: "Matching",
            value: String(filteredItems.length),
            subtext: `of ${rawItems.length} returned`
          }
        ),
        /* @__PURE__ */ jsx34(MetricCard, { label: "Permission-Limited", value: String(permissionLimitedCount) }),
        /* @__PURE__ */ jsx34(MetricCard, { label: "Stale", value: String(staleCount) }),
        /* @__PURE__ */ jsx34(MetricCard, { label: "Bounded Limit", value: `${limit} max`, mono: true })
      ] })
    ] }),
    /* @__PURE__ */ jsx34(
      FilterBar,
      {
        ariaLabel: "Filter observations",
        selects,
        searchValue: searchText,
        searchPlaceholder: "Search feature, collector, provenance, value...",
        onSearchChange: setSearchText,
        hasActiveFilters,
        onReset: handleReset,
        trailing: /* @__PURE__ */ jsxs30(
          "label",
          {
            htmlFor: "sd-obs-feature",
            className: "sd-col sd-gap-1",
            style: { minWidth: "160px" },
            children: [
              /* @__PURE__ */ jsx34("span", { className: "sd-eyebrow", style: { fontSize: "0.6875rem" }, children: "Exact Feature (Server)" }),
              /* @__PURE__ */ jsx34(
                "input",
                {
                  id: "sd-obs-feature",
                  type: "text",
                  maxLength: 128,
                  value: featureFilter,
                  placeholder: "e.g. battery_charge",
                  onChange: (e) => setFeatureFilter(e.target.value),
                  className: "sd-control sd-mono"
                }
              )
            ]
          }
        )
      }
    ),
    obsQuery.error ? /* @__PURE__ */ jsx34(
      StateBanner,
      {
        kind: obsQuery.error instanceof ApiClientError && obsQuery.error.kind === "daemon_offline" ? "daemon_offline" : "error",
        title: obsQuery.error instanceof ApiClientError && obsQuery.error.kind === "daemon_offline" ? "System Details daemon is unreachable" : "Failed loading observations",
        message: obsQuery.error instanceof Error ? obsQuery.error.message : String(obsQuery.error),
        actionLabel: "Retry",
        onAction: handleRefresh
      }
    ) : null,
    /* @__PURE__ */ jsxs30("div", { className: "sd-bento-grid-12", children: [
      /* @__PURE__ */ jsx34(
        "section",
        {
          "aria-label": "Normalized observation results",
          className: `sd-col sd-gap-2 ${selectedObservationId ? "sd-span-7" : "sd-span-12"}`,
          children: obsQuery.isPending && !obsQuery.data ? /* @__PURE__ */ jsx34(
            StateBanner,
            {
              kind: "loading",
              title: "Loading normalized observations...",
              message: "Querying bounded read-only observations from sd-daemon."
            }
          ) : filteredItems.length === 0 ? /* @__PURE__ */ jsx34(
            StateBanner,
            {
              kind: "empty",
              title: "No observations match current filters",
              message: rawItems.length === 0 ? "No observations were returned for the selected server domain/feature filter." : "Relax availability, freshness, or text filters to inspect other observations."
            }
          ) : /* @__PURE__ */ jsx34(
            ObservationTable,
            {
              observations: filteredItems,
              selectedObservationId,
              onSelect: (id) => onSelectObservation(id === selectedObservationId ? null : id)
            }
          )
        }
      ),
      selectedObservationId ? /* @__PURE__ */ jsx34("div", { className: "sd-span-5", children: /* @__PURE__ */ jsx34(
        ObservationDetail,
        {
          observationId: selectedObservationId,
          observation: resolvedObservation,
          domainAssessment: resolvedObservation ? systemHealth?.domains[resolvedObservation.domain] ?? null : null,
          relatedIncidents,
          isLoading: detailQuery.isPending,
          error: detailQuery.error,
          onClose: () => onSelectObservation(null),
          onOpenDomain,
          onOpenIncident
        }
      ) }) : null
    ] })
  ] });
}

// src/views/OverviewView.tsx
import { Badge as Badge14 } from "@hermes/plugin-sdk";

// src/components/SkeletonBento.tsx
import { jsx as jsx35, jsxs as jsxs31 } from "react/jsx-runtime";
function SkeletonBento({ label = "Loading system details telemetry..." }) {
  return /* @__PURE__ */ jsxs31("div", { role: "status", "aria-label": label, className: "sd-col sd-gap-4", children: [
    /* @__PURE__ */ jsxs31("div", { className: "sd-bento-grid-12", children: [
      /* @__PURE__ */ jsx35(BentoCard, { variant: "elevated", className: "sd-span-8", children: /* @__PURE__ */ jsxs31("div", { className: "sd-col sd-gap-3", children: [
        /* @__PURE__ */ jsx35("div", { className: "sd-skeleton-bar", style: { width: "180px", height: "16px" } }),
        /* @__PURE__ */ jsx35("div", { className: "sd-skeleton-bar", style: { width: "72%", height: "22px" } }),
        /* @__PURE__ */ jsxs31("div", { className: "sd-grid-3", style: { marginTop: "8px" }, children: [
          /* @__PURE__ */ jsx35("div", { className: "sd-skeleton-bar", style: { height: "58px" } }),
          /* @__PURE__ */ jsx35("div", { className: "sd-skeleton-bar", style: { height: "58px" } }),
          /* @__PURE__ */ jsx35("div", { className: "sd-skeleton-bar", style: { height: "58px" } })
        ] })
      ] }) }),
      /* @__PURE__ */ jsx35(BentoCard, { className: "sd-span-4", children: /* @__PURE__ */ jsxs31("div", { className: "sd-col sd-gap-3", children: [
        /* @__PURE__ */ jsx35("div", { className: "sd-skeleton-bar", style: { width: "140px", height: "16px" } }),
        /* @__PURE__ */ jsx35("div", { className: "sd-skeleton-bar", style: { height: "74px" } }),
        /* @__PURE__ */ jsx35("div", { className: "sd-skeleton-bar", style: { width: "60%", height: "14px" } })
      ] }) })
    ] }),
    /* @__PURE__ */ jsx35("div", { className: "sd-grid-3", children: [0, 1, 2, 3, 4, 5].map((i) => /* @__PURE__ */ jsx35(BentoCard, { compact: true, children: /* @__PURE__ */ jsxs31("div", { className: "sd-col sd-gap-2", children: [
      /* @__PURE__ */ jsx35("div", { className: "sd-skeleton-bar", style: { width: "110px", height: "16px" } }),
      /* @__PURE__ */ jsx35("div", { className: "sd-skeleton-bar", style: { width: "88%", height: "14px" } }),
      /* @__PURE__ */ jsx35("div", { className: "sd-skeleton-bar", style: { width: "50%", height: "12px" } })
    ] }) }, i)) })
  ] });
}

// src/components/SystemHealthMatrix.tsx
import { jsx as jsx36, jsxs as jsxs32 } from "react/jsx-runtime";
function SystemHealthMatrix({ systemHealth, onSelectDomain }) {
  const counts = ALL_DOMAINS.reduce(
    (acc, d) => {
      const sev = systemHealth.domains[d]?.severity ?? "unknown";
      acc[sev] = (acc[sev] ?? 0) + 1;
      return acc;
    },
    {}
  );
  return /* @__PURE__ */ jsxs32("div", { className: "sd-col sd-gap-2", style: { gap: "10px" }, "aria-label": "Domain health matrix", children: [
    /* @__PURE__ */ jsx36(
      "div",
      {
        className: "sd-matrix-grid",
        role: "group",
        "aria-label": "Six domain health segments",
        children: ALL_DOMAINS.map((domain) => {
          const assessment = systemHealth.domains[domain];
          const sev = assessment?.severity ?? "unknown";
          const vars = SEVERITY_CSS_VARS[sev];
          const sevMeta = getSeverityMeta(sev);
          return /* @__PURE__ */ jsxs32(
            "button",
            {
              type: "button",
              onClick: () => onSelectDomain(domain),
              title: `${DOMAIN_META[domain].label}: ${sevMeta.label} \u2014 ${assessment?.summary ?? ""}`,
              "aria-label": `${DOMAIN_META[domain].label} health: ${sevMeta.label}`,
              className: "sd-matrix-seg",
              children: [
                /* @__PURE__ */ jsx36(
                  "div",
                  {
                    "aria-hidden": "true",
                    style: {
                      height: "5px",
                      width: "100%",
                      borderRadius: "var(--sd-radius-pill)",
                      background: vars.color
                    }
                  }
                ),
                /* @__PURE__ */ jsxs32("div", { className: "sd-row sd-gap-1", style: { gap: "6px" }, children: [
                  /* @__PURE__ */ jsx36(DomainIcon, { domain, size: 13, className: "sd-text-tertiary" }),
                  /* @__PURE__ */ jsx36(
                    "span",
                    {
                      className: "sd-text-primary",
                      style: {
                        fontSize: "0.72rem",
                        fontWeight: 600,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap"
                      },
                      children: DOMAIN_META[domain].label
                    }
                  )
                ] }),
                /* @__PURE__ */ jsx36("span", { style: { fontSize: "0.6875rem", fontWeight: 500, color: vars.text }, children: sevMeta.label })
              ]
            },
            domain
          );
        })
      }
    ),
    /* @__PURE__ */ jsx36("div", { className: "sd-row sd-wrap sd-gap-3 sd-text-tertiary", style: { fontSize: "0.72rem" }, children: ["healthy", "attention", "warning", "critical", "info", "unknown"].filter((s) => (counts[s] ?? 0) > 0).map((s) => /* @__PURE__ */ jsxs32(
      "span",
      {
        className: "sd-row sd-num",
        style: { gap: "6px", display: "inline-flex" },
        children: [
          /* @__PURE__ */ jsx36(
            "span",
            {
              "aria-hidden": "true",
              style: {
                display: "inline-block",
                width: "8px",
                height: "8px",
                borderRadius: "50%",
                background: SEVERITY_CSS_VARS[s].color
              }
            }
          ),
          /* @__PURE__ */ jsxs32("span", { children: [
            counts[s],
            " ",
            getSeverityMeta(s).label
          ] })
        ]
      },
      s
    )) })
  ] });
}

// src/views/OverviewView.tsx
import { Fragment as Fragment9, jsx as jsx37, jsxs as jsxs33 } from "react/jsx-runtime";
function renderErrorBanner(error, onRetry) {
  if (error instanceof ApiClientError) {
    if (error.kind === "daemon_offline") {
      return /* @__PURE__ */ jsx37(
        StateBanner,
        {
          kind: "daemon_offline",
          title: "System Details daemon is offline",
          message: "Start sd-daemon.service (`systemctl --user start sd-daemon.service`) to enable live read-only telemetry. All seven sd_* tools and UI views stay safely read-only.",
          actionLabel: "Retry",
          onAction: onRetry
        }
      );
    }
    if (error.kind === "malformed_response") {
      return /* @__PURE__ */ jsx37(
        StateBanner,
        {
          kind: "error",
          title: "Unexpected daemon response",
          message: `Contract validation failed on ${error.endpoint}: ${error.message}`,
          actionLabel: "Retry",
          onAction: onRetry
        }
      );
    }
  }
  return /* @__PURE__ */ jsx37(
    StateBanner,
    {
      kind: "error",
      title: "Failed to load System Details telemetry",
      message: error instanceof Error ? error.message : String(error),
      actionLabel: "Retry",
      onAction: onRetry
    }
  );
}
function OverviewView({
  systemHealth,
  overview,
  capabilitiesFreshness,
  activeIncidents,
  liveEvents,
  gatewayState,
  isLoading,
  error,
  onRetry,
  onSelectDomain,
  onOpenIncidents,
  onOpenCollectors,
  onSelectIncident
}) {
  if (error && !systemHealth && !overview) {
    return /* @__PURE__ */ jsx37("div", { className: "sd-col sd-gap-4", children: renderErrorBanner(error, onRetry) });
  }
  if (isLoading && !systemHealth && !overview) {
    return /* @__PURE__ */ jsxs33("div", { className: "sd-col sd-gap-4", children: [
      /* @__PURE__ */ jsx37(
        StateBanner,
        {
          kind: "loading",
          title: "Loading System Details telemetry...",
          message: "Querying cached read-only assessments from sd-daemon via Hermes Gateway."
        }
      ),
      /* @__PURE__ */ jsx37(SkeletonBento, {})
    ] });
  }
  const collectors = capabilitiesFreshness?.collectors ?? [];
  const collectorByName = /* @__PURE__ */ new Map();
  for (const item of collectors) {
    collectorByName.set(item.collector, item);
  }
  const staleCollectors = collectors.filter((c) => c.freshness?.stale === true);
  const degradedCollectors = collectors.filter((c) => c.capability.status !== "available");
  const availableCollectors = collectors.filter((c) => c.capability.status === "available").length;
  const totalLiveEvents = liveEvents.socketCount + liveEvents.eventBusCount;
  const hostMetrics = overview?.host_metrics ?? null;
  const memUsedBytes = hostMetrics?.mem_total_bytes !== null && hostMetrics?.mem_total_bytes !== void 0 && hostMetrics?.mem_available_bytes !== null && hostMetrics?.mem_available_bytes !== void 0 ? Math.max(0, hostMetrics.mem_total_bytes - hostMetrics.mem_available_bytes) : null;
  const incidentItems = activeIncidents?.items ?? [];
  const incidentsByDomain = /* @__PURE__ */ new Map();
  for (const inc of incidentItems) {
    incidentsByDomain.set(inc.domain, (incidentsByDomain.get(inc.domain) ?? 0) + 1);
  }
  const overallSeverity = systemHealth?.overall_severity ?? "unknown";
  const overallVars = SEVERITY_CSS_VARS[overallSeverity];
  return /* @__PURE__ */ jsxs33("div", { className: "sd-col sd-gap-5", children: [
    error ? renderErrorBanner(error, onRetry) : null,
    staleCollectors.length > 0 ? /* @__PURE__ */ jsx37(
      StateBanner,
      {
        kind: "stale",
        title: `${staleCollectors.length} collector(s) reporting stale telemetry`,
        message: `Stale collectors: ${staleCollectors.map((c) => c.collector).join(", ")}.`,
        actionLabel: "Inspect Collectors",
        onAction: onOpenCollectors
      }
    ) : null,
    /* @__PURE__ */ jsxs33("div", { className: "sd-bento-grid-12", children: [
      /* @__PURE__ */ jsxs33(
        BentoCard,
        {
          variant: "elevated",
          ariaLabel: "Overall system health",
          className: "sd-span-8",
          style: { borderTop: `2.5px solid ${overallVars.color}` },
          children: [
            /* @__PURE__ */ jsxs33("div", { className: "sd-col sd-gap-3", children: [
              /* @__PURE__ */ jsxs33("div", { className: "sd-row sd-between sd-wrap sd-gap-2", children: [
                /* @__PURE__ */ jsxs33("div", { className: "sd-row sd-wrap sd-gap-2", children: [
                  /* @__PURE__ */ jsx37("span", { className: "sd-eyebrow", children: "System Health" }),
                  /* @__PURE__ */ jsx37(SeverityBadge, { severity: overallSeverity }),
                  /* @__PURE__ */ jsx37(
                    AvailabilityBadge,
                    {
                      availability: degradedCollectors.length > 0 ? "degraded" : systemHealth ? "available" : "unknown"
                    }
                  )
                ] }),
                /* @__PURE__ */ jsx37(
                  FreshnessBadge,
                  {
                    stale: staleCollectors.length > 0 ? true : systemHealth ? false : null,
                    timestamp: systemHealth?.evaluated_at ?? overview?.generated_at
                  }
                )
              ] }),
              /* @__PURE__ */ jsx37(
                "p",
                {
                  className: "sd-break sd-heading-md",
                  style: { margin: 0, fontWeight: 500, lineHeight: 1.45 },
                  children: systemHealth?.summary ?? "Waiting for initial deterministic health assessment."
                }
              ),
              /* @__PURE__ */ jsxs33("div", { className: "sd-row sd-wrap sd-gap-3 sd-text-tertiary", style: { fontSize: "0.75rem" }, children: [
                /* @__PURE__ */ jsxs33("span", { children: [
                  "Confidence: ",
                  systemHealth?.confidence ?? "unknown"
                ] }),
                /* @__PURE__ */ jsx37("span", { children: "\xB7" }),
                /* @__PURE__ */ jsxs33("span", { className: "sd-num", children: [
                  "Active incidents: ",
                  systemHealth?.active_incident_count ?? incidentItems.length
                ] }),
                /* @__PURE__ */ jsx37("span", { children: "\xB7" }),
                /* @__PURE__ */ jsxs33("span", { children: [
                  "PSI thresholds: ",
                  systemHealth?.psi_thresholds_enabled ? "enabled" : "disabled"
                ] })
              ] })
            ] }),
            systemHealth ? /* @__PURE__ */ jsx37(SystemHealthMatrix, { systemHealth, onSelectDomain }) : null
          ]
        }
      ),
      /* @__PURE__ */ jsxs33(BentoCard, { ariaLabel: "Daemon and gateway telemetry status", className: "sd-span-4", children: [
        /* @__PURE__ */ jsxs33("div", { className: "sd-col sd-gap-3", children: [
          /* @__PURE__ */ jsxs33("div", { className: "sd-row sd-between sd-gap-2", children: [
            /* @__PURE__ */ jsx37("span", { className: "sd-eyebrow", children: "Telemetry & Daemon Status" }),
            /* @__PURE__ */ jsx37(
              AvailabilityBadge,
              {
                availability: overview ? "available" : error ? "unavailable" : "unknown"
              }
            )
          ] }),
          overview ? /* @__PURE__ */ jsxs33("div", { className: "sd-tile sd-pad-inset sd-col sd-gap-1 sd-mono sd-num sd-text-secondary", children: [
            /* @__PURE__ */ jsxs33("span", { className: "sd-text-primary", style: { fontWeight: 600 }, children: [
              "sd-daemon v",
              overview.daemon.daemon_version,
              " \xB7 PID ",
              overview.daemon.pid
            ] }),
            /* @__PURE__ */ jsxs33("span", { children: [
              "SQLite v",
              overview.daemon.db_schema_version,
              " (",
              overview.daemon.db_wal_mode ? "WAL" : "std",
              ") \xB7 D-Bus",
              " ",
              overview.daemon.dbus_registered ? "on" : "off"
            ] }),
            collectors.length > 0 ? /* @__PURE__ */ jsxs33("span", { children: [
              "Collectors: ",
              availableCollectors,
              "/",
              collectors.length,
              " available"
            ] }) : null
          ] }) : null,
          /* @__PURE__ */ jsxs33("div", { className: "sd-break sd-mono sd-num sd-text-tertiary", style: { fontSize: "0.7rem" }, children: [
            "Gateway heartbeats: ",
            totalLiveEvents,
            " (ws=",
            liveEvents.socketCount,
            ", bus=",
            liveEvents.eventBusCount,
            ", seq=",
            liveEvents.lastSeq ?? "-",
            ") \xB7 Gateway:",
            " ",
            String(gatewayState ?? "unknown")
          ] }),
          /* @__PURE__ */ jsx37("p", { className: "sd-body-sm sd-text-tertiary", style: { margin: 0, fontSize: "0.75rem" }, children: "Gateway WebSocket ticks confirm plugin liveness only; domain telemetry refreshes on backend-aligned REST polling tiers without triggering collectors." })
        ] }),
        /* @__PURE__ */ jsx37("div", { className: "sd-row sd-end", children: /* @__PURE__ */ jsx37(ActionButton, { intent: "secondary", size: "sm", onClick: onOpenCollectors, children: "Inspect Collectors" }) })
      ] })
    ] }),
    systemHealth ? /* @__PURE__ */ jsxs33("section", { "aria-label": "Domain health summaries", className: "sd-col sd-gap-3", children: [
      /* @__PURE__ */ jsxs33("div", { className: "sd-row sd-between sd-wrap sd-gap-2", children: [
        /* @__PURE__ */ jsx37("h2", { className: "sd-eyebrow", style: { margin: 0 }, children: "Intelligence Domains" }),
        /* @__PURE__ */ jsx37("span", { className: "sd-body-sm sd-text-tertiary", style: { fontSize: "0.75rem" }, children: "Select any domain to open its dedicated view" })
      ] }),
      /* @__PURE__ */ jsx37("div", { className: "sd-grid-3", children: ALL_DOMAINS.map((domain) => {
        const meta = DOMAIN_META[domain];
        const assessment = systemHealth.domains[domain];
        const sevVars = SEVERITY_CSS_VARS[assessment.severity];
        const colInfo = collectorByName.get(domain);
        const domIncidents = incidentsByDomain.get(domain) ?? 0;
        const unavailCount = colInfo?.capability.unavailable_features.length ?? 0;
        return /* @__PURE__ */ jsxs33(
          BentoCard,
          {
            as: "button",
            compact: true,
            interactive: true,
            onClick: () => onSelectDomain(domain),
            style: { borderLeft: `3px solid ${sevVars.color}` },
            children: [
              /* @__PURE__ */ jsxs33("div", { className: "sd-row sd-between sd-gap-2", children: [
                /* @__PURE__ */ jsxs33("span", { className: "sd-row sd-gap-2 sd-heading-sm", children: [
                  /* @__PURE__ */ jsx37(
                    "span",
                    {
                      className: "sd-icon-badge",
                      style: {
                        background: sevVars.soft,
                        borderColor: sevVars.border,
                        color: sevVars.text
                      },
                      children: /* @__PURE__ */ jsx37(DomainIcon, { domain, size: 15 })
                    }
                  ),
                  /* @__PURE__ */ jsx37("span", { children: meta.label })
                ] }),
                /* @__PURE__ */ jsxs33("div", { className: "sd-row sd-gap-2", children: [
                  /* @__PURE__ */ jsx37(SeverityBadge, { severity: assessment.severity }),
                  /* @__PURE__ */ jsx37("span", { className: "sd-circle-arrow", "aria-hidden": "true", children: /* @__PURE__ */ jsx37(UiIcon, { name: "arrow-up-right", size: 14 }) })
                ] })
              ] }),
              /* @__PURE__ */ jsx37("p", { className: "sd-break sd-body-sm", style: { margin: 0 }, children: assessment.summary }),
              /* @__PURE__ */ jsxs33(
                "div",
                {
                  className: "sd-row sd-between sd-wrap sd-gap-2 sd-text-tertiary",
                  style: { marginTop: "auto", paddingTop: "4px", fontSize: "0.72rem" },
                  children: [
                    /* @__PURE__ */ jsxs33("span", { className: "sd-num", children: [
                      assessment.observation_count,
                      " obs",
                      domIncidents > 0 ? ` \xB7 ${domIncidents} inc` : "",
                      unavailCount > 0 ? ` \xB7 ${unavailCount} limited` : ""
                    ] }),
                    /* @__PURE__ */ jsx37(
                      FreshnessBadge,
                      {
                        stale: assessment.stale || colInfo?.freshness?.stale === true,
                        ageSeconds: colInfo?.freshness?.age_seconds ?? null,
                        timestamp: assessment.evaluated_at
                      }
                    )
                  ]
                }
              )
            ]
          },
          domain
        );
      }) })
    ] }) : null,
    /* @__PURE__ */ jsxs33("div", { className: "sd-bento-grid-12", children: [
      /* @__PURE__ */ jsxs33(BentoCard, { compact: true, ariaLabel: "Host vitals", className: "sd-span-6", children: [
        /* @__PURE__ */ jsxs33("div", { className: "sd-row sd-between sd-wrap sd-gap-2", children: [
          /* @__PURE__ */ jsx37("span", { className: "sd-eyebrow", children: "Host & System Vitals" }),
          /* @__PURE__ */ jsxs33("div", { className: "sd-row sd-gap-2 sd-mono sd-text-tertiary", style: { fontSize: "0.7rem" }, children: [
            /* @__PURE__ */ jsx37("span", { children: hostMetrics?.hostname ?? "Unknown host" }),
            hostMetrics?.uptime_seconds !== null && hostMetrics?.uptime_seconds !== void 0 ? /* @__PURE__ */ jsxs33(Fragment9, { children: [
              /* @__PURE__ */ jsx37("span", { children: "\xB7" }),
              /* @__PURE__ */ jsxs33("span", { children: [
                "Up ",
                formatUptime(hostMetrics.uptime_seconds)
              ] })
            ] }) : null
          ] })
        ] }),
        hostMetrics ? /* @__PURE__ */ jsxs33(Fragment9, { children: [
          /* @__PURE__ */ jsxs33("div", { className: "sd-break sd-body-sm", style: { fontSize: "0.75rem" }, children: [
            hostMetrics.os_pretty_name ?? "Linux",
            " \xB7 kernel",
            " ",
            /* @__PURE__ */ jsx37("span", { className: "sd-mono", children: hostMetrics.kernel_release ?? "unknown" })
          ] }),
          hostMetrics.cpu_usage_percent !== null ? /* @__PURE__ */ jsx37(ProgressBar, { label: "CPU Utilization", value: hostMetrics.cpu_usage_percent }) : /* @__PURE__ */ jsx37("div", { className: "sd-body-sm sd-text-tertiary", children: "CPU utilization: unavailable" }),
          hostMetrics.mem_used_percent !== null ? /* @__PURE__ */ jsx37(
            ProgressBar,
            {
              label: "Memory Utilization",
              value: hostMetrics.mem_used_percent,
              valueText: `${hostMetrics.mem_used_percent.toFixed(1)}% (${formatBytes(memUsedBytes)} used / ${formatBytes(hostMetrics.mem_available_bytes)} free)`
            }
          ) : /* @__PURE__ */ jsx37("div", { className: "sd-body-sm sd-text-tertiary", children: "Memory utilization: unavailable" }),
          hostMetrics.load_avg_1m !== null ? /* @__PURE__ */ jsxs33("div", { className: "sd-tile sd-pad-inset sd-mono sd-num sd-text-tertiary", children: [
            "Load average: ",
            hostMetrics.load_avg_1m.toFixed(2),
            " /",
            " ",
            hostMetrics.load_avg_5m?.toFixed(2) ?? "-",
            " /",
            " ",
            hostMetrics.load_avg_15m?.toFixed(2) ?? "-"
          ] }) : null
        ] }) : /* @__PURE__ */ jsx37("span", { className: "sd-body-sm sd-text-tertiary", children: "Host metrics unavailable." })
      ] }),
      /* @__PURE__ */ jsxs33(BentoCard, { compact: true, ariaLabel: "Active incidents", className: "sd-span-6", children: [
        /* @__PURE__ */ jsxs33("div", { className: "sd-row sd-between sd-gap-2", children: [
          /* @__PURE__ */ jsxs33("h2", { className: "sd-eyebrow", style: { margin: 0 }, children: [
            "Active Incidents (",
            incidentItems.length,
            ")"
          ] }),
          /* @__PURE__ */ jsx37(ActionButton, { intent: "secondary", size: "sm", onClick: onOpenIncidents, children: "Open Incident Center" })
        ] }),
        incidentItems.length === 0 ? /* @__PURE__ */ jsx37(
          StateBanner,
          {
            kind: "empty",
            title: "No active incidents",
            message: "Informational observations (such as Hermes Webapp port 9120 or battery threshold-controlled pause) are kept separate from incidents."
          }
        ) : /* @__PURE__ */ jsx37("div", { className: "sd-col sd-gap-2", children: incidentItems.slice(0, 3).map((inc) => /* @__PURE__ */ jsxs33(
          "button",
          {
            type: "button",
            onClick: () => onSelectIncident ? onSelectIncident(inc.incident_id) : onOpenIncidents(),
            className: "sd-row-item",
            style: { borderLeftColor: SEVERITY_CSS_VARS[inc.severity].color },
            children: [
              /* @__PURE__ */ jsxs33("div", { className: "sd-row sd-between sd-wrap sd-gap-2", children: [
                /* @__PURE__ */ jsxs33("div", { className: "sd-row sd-wrap sd-flex-1 sd-gap-2", children: [
                  /* @__PURE__ */ jsx37(SeverityBadge, { severity: inc.severity }),
                  /* @__PURE__ */ jsx37(
                    "span",
                    {
                      className: "sd-break sd-text-primary",
                      style: { fontSize: "0.75rem", fontWeight: 600 },
                      children: inc.title
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxs33("div", { className: "sd-row sd-gap-2 sd-text-tertiary", style: { fontSize: "0.75rem" }, children: [
                  /* @__PURE__ */ jsx37(Badge14, { variant: "default", className: "sd-pill sd-pill--badge", children: DOMAIN_META[inc.domain].label }),
                  /* @__PURE__ */ jsxs33("span", { className: "sd-mono sd-num", children: [
                    inc.occurrence_count,
                    "x"
                  ] })
                ] })
              ] }),
              /* @__PURE__ */ jsx37("span", { className: "sd-break sd-body-sm", style: { fontSize: "0.75rem" }, children: inc.explanation })
            ]
          },
          inc.incident_id
        )) })
      ] })
    ] })
  ] });
}

// src/views/SystemDetailsShell.tsx
import { jsx as jsx38, jsxs as jsxs34 } from "react/jsx-runtime";
function SystemDetailsShell({ ctx }) {
  const theme = useValue($theme);
  const activeTab = useValue($activeTab);
  const selectedDomain = useValue($selectedDomain);
  const selectedIncidentId = useValue($selectedIncidentId);
  const selectedObservationId = useValue($selectedObservationId);
  const selectedCollector = useValue($selectedCollector);
  const observationDomainFilter = useValue($observationDomainFilter);
  const liveEvents = useValue($liveState);
  const gatewayState = useValue(host.state.gateway);
  const isOverview = activeTab === "overview";
  const isDomains = activeTab === "domains";
  const isIncidents = activeTab === "incidents";
  const isObservations = activeTab === "observations";
  const isCollectors = activeTab === "collectors";
  const systemHealthQuery = useSystemHealthQuery(ctx, true);
  const overviewQuery = useOverviewQuery(ctx, isOverview || isDomains);
  const capFreshQuery = useCapabilitiesFreshnessQuery(ctx, isOverview || isDomains || isCollectors);
  const incidentsQuery = useActiveIncidentsQuery(ctx, 50, isOverview || isIncidents);
  const pingQuery = usePingQuery(ctx, !isOverview && !isDomains);
  const isFetching = systemHealthQuery.isFetching || overviewQuery.isFetching || capFreshQuery.isFetching || incidentsQuery.isFetching || pingQuery.isFetching;
  const primaryError = systemHealthQuery.error ?? overviewQuery.error ?? capFreshQuery.error ?? incidentsQuery.error ?? null;
  const handleRefresh = () => {
    void systemHealthQuery.refetch();
    if (isOverview || isDomains) {
      void overviewQuery.refetch();
    }
    if (isOverview || isDomains || isCollectors) {
      void capFreshQuery.refetch();
    }
    if (isOverview || isIncidents) {
      void incidentsQuery.refetch();
    }
    if (!isOverview && !isDomains) {
      void pingQuery.refetch();
    }
  };
  const activeIncidentCount = systemHealthQuery.data?.active_incident_count ?? incidentsQuery.data?.count ?? 0;
  const currentTabMeta = NAV_TABS.find((t) => t.id === activeTab);
  return /* @__PURE__ */ jsxs34("div", { className: "sd-root", "data-theme": theme, children: [
    /* @__PURE__ */ jsx38(StyleSheet, {}),
    /* @__PURE__ */ jsxs34("div", { className: "sd-shell", children: [
      /* @__PURE__ */ jsx38(BentoCard, { as: "header", variant: "elevated", ariaLabel: "System Details header", children: /* @__PURE__ */ jsxs34("div", { className: "sd-row sd-between sd-wrap sd-gap-4", children: [
        /* @__PURE__ */ jsxs34("div", { className: "sd-brand-lockup", children: [
          /* @__PURE__ */ jsx38("div", { className: "sd-brand-clearspace", title: "Husain Design System", children: /* @__PURE__ */ jsx38(HusainLogoMark, { height: 22 }) }),
          /* @__PURE__ */ jsx38("span", { className: "sd-brand-divider", "aria-hidden": "true" }),
          /* @__PURE__ */ jsxs34("div", { className: "sd-col sd-gap-1", children: [
            /* @__PURE__ */ jsxs34("div", { className: "sd-row sd-wrap sd-gap-2", children: [
              /* @__PURE__ */ jsx38("h1", { className: "sd-display-sm", children: "System Details" }),
              /* @__PURE__ */ jsxs34("span", { className: "sd-pill sd-pill--accent", children: [
                /* @__PURE__ */ jsx38(UiIcon, { name: "lock", size: 11 }),
                /* @__PURE__ */ jsx38("span", { children: "Read-Only" })
              ] }),
              systemHealthQuery.data ? /* @__PURE__ */ jsx38(SeverityBadge, { severity: systemHealthQuery.data.overall_severity }) : null
            ] }),
            /* @__PURE__ */ jsx38("p", { className: "sd-break sd-body-sm", style: { margin: 0 }, children: overviewQuery.data?.host_metrics?.os_pretty_name ? `${overviewQuery.data.host_metrics.os_pretty_name} \xB7 Native Hermes Desktop Intelligence` : currentTabMeta?.description ?? "Read-only Linux system intelligence and diagnostics for Hermes Desktop" })
          ] })
        ] }),
        /* @__PURE__ */ jsxs34("div", { className: "sd-row sd-wrap sd-gap-3", children: [
          systemHealthQuery.data ? /* @__PURE__ */ jsx38(FreshnessBadge, { stale: false, timestamp: systemHealthQuery.data.evaluated_at }) : null,
          /* @__PURE__ */ jsx38(ThemeSwitch, { theme, onToggle: () => void toggleTheme() }),
          /* @__PURE__ */ jsxs34(ActionButton, { intent: "primary", disabled: isFetching, onClick: handleRefresh, children: [
            /* @__PURE__ */ jsx38(UiIcon, { name: "refresh", size: 13 }),
            /* @__PURE__ */ jsx38("span", { children: isFetching ? "Refreshing..." : "Refresh" })
          ] })
        ] })
      ] }) }),
      /* @__PURE__ */ jsx38("nav", { "aria-label": "System Details sections", className: "sd-row sd-between sd-wrap sd-gap-3", children: /* @__PURE__ */ jsx38("div", { role: "tablist", "aria-label": "System Details views", className: "sd-segmented", children: NAV_TABS.map((tab) => {
        const selected = activeTab === tab.id;
        return /* @__PURE__ */ jsxs34(
          "button",
          {
            type: "button",
            role: "tab",
            id: `sd-tab-${tab.id}`,
            "aria-selected": selected,
            "aria-controls": `sd-panel-${tab.id}`,
            onClick: () => setActiveTab(tab.id),
            className: "sd-segmented__btn",
            children: [
              /* @__PURE__ */ jsx38(TabIcon, { tab: tab.id, size: 14 }),
              /* @__PURE__ */ jsx38("span", { children: tab.label }),
              tab.id === "incidents" && activeIncidentCount > 0 ? /* @__PURE__ */ jsxs34("span", { className: "sd-count-pill", children: [
                "(",
                activeIncidentCount,
                ")"
              ] }) : null
            ]
          },
          tab.id
        );
      }) }) }),
      /* @__PURE__ */ jsx38(
        "main",
        {
          role: "tabpanel",
          id: `sd-panel-${activeTab}`,
          "aria-labelledby": `sd-tab-${activeTab}`,
          className: "sd-col sd-flex-1 sd-gap-4",
          children: isOverview ? /* @__PURE__ */ jsx38(
            OverviewView,
            {
              systemHealth: systemHealthQuery.data,
              overview: overviewQuery.data,
              capabilitiesFreshness: capFreshQuery.data,
              activeIncidents: incidentsQuery.data,
              liveEvents,
              gatewayState,
              isLoading: systemHealthQuery.isPending && overviewQuery.isPending,
              error: primaryError,
              onRetry: handleRefresh,
              onSelectDomain: openDomain,
              onOpenIncidents: () => setActiveTab("incidents"),
              onOpenCollectors: () => setActiveTab("collectors"),
              onSelectIncident: openIncidentDetail
            }
          ) : isDomains ? /* @__PURE__ */ jsx38(
            DomainsView,
            {
              ctx,
              selectedDomain,
              systemHealth: systemHealthQuery.data,
              overview: overviewQuery.data,
              capabilitiesFreshness: capFreshQuery.data,
              onSelectDomain: (dom) => $selectedDomain.set(dom),
              onBackToOverview: () => setActiveTab("overview")
            }
          ) : isIncidents ? /* @__PURE__ */ jsx38(
            IncidentsView,
            {
              ctx,
              systemHealth: systemHealthQuery.data,
              sharedActiveIncidents: incidentsQuery.data,
              selectedIncidentId,
              onSelectIncident: (id) => $selectedIncidentId.set(id),
              onOpenDomain: openDomain,
              onOpenObservation: (obsId, dom) => openObservationDetail(obsId, dom)
            }
          ) : isObservations ? /* @__PURE__ */ jsx38(
            ObservationsView,
            {
              ctx,
              systemHealth: systemHealthQuery.data,
              activeIncidents: incidentsQuery.data?.items ?? [],
              domainFilter: observationDomainFilter,
              selectedObservationId,
              onDomainFilterChange: (dom) => $observationDomainFilter.set(dom),
              onSelectObservation: (id) => $selectedObservationId.set(id),
              onOpenDomain: openDomain,
              onOpenIncident: openIncidentDetail
            }
          ) : isCollectors ? /* @__PURE__ */ jsx38(
            CollectorsView,
            {
              ctx,
              capabilitiesFreshness: capFreshQuery.data,
              isLoading: capFreshQuery.isPending,
              error: capFreshQuery.error,
              selectedCollector,
              onSelectCollector: (name) => $selectedCollector.set(name),
              onRefresh: () => void capFreshQuery.refetch(),
              onOpenDomain: openDomain,
              onOpenObservation: (obsId, dom) => openObservationDetail(obsId, dom)
            }
          ) : null
        }
      )
    ] })
  ] });
}

// src/plugin.tsx
import { jsx as jsx39 } from "react/jsx-runtime";
const PLUGIN_ID = 'system-details';
var ROUTE_PATH = "/system-details";
var PROBE_EVENT_NAME = `plugin.${PLUGIN_ID}.probe.tick`;
var plugin_default = {
  id: PLUGIN_ID,
  name: "System Details",
  register(ctx) {
    resetPluginState();
    resetThemeState();
    const stopSocket = ctx.socket("/events", (frame) => {
      if (typeof frame === "object" && frame !== null && frame.type === "probe.tick") {
        recordLiveTick("socket", frame);
      }
    });
    const stopEventBus = ctx.onEvent(PROBE_EVENT_NAME, (evt) => {
      const payload = typeof evt === "object" && evt !== null && "payload" in evt ? evt.payload : evt;
      recordLiveTick("event-bus", payload);
    });
    ctx.registerMany([
      {
        id: "nav",
        area: SIDEBAR_NAV_AREA,
        data: {
          path: ROUTE_PATH,
          label: "System Details",
          codicon: "shield"
        }
      },
      {
        id: "page",
        area: ROUTES_AREA,
        data: { path: ROUTE_PATH },
        render: () => /* @__PURE__ */ jsx39(SystemDetailsShell, { ctx })
      }
    ]);
    ctx.onDispose(() => {
      stopSocket();
      stopEventBus();
      resetPluginState();
      resetThemeState();
    });
  }
};
export {
  plugin_default as default
};
