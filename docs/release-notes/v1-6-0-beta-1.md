---
title: "1.6.0-beta.1 Release Notes"
sidebar_label: "1.6.0-beta.1"
slug: "/release-notes/1.6.0-beta.1"
description: "Offload Security 1.6.0-beta.1 (24 December 2026, pre-release): the first beta of the 1.6 line, with full Wazuh 5 support and safer alert reading for Wazuh 4 and 5."
---

# 1.6.0-beta.1 Release Notes

**Released:** 24 December 2026 · **Type:** Pre-release · **Image tag:** `1.6.0-beta.1` · **Previous pre-release:** [1.5.0-beta.11](./v1-5-0-beta-11.md) · **Built on:** 1.4.0

:::caution[Pre-release]
This beta is for testing, not for production.
:::

All seven images are tagged `1.6.0-beta.1`. An install already on 1.5.0-beta.11 downloads only what changed. `/api/health` reports `1.6.0-beta.1`.

**First beta of the 1.6 line.** Wazuh 5 is now fully supported, and alerts from Wazuh 4 and 5 are read in a safer way.

## Install or upgrade

Download the one-file installer from the [GitHub release](https://github.com/offloadsecurity/offload-cspm/releases/tag/v1.6.0-beta.1) and check its SHA-256 (`8f423705adf6a65078952778fa2a543b7824dec636ffd5a95dde7a408280c00b`). Then run:

```bash
sudo bash offload-install-1.6.0-beta.1.sh --domain <your-domain>
```

To upgrade an existing install, follow the upgrade steps in [Deployment & Operations](../on-premises/deployment.md#upgrades) with `IMAGE_TAG=1.6.0-beta.1`.

## Upgrade notes

- **Check that new Wazuh alerts still arrive**, on Wazuh 4 too: the way they are read has changed.
- No new settings or containers since 1.5.0-beta.11. The installer takes a backup before upgrading. If backups are turned off on your install, pass `--backup-age-recipient age1...` or `--skip-backup`.
- The patch files for Jenkins and the Offload Runner are the same as in 1.5.0-beta.10. Coming from beta.9 or earlier, update them too.
- **Wazuh 5 only:** the first syncs read the alerts Wazuh 5 already holds, so many alerts can appear at once.

## Changes

- **Wazuh 5 is read in full**. Alerts, alert and file-integrity grouping, logins, MITRE ATT&CK, configuration checks with their compliance evidence, active responses and server health now work, in addition to agents and vulnerabilities. More: [Wazuh 4 and Wazuh 5](../on-premises/wazuh-integration.md#wazuh-4-and-wazuh-5).
- **No alert is missed during a long read** (Wazuh 4 and 5). Each page continues from the last alert read, so changes in the Wazuh Indexer in between no longer skip any.
- **Incomplete Wazuh 5 answers are shown as partial**. If part of the Indexer is unavailable, new alerts wait and are read later.
- **Wazuh 5 agent commands**. The install, upgrade and port advice for hosts without an agent now fits Wazuh 5: new package addresses, an enrollment token and port 1517.
- **API reference**: 48 downloads name their real file type, and the SARIF upload describes its body.

## Known limits

- **Try Wazuh 5 on a test server first.** It was checked against a Wazuh 5.0.0 server with one Linux agent. Fixes made after that were checked only with made-up data, not on a full Wazuh server. Windows agents, registry changes and multi-server clusters are untested.
- **The new alert reading was not tested on a live Wazuh 4 server.**
- **Not available on Wazuh 5:** agent labels, which Wazuh removed, and the time of the last configuration scan.
- **Wazuh 5 logins:** a failed login whose two log lines fall into different reads can be counted twice. This is rare.
- **The Windows install command for Wazuh 5** follows Wazuh's documentation and has not been run.
- **Patching:** no automatic daily scan for updates, and no rollback. It has not yet been run with a real kernel update or on RHEL 7.

## Check after upgrading

1. `/api/health` reports `1.6.0-beta.1`, and `/api/health/ready` answers 200.
2. **Integrations → Wazuh → Sync now**, then **Endpoint Security → Alerts**: recent alerts appear.
3. **Wazuh 5 only:** the Compliance, File Integrity, MITRE ATT&CK, Logins and Health tabs show data.

**Full changelog (GitHub):** [`v1.5.0-beta.11...v1.6.0-beta.1`](https://github.com/offloadsecurity/offload-cspm/compare/v1.5.0-beta.11...v1.6.0-beta.1)
