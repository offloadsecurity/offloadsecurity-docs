---
title: "1.4.1-beta.9 Release Notes"
sidebar_label: "1.4.1-beta.9"
slug: "/release-notes/1.4.1-beta.9"
description: "Offload Security 1.4.1-beta.9 (21 November 2026, pre-release): an OWASP coverage matrix in App Scan, retention that never deletes open findings, Wazuh vulnerability resolution on large fleets, and Risk Register auto-close and KEV alerts."
---

# 1.4.1-beta.9 Release Notes

**Released:** 21 November 2026 · **Type:** Pre-release · **Image tag:** `1.4.1-beta.9` · **Previous pre-release:** [1.4.1-beta.8](./v1-4-1-beta-8.md) · **Built on:** 1.4.0

:::caution[Pre-release]
This beta is for testing, not for production. The [1.4.1-beta.8 documentation](/1.4.1-beta.8/) is the closest docs snapshot for this release.
:::

:::warning[Read the upgrade notes first]
The first start changes how some data expires, and old resolved findings may be deleted once in bulk. Read [Upgrade notes](#upgrade-notes).
:::

## Install or upgrade

Download the one-file installer from the [GitHub release](https://github.com/offloadsecurity/offload-cspm/releases/tag/v1.4.1-beta.9), check its SHA-256 (`ddd0dca8e20cfb05d9c912b2ee12ca1c64924def8be5601c8cbab5bd28e1bf81`), then run:

```bash
sudo bash offload-install-1.4.1-beta.9.sh --domain <your-domain>
```

Coming from beta.8, the pull is small. The compose files are unchanged. `/api/health` still reports `1.4.0`; go by the image tag.

## Highlights

### OWASP coverage in App Scan

Every App Scan now records an OWASP coverage matrix: one row per category of the OWASP Top 10:2025 and the OWASP API Security Top 10:2023. Each row shows how the category can be tested (automated, needs test accounts, needs a test case, or manual only), what this scan actually did (tested, partly tested, did not complete, not tested, or manual review), the reason when it wasn't fully tested, and the findings in it.

"No findings" counts as clean only when the category was fully tested. A06 Insecure Design and A09 Logging & Alerting Failures always show **Manual review**. The matrix is a card on the App Scan overview (with a Web / API switch) and a section in the HTML and PDF report. It only reads what the scan already did, so scanner behavior is unchanged. Scans run before this beta have no matrix.

### Data retention

- **Open findings are never deleted by age.** Only resolved findings expire, `FINDING_RETENTION_DAYS` (730) after they were last seen. Before, the window counted from first seen, so a finding that was still failing could be deleted and re-created without its triage.
- **Scan history** no longer expires on a fixed timer. Retention keeps the latest completed scan per cluster, cloud account, image and target, plus any scan a report or run comparison points to.
- **Audit and evidence records** no longer expire on a fixed timer. Retention deletes them at the same windows (1,825 days) and records each run.
- **Date backfill:** the daily retention task fills in real dates on older records so they can expire. On demand: `python scripts/backfill_retention_dates.py` is a dry run; `--apply` writes.
- **New optional setting:** `EVENT_BUS_AUDIT_RETENTION_DAYS` (default 90). It controls the event-bus delivery log, not the audit trail.

### Wazuh on large fleets

Fixed CVEs now resolve on large Wazuh fleets. Each sync used to restart the vulnerability read from the beginning, so the full read that resolution needs never finished. The read now resumes from a saved cursor across syncs, and once it reaches the end, everything not seen since the sweep started resolves. Small fleets behave as before.

### Risk Register and KEV

- **Auto-close:** auto-imported risks close when all their linked findings are resolved, and reopen if a finding comes back. Risks an analyst has set to mitigated, accepted, transferred or monitoring, or closed by hand, are never touched. A risk is never closed because data is missing.
- **CISA KEV:** KEV-listed findings raise finding alerts at high severity or above, and qualify for the Risk Register import at any severity.

## Upgrade notes

| Change | What to do |
| --- | --- |
| **Alert burst** | On the first alert pass, every open medium or low KEV CVE group raises a new high finding alert, one per CVE per source. |
| **Log lines about dropped indexes** | On first start the backend logs `dropped TTL index <name>` for the old scan-history and audit TTLs. This is expected. |
| **One-time bulk delete** | After the date backfill completes, resolved findings last seen more than 730 days ago are deleted. Open findings are never touched. |
| **Large installs: build two indexes first** | A sparse `{team_id, linked_risk_id}` index on `vulnerability_occurrences` and on the cloud `findings` collection. On a small install they build at startup. |
| **Retention "0" values** | `AGENT_AUDIT_RETENTION_DAYS=0` and `K8S_CREDENTIAL_AUDIT_RETENTION_DAYS=0` now mean "never delete". Before, the value was ignored and the default was used. |

## Not in this beta

- The Offload access-control bypass checks are held for on-box testing.
