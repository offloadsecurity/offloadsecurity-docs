---
title: "1.6.0-beta.4 Release Notes"
sidebar_label: "1.6.0-beta.4"
slug: "/release-notes/1.6.0-beta.4"
description: "Offload Security 1.6.0-beta.4 (27 December 2026, pre-release): tickets that follow scan results, a 7-day recovery period for deleted teams, and fixes across findings, compliance, AI governance and assessments."
---

# 1.6.0-beta.4 Release Notes

**Released:** 27 December 2026 · **Type:** Pre-release · **Image tag:** `1.6.0-beta.4` · **Previous pre-release:** [1.6.0-beta.3](./v1-6-0-beta-3.md) · **Built on:** 1.4.0

:::caution[Pre-release]
This beta is for testing, not for production.
:::

All seven images are tagged `1.6.0-beta.4`. The base images are new, with the operating system's security updates and fresh vulnerability databases, so **the download is a full one** this time. `/api/health` reports `1.6.0-beta.4`.

**Fixes, and a recovery period for deleted teams.** This beta corrects the serious defects found in several code reviews. There are no new modules.

## Install or upgrade

Download the one-file installer from the [GitHub release](https://github.com/offloadsecurity/offload-cspm/releases/tag/v1.6.0-beta.4) and check its SHA-256 (`18728fa63b667b2f7bb35a1fd4cac613c64856ac5282e3c7fbf738fb6a6c7220`). Then run:

```bash
sudo bash offload-install-1.6.0-beta.4.sh --domain <your-domain>
```

To upgrade an existing install, follow the upgrade steps in [Deployment & Operations](../on-premises/deployment.md#upgrades) with `IMAGE_TAG=1.6.0-beta.4`.

## Upgrade notes

- **Numbers change once:** open vulnerability counts, priorities, compliance scores and AI governance readiness, up or down.
- **More findings and failing gates are possible.** Dependencies that were wrongly hidden as unused show again. Container, secret and Dockerfile scans now run the scanner versions tested with the release.
- **No internet access on the server?** The first scans download newer scanner images. Put them in your mirror first and set `SCANNER_IMAGE_<TOOL>`. Older scanner lines in `.env` are ignored, with a warning in the log; addresses you set yourself are still used.
- **Tickets are updated from now on.** The platform comments on tickets it created, closes them when a scan confirms the fix, and reopens them when the finding returns. If your Jira uses its own name for "fixed", add it to `JIRA_FIXED_RESOLUTIONS` first. Findings that a "Won't Do" ticket had resolved open again.
- **Deleted teams** are kept for 7 days (`TEAM_SOFT_DELETE_GRACE_DAYS`), then removed for good. Until then the same user can't add a cloud account of the deleted team to another team. Teams deleted before this version can't be restored. For evidence in a versioned S3 bucket, allow `s3:ListBucketVersions` and `s3:DeleteObjectVersion`.
- **External database (`MONGO_URL`):** the built-in backup never covered it. It now says so by reporting a failure, and archives only the uploaded files. Back up the database with its own tools, then run the installer with `--skip-backup`.
- **Older vendor, transfer, data protection and continuity records** go to their author's team at startup, if the author has only ever been in one and no team was ever deleted. Others stay visible to their author only.
- **AI models without the needed facts** change from "minimal" to "not classified". Open AI Governance and choose **Classify**.
- **Data retention settings:** on a server with several teams only a platform admin can change them. With one team, its admins still can.
- **Webhook receivers** can get the same event twice. Compare the `X-Webhook-ID` header to ignore repeats.
- **Missed schedules** run once when the server is back, unless they were due more than 72 hours ago (`SCHEDULE_CATCH_UP_MAX_LATE_HOURS`; 0 turns it off).
- **Coming from an older version:** read the upgrade notes of the versions in between too.

### API clients

| If your client… | Change |
| --- | --- |
| Scans several accounts or an account group (`/api/cloud-scans/parallel/execute`, `/api/cloud-scans/parallel/execute-group/{id}`, and the same routes under `/api/parallel-scans`) | The answer has a `scan_run_id` per account instead of a `job_id`, and is 409 or 503 when no scan was started. Follow a scan with `GET /api/cloud-scans/{scan_run_id}/status`. The `progress`, `results`, `cancel` and `cleanup` routes beside them are removed |
| Adds evidence to an assessment (`POST /api/assessment-integration/evidence/upload`) | A file is required, sent as a form. Without one the answer is 422 |
| Turns off two-step sign-in | Send `code` as well as the password |
| Sends bulk invitations | `sent` counts emails that went out; `invited` counts invitations |
| Reads the executive overview | It answers 503 when it can't be worked out, and `trend_change` can be empty |
| Starts scans under `/api/security-tools` | The scan and scan-status routes there are removed. They answered "started" but never scanned anything. Use [App Scan](../security-scanning/app-scan.md) |

### Installer

- The installer takes a backup before upgrading. If backups are turned off on your install, pass `--backup-age-recipient age1...` or `--skip-backup`.

## Changes

- **Vulnerabilities.** "Open" counts the same everywhere. Due dates follow severity and known exploitation. Suppressing a finding no longer counts it as fixed.
- **Tickets and remediation.** Tickets follow scan results without overwriting people's changes. "Update" and "Comment" steps in workflows work. Webhooks that could not be delivered are tried again for about 23 hours, and can be sent again for 7 days.
- **Cloud and schedules.** A run missed during an outage or upgrade runs once when the server is back. Scans of several accounts and of account groups work, teammates' accounts included.
- **Dependencies.** A package is marked as unused only when the scan can show it. A scan that did not finish fails the gate.
- **Compliance.** Findings under an approved exception no longer count against their control, and are shown beside it.
- **AI governance.** A model with missing facts is "not classified" instead of "minimal" risk. Impact assessments can be recorded. Reports download as PDF, Excel or Word.
- **Assessments.** Every assessment can be edited, reviewed, exported, renewed and deleted, whichever screen it was made on. Evidence files up to 10 MB can be uploaded and downloaded.
- **Access.** Turning off two-step sign-in needs the password and a code. A platform admin can restore a deleted team.
- **Container images.** An image signed in the current signature format is no longer reported as unsigned. One that only has attestations no longer counts as signed.
- **Screens.** A list that failed to load says so instead of looking empty. The Dashboard's "Overall Risk Score" is now "Overall Posture Score", because higher is better; the number is calculated as before.

## Known limits

- **Not tested on a real server.** The fixes were checked with automated tests, not on live cloud accounts, Jira, an identity provider or a real upgrade.
- **The images are not signed,** so don't use `--require-signatures` with this release.
- **Bulk assessment API** (`/api/global-assessments/bulk-operations`): don't use `bulk_renew`, which does nothing, or `extend_expiry`, which stores an invalid date. No screen uses them.
- **Google audit events** dropped by earlier releases can't be recovered.
- The limits listed for [1.6.0-beta.2](./v1-6-0-beta-2.md#known-limits) and [1.6.0-beta.3](./v1-6-0-beta-3.md#known-limits) still apply, except that group and parallel scans now accept teammates' accounts.
- **Known vulnerabilities in bundled libraries:** three are left, listed with their CVE numbers on the GitHub release. Two of the five in 1.6.0-beta.3 are fixed.

## Check after upgrading

1. `/api/health` reports `1.6.0-beta.4`, and `/api/health/ready` answers 200.
2. **Scans:** run one container image scan and one cloud scan.
3. **Tickets:** open a ticket the platform created and check the comment after the next scan.
4. **Compliance and vulnerabilities:** compare the numbers with those before the upgrade.

**Full changelog (GitHub):** [`v1.6.0-beta.3...v1.6.0-beta.4`](https://github.com/offloadsecurity/offload-cspm/compare/v1.6.0-beta.3...v1.6.0-beta.4)
