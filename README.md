# System Details

> Strictly read-only Linux/Fedora system intelligence and diagnostics for **Hermes Agent** and **Hermes Agent Desktop**, designed with the **Husain (`حسين`) Obsidian & Alabaster Monochrome Bento Design System**.

**System Details** delivers complete read-only observability across six host domains—**Hardware**, **Power**, **Storage**, **Network**, **Security**, and **Services**—via an unprivileged `systemd --user` daemon (`sd-daemon`), seven natural-language conversational tools (`sd_*`), a read-only MCP stdio server (`sd-mcp`), and an embedded Hermes Desktop Bento UI.

---

## Capabilities & Architecture

- **Six System Intelligence Domains:**
  1. **Hardware** — CPU topology and frequency scaling, thermal sensors, cooling fan telemetry (`0 RPM` auto control recognized as normal), system memory, and discrete GPU detection.
  2. **Power** — Battery charge and configured charge thresholds (`threshold_controlled_pause`), long-term capacity wear and cycle count, and read-only `UPower.PowerProfiles` state.
  3. **Storage** — Persistent filesystem mount capacity, UDisks2 NVMe SMART health, and explicit `permission_limited` reporting for Snapper snapshots and Btrfs chunk allocation.
  4. **Network** — NetworkManager connectivity, `systemd-resolved` DNS, FirewallD zone posture, and listening socket exposure context without active port scanning.
  5. **Security** — SELinux mode/policy, kernel security sysctls, listener exposure summary, and least-privilege `SD_JOURNAL_SCOPE=user_only` / audit boundaries.
  6. **Services** — Read-only `systemd --system` and current-user `systemd --user` manager state, failed units, and Hermes Gateway status.
- **Husain Monochrome Bento Desktop UI (`hermes-plugin/desktop/plugin.js`):**
  - Dual-polarity **Obsidian Dark** (`#080808` / `#131314` / `#1C1C1C`) & **Alabaster Light** (`#ECEAE3` / `#F7F6F2` / `#FFFFFF`) with tactile pill theme switching (`localStorage['husain-theme']` + `husain:themechange`).
  - Five native tabs (**Overview**, **Domains**, **Incidents**, **Observations**, **Collectors**) using only `@hermes/plugin-sdk`, `react`, and `react/jsx-runtime`.
  - Restrained mineral semantic status tones (Sage, Steel, Ochre, Terracotta) and honest `null`/`permission_limited` preservation (never coerced to `0` or healthy).
- **Seven Strictly Read-Only Conversational & MCP Tools** (`toolset="system_details"`, `override=False`):
  - `sd_get_system_overview`
  - `sd_get_domain_health`
  - `sd_get_active_incidents`
  - `sd_get_incident_detail`
  - `sd_get_observations`
  - `sd_get_collector_status`
  - `sd_investigate` (`target`: `"system"`, `"domain"`, or `"incident"`)

---

## Quick Start

### 1. Install the Hermes Plugin

```bash
hermes plugins install x0mh0x/system-details
hermes plugins enable system-details
```

Open Hermes Desktop (or start a new Hermes chat session) to load the **System Details** sidebar view and the seven `sd_*` tools.

### 2. Run `sd-daemon` (Unprivileged Local User Service)

1. Install Fedora/Linux system Python bindings (on Fedora):

   ```bash
   sudo dnf install python3-dbus-next python3-systemd python3-httpx
   ```

2. Clone this repository and install the backend into an isolated virtual environment:

   ```bash
   git clone https://github.com/x0mh0x/system-details.git
   cd system-details
   python3 -m venv --system-site-packages .venv
   .venv/bin/pip install -e .
   ```

3. Install and enable `sd-daemon.service`:

   ```bash
   mkdir -p ~/.config/systemd/user
   sed \
     -e "s|@EXEC_START@|${PWD}/.venv/bin/sd-daemon|g" \
     -e "s|^TimeoutStartSec=15$|TimeoutStartSec=45|" \
     data/systemd/sd-daemon.service.in \
     > ~/.config/systemd/user/sd-daemon.service
   sed -i '/^Environment=SD_JOURNAL_PROBE_INTERVAL_SECONDS=300$/a Environment=SD_ENABLE_DOMAIN_COLLECTORS=true' \
     ~/.config/systemd/user/sd-daemon.service
   systemctl --user daemon-reload
   systemctl --user enable --now sd-daemon.service
   ```

4. Verify the private mode-`0600` AF_UNIX socket:

   ```bash
   systemctl --user status sd-daemon.service --no-pager
   ls -la "${XDG_RUNTIME_DIR:-/run/user/$(id -u)}/system-details/daemon.sock"
   ```

### 3. Optional Standalone MCP Server (`sd-mcp`)

```bash
.venv/bin/sd-mcp
```

Exposes the exact same seven strictly read-only `sd_*` tools over newline-delimited MCP JSON-RPC 2.0 on stdio.

---

## Development & Verification

```bash
# 1. Python backend tests, lint, typecheck, and plugin bundle parity
python3 scripts/sync_plugin_bundle.py --check
.venv/bin/pytest
.venv/bin/ruff check src tests scripts hermes-plugin
.venv/bin/mypy src

# 2. Desktop TypeScript/React tests and deterministic bundle
cd hermes-plugin/desktop-src
npm install
npm run typecheck
npm run test
npm run build:promote
```

---

## Security & Privacy Model

- **Strictly read-only:** Zero POST/PUT/PATCH/DELETE HTTP routes, zero mutating D-Bus methods, zero shell execution (`subprocess`, `os.system`, `popen`).
- **Least privilege:** `sd-daemon` refuses to run as `root`, binds a private `0600` AF_UNIX socket (`$XDG_RUNTIME_DIR/system-details/daemon.sock`), enforces `SD_JOURNAL_SCOPE=user_only` by default, and stores SQLite state locally in `~/.local/share/system-details/state.db` (`0600`).
- **No external telemetry or credentials:** Never phones home or stores credentials/OAuth tokens.

---

## License

GPL-3.0-or-later
