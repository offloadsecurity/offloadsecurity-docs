---
title: "1.6.0-beta.3 Release Notes"
sidebar_label: "1.6.0-beta.3"
slug: "/release-notes/1.6.0-beta.3"
description: "Offload Security 1.6.0-beta.3 (26 December 2026, pre-release): cloud accounts shared by the team, corrected internet exposure and compliance results, and safer team deletion."
---

# 1.6.0-beta.3 Release Notes

**Released:** 26 December 2026 · **Type:** Pre-release · **Image tag:** `1.6.0-beta.3` · **Previous pre-release:** [1.6.0-beta.2](./v1-6-0-beta-2.md) · **Built on:** 1.4.0

:::caution[Pre-release]
This beta is for testing, not for production.
:::

All seven images are tagged `1.6.0-beta.3`. An install already on 1.5.0-beta.3 or later downloads only what changed. `/api/health` reports `1.6.0-beta.3`.

**Fixes only.** This beta corrects the serious defects found in a code review. There are no new modules.

## Install or upgrade

Download the one-file installer from the [GitHub release](https://github.com/offloadsecurity/offload-cspm/releases/tag/v1.6.0-beta.3) and check its SHA-256 (`71f927cb8253541eda2570853b73a434e67d081339f21a2f8712b7f30163ad05`). Then run:

```bash
sudo bash offload-install-1.6.0-beta.3.sh --domain <your-domain>
```

To upgrade an existing install, follow the upgrade steps in [Deployment & Operations](../on-premises/deployment.md#upgrades) with `IMAGE_TAG=1.6.0-beta.3`.

## Upgrade notes

- **Check who is in each team.** Cloud accounts now belong to the team: every member sees them, and members allowed to manage cloud accounts can edit or remove them. Older accounts are given their owner's team at startup, if the owner is in exactly one. Others stay visible to their owner only.
- **Scan your repositories again** to correct earlier secret results. Secrets that were dismissed before can now fail a pipeline.
- **Numbers change once:** exposure counts, compliance scores and the executive report, up or down.
- **API clients that delete a team** must be a team admin and send `?confirm=<exact team name>` when the team has members or data. In this release the data can't be brought back.
- **API clients that change the allowed email domain** confirm the password first with `POST /api/auth/step-up/org-domain`. API keys are refused.
- **Use the new restore steps** in the deployment guide shipped with the release. Everyone signs in again after a restore, and queued and running scans are dropped.
- **AI triage decisions** that an open workflow had lowered are cleared at the first start. Those findings need triage again until the next scan or triage run.
- **Coming from 1.6.0-beta.1 or earlier:** read the [1.6.0-beta.2 upgrade notes](./v1-6-0-beta-2.md#upgrade-notes) too, above all about updating the patch files.
- The installer takes a backup before upgrading. If backups are turned off on your install, pass `--backup-age-recipient age1...` or `--skip-backup`.

## Changes

- **Cloud accounts.** Shared by the team. Image scans can sign in to a registry linked to a teammate's account. Results of other Azure subscriptions are no longer filed under the scanned account, and Google audit events that name no project are no longer dropped.
- **Internet exposure and attack paths.** Exposure of Google and Azure machines is shown on the machine itself. A rule that allows only ping no longer counts, and AWS rules that together cover the whole internet do. Limiting a rule to a few known address ranges ends the exposure. Environments with many roles and data stores get their attack paths.
- **Secrets and AI triage.** An unquoted secret is no longer dismissed because its line contains shell syntax. An open remediation workflow no longer lowers a critical finding to Monitor.
- **Compliance.** A control that scan findings contradict shows as partial on every screen and export. Each control is decided once, on the results of all accounts together, and gets full credit again when its findings are fixed.
- **Reports.** The executive PDF counts open findings from every module and names any source it could not read. The PDF of a scheduled report can be downloaded from the run's details.
- **Access.** Only an admin of the team can delete it, and open invitations are then revoked. Every organization admin can change the allowed email domain after confirming their password.
- **Webhooks.** `finding.created` is sent for new critical and high cloud scan findings.
- **Restore.** The documented steps also stop the scheduler and clear queued jobs, so nothing old runs on the restored data.

## Known limits

- **Not tested on a real server.** The fixes were checked with automated tests, not on live cloud accounts, a webhook receiver, an identity provider or a real restore.
- **The images are not signed,** so don't use `--require-signatures` with this release.
- **Group and parallel scans** still refuse an account that a teammate added. Scan it on its own.
- **Registry scans** can't sign in with a Google or Azure account whose credentials are only in the central credential store.
- **Two teammates** who add the same cloud account at the same moment can create it twice.
- **Google organization projects** whose stored results are out of date can lower a control's credit until they are scanned again.
- **Google audit events** dropped by earlier releases can't be recovered.
- The limits listed for [1.6.0-beta.2](./v1-6-0-beta-2.md#known-limits) still apply, including the five known vulnerabilities in bundled libraries.

## Check after upgrading

1. `/api/health` reports `1.6.0-beta.3`, and `/api/health/ready` answers 200.
2. **Cloud accounts:** a second member of the team sees the accounts the first one added.
3. **Compliance and exposure:** compare the numbers with those before the upgrade.

**Full changelog (GitHub):** [`v1.6.0-beta.2...v1.6.0-beta.3`](https://github.com/offloadsecurity/offload-cspm/compare/v1.6.0-beta.2...v1.6.0-beta.3)
