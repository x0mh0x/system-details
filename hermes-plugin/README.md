# System Details (`hermes-plugin`)

> Read-only Linux/Fedora system intelligence and diagnostics for Hermes Agent & Hermes Agent Desktop, built with the Husain (`حسين`) Obsidian & Alabaster Monochrome Bento Design System.

## Overview

- **Sidebar Route:** `/system-details` (**System Details**)
- **Dual-Polarity Bento UI:** Obsidian Dark (`#080808` / `#131314`) and Alabaster Light (`#ECEAE3` / `#F7F6F2`) persisted to `localStorage['husain-theme']` with `husain:themechange` events.
- **Five Views:** **Overview**, **Domains** (Hardware, Power, Storage, Network, Security, Services), **Incidents**, **Observations**, and **Collectors**.
- **Seven Read-Only Tools (`toolset="system_details"`):**
  - `sd_get_system_overview`
  - `sd_get_domain_health`
  - `sd_get_active_incidents`
  - `sd_get_incident_detail`
  - `sd_get_observations`
  - `sd_get_collector_status`
  - `sd_investigate`

## Installation

```bash
hermes plugins install x0mh0x/system-details
hermes plugins enable system-details
```

See the [repository README](../README.md) for setting up the unprivileged `sd-daemon.service` backend.

## Security and Privacy Disclosure

- **Strictly read-only:** Exposes only `GET` proxy routes, a read-only `/events` WebSocket heartbeat, and read-only `sd_*` tools.
- **Self-contained stdlib bundle:** `hermes-plugin/_bundled_src/system_details/` uses Python stdlib only and communicates exclusively over `sd-daemon`'s local mode-`0600` AF_UNIX socket (`$XDG_RUNTIME_DIR/system-details/daemon.sock`, overridable via `SD_SOCKET_PATH`).
- **Permission boundaries:** `SD_JOURNAL_SCOPE=user_only` by default; `permission_limited` and `null` fields are reported honestly and never coerced to `0`.

## Maintainer Parity Check

```bash
python3 scripts/sync_plugin_bundle.py --check
```
