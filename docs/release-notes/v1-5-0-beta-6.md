---
title: "1.5.0-beta.6 Release Notes"
sidebar_label: "1.5.0-beta.6"
slug: "/release-notes/1.5.0-beta.6"
description: "Offload Security 1.5.0-beta.6 (18 December 2026, pre-release): Linux patch management through your own Jenkins (MVP), and about 90 fixes across authentication, cloud, AppSec, GRC, data, runtime and the installer, including idle sign-out and installer backups before upgrade."
---

# 1.5.0-beta.6 Release Notes

**Released:** 18 December 2026 · **Type:** Pre-release · **Image tag:** `1.5.0-beta.6` · **Previous pre-release:** [1.5.0-beta.5](./v1-5-0-beta-5.md) · **Built on:** 1.4.0

:::caution[Pre-release]
This beta is for testing, not for production. Several changes affect upgrades, sign-in and API clients: read the upgrade notes before upgrading. If backups are turned off on your install, the upgrade needs `--backup-age-recipient` or `--skip-backup`.
:::

All six images are tagged `1.5.0-beta.6`. The backend base image is unchanged from 1.5.0-beta.5 (`offload-cspm-backend-base:49ea3dde54ae`), so an install already on beta.5 pulls only the app layers. `/api/health` reports `1.5.0-beta.6`.

**Sixth beta of the 1.5 line.** It adds **Linux patch management through your own Jenkins** (MVP) and ships the **wave-6 fix round**, about 90 fixes across authentication, cloud posture, AppSec, GRC, data correctness, runtime and the installer. **Several changes affect upgrades, sign-in and API clients: read the upgrade notes before upgrading.**

## Install or upgrade

Download the one-file installer from the [GitHub release](https://github.com/offloadsecurity/offload-cspm/releases/tag/v1.5.0-beta.6) and check its SHA-256 (`1207e9b5a602a6c59435a3b8ba3adf22e1c629dac0d6165c0a519489a3c363bc`). Then run:

```bash
sudo bash offload-install-1.5.0-beta.6.sh --domain <your-domain>
```

To upgrade an existing install, follow the upgrade steps in [Deployment & Operations](../on-premises/deployment.md#upgrades) with `IMAGE_TAG=1.5.0-beta.6`.

## Upgrade notes: read before upgrading

- **The installer now takes a backup before it upgrades** (OPS-23). It pulls and verifies the new images while the current release keeps running. It then stops the API, scheduler and workers, runs a backup and starts the new release.
  - If the upgrade fails before the new release starts, it restores the previous release.
  - Once the new release has started, nothing is rolled back automatically. The installer names the backup to restore.
  - **If backups are turned off on your install, pass `--backup-age-recipient age1...` or `--skip-backup`**, or the upgrade stops.
  - After a healthy upgrade, image tags older than the previous release are removed (`--keep-old-images` keeps them).
- **Users are signed out after 30 minutes of inactivity** (SEC-07). A warning appears one minute before. Platform admin → Security Policy can only shorten the limit; to lengthen it (up to 24 h) or turn it off, set `AUTH_SESSION_IDLE_TIMEOUT_SECONDS` (`0` turns it off). API keys are not affected.
- **GCR / Artifact Registry webhooks must be recreated** (SEC-19). Existing ones without a Pub/Sub service account are refused until you recreate them. The CHANGELOG lists the four steps.
- **API changes for scripts:**
  - `POST /api/executive-dashboard/schedule-report` takes a JSON body; query parameters now get 422 (GRC-02).
  - "Sync All Sources" (`POST /api/v1/vulnerabilities/sync`) answers 202 with a `job_id`; read the counts from `GET …/sync/status` → `manual_sync.result` (DATA-19).
  - A wrong password on Disable MFA is 403, not 401 (FE-25).
  - Enabling MFA and regenerating backup codes need re-authentication (SEC-18).
  - `/api/platform/health-alert` is a platform-admin POST (SEC-21).
- **`MONGO_URL` must be set when `ENVIRONMENT=production`** (OPS-12). The client compose already sets it.
- **Expect some numbers to change after the next scans.** These are corrections, not new problems:
  - container vulnerability counts drop where Grype and Trivy reported the same CVE (APP-12);
  - CSPM and network scores can drop, because errored checks no longer hide earlier failures and exposure is verified (CLD-07, CLD-15);
  - framework scores drop where assessments answered "No" (GRC-16);
  - some release gates move from pass to review after a partial licence scan (REV-047);
  - new risks appear for partially implemented controls (GRC-17).
- **Image scans refuse loopback and cloud-metadata registries** (REV-029). Private LAN and VPC registries keep working.

The CHANGELOG has the full list of upgrade notes, with every setting.

## New: Linux patch management through your Jenkins (MVP)

- **What it does:** plans patch campaigns from Wazuh package findings that have a known fixed version. It runs a dry run, then a canary and a batched rollout with a failure threshold, and verifies the fix against later Wazuh scans.
- **Who does what:** separation of duties is enforced. Whoever created or submitted a campaign can't approve it, give the go, resume it or reject it.
- **Where it runs:** your Jenkins runs the Ansible playbook in `jenkins/patching/`. Root credentials stay in Jenkins; the platform only triggers one allow-listed job.
- **What it never touches:** holds, versionlocks and excludes are respected and reported as `policy_blocked`. A host can belong to only one live campaign. Linux only (apt and dnf/yum), and no rollback.
- **Nothing runs until you register a Jenkins executor.** Setup and the lab checklist are in `jenkins/patching/README.md`.
- **Not yet tested on real hosts.** Test it in a lab before using it on production servers.

## Wave-6 fixes, by area

- **Authentication and access:** idle sign-out, MFA re-authentication, only a team admin can demote another team admin, step-up for more platform-admin actions, the public demo serves only reviewed reads, and the DPDP lead endpoint is off by default.
- **Cloud:** scores count the account's current state, GCP/Azure broad public sources are flagged as exposed, GuardDuty admin accounts show only their own detections, GCP org findings keep stable ids, and there is a new alert for bursts of denied API calls.
- **AppSec and CI:** image-scan targets are validated, fix-PR git is hardened, Grype and Trivy duplicates are merged, Azure registry credentials are no longer passed on the command line, CI cloud scans actually run, and the CI gate grades only finished runs.
- **GRC:** treatment-plan SLA escalations work, "No" answers no longer earn credit, the SOC 2 template is corrected, credentials are redacted before LLM calls, and scheduled-report recipients are kept out of URLs.
- **Data:** open cloud findings match every stored status spelling, Wazuh multiarch packages are recorded once, the pipeline reads the canonical findings store, and Vulnerability Management sync runs as a background job.
- **Runtime and ops:** redelivered native scans are not rerun, restarts no longer fail long scans, multi-target schedules start sooner, registry sync no longer blocks the API, worker healthchecks test their own worker, failed index rebuilds keep the old index, and there are new monitoring alerts.
- **Frontend:** failed actions say so, 504s are not retried, notification history is per account, and pollers pause in hidden tabs.

## Not in this release

- **Patching follow-ups:** apt pin reporting, an air-gapped advisory source, a change-management gate, the patching UI, central-server executors, and collecting a lost build instead of re-running it.

## Check after upgrading

1. `/api/health` reports `1.5.0-beta.6`, and `/api/health/ready` answers 200.
2. **Installer:** it printed a backup timestamp (the rollback point), and `docker compose ps` shows every container healthy.
3. **Idle sign-out:** after 29 minutes idle, a warning appears; "Stay signed in" keeps the session.
4. **Scans:** a cloud scan, a container scan and a Wazuh sync complete as before.
5. **Patching (lab only):** follow the lab checklist in `jenkins/patching/README.md`.


Full changelog: [`v1.5.0-beta.5...v1.5.0-beta.6`](https://github.com/offloadsecurity/offload-cspm/compare/v1.5.0-beta.5...v1.5.0-beta.6) and the `CHANGELOG.md` section for `v1.5.0-beta.6`.
