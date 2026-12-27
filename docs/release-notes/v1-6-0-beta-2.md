---
title: "1.6.0-beta.2 Release Notes"
sidebar_label: "1.6.0-beta.2"
slug: "/release-notes/1.6.0-beta.2"
description: "Offload Security 1.6.0-beta.2 (25 December 2026, pre-release): fixes for Linux patching, compliance scores, findings and tickets, access and AI fixes."
---

# 1.6.0-beta.2 Release Notes

**Released:** 25 December 2026 · **Type:** Pre-release · **Image tag:** `1.6.0-beta.2` · **Previous pre-release:** [1.6.0-beta.1](./v1-6-0-beta-1.md) · **Built on:** 1.4.0

:::caution[Pre-release]
This beta is for testing, not for production.
:::

All seven images are tagged `1.6.0-beta.2`. An install already on 1.5.0-beta.3 or later downloads only what changed. `/api/health` reports `1.6.0-beta.2`.

**Fixes only.** This beta corrects the serious and medium defects found in a code review. There are no new modules.

## Install or upgrade

Download the one-file installer from the [GitHub release](https://github.com/offloadsecurity/offload-cspm/releases/tag/v1.6.0-beta.2) and check its SHA-256 (`d9d81398e8965ca174cc5820e57f35b1750768c76354edc75dff51eadc8133d0`). Then run:

```bash
sudo bash offload-install-1.6.0-beta.2.sh --domain <your-domain>
```

To upgrade an existing install, follow the upgrade steps in [Deployment & Operations](../on-premises/deployment.md#upgrades) with `IMAGE_TAG=1.6.0-beta.2`.

## Upgrade notes

- **Update the patch files** in Jenkins, or the Offload Runner, before you upgrade. With older files the dry run says which patching checks are not enforced, and the patch policy no longer approves by itself.
- **Compliance scores can go down once.** A control that active scan failures contradict, or whose evidence has expired, no longer counts in full.
- **Some code findings appear as new once:** those that were merged into one by mistake.
- **Automation with API keys:** where dormant accounts are deactivated, an API key no longer keeps a single sign-on account active. Use a service account.
- **If `METRICS_TOKEN` is set,** add the token to the scheduler job in the Prometheus file too.
- **Coming from 1.5.0 or earlier:** check that new Wazuh alerts still arrive. The way they are read changed in [1.6.0-beta.1](./v1-6-0-beta-1.md).
- The installer takes a backup before upgrading. If backups are turned off on your install, pass `--backup-age-recipient age1...` or `--skip-backup`.

## Changes

- **Linux patching.** No install is started after the maintenance window ends, only the approved version is installed, and only on the server the dry run checked. One exception: on servers that use dnf or yum, an update waiting for another package job can still start late. A running build stops when too many servers have failed, and a deployment can wait after the first servers.
- **Compliance and reports.** Scores no longer count contradicted controls or expired evidence in full. A failed scheduled report is shown as failed. Assessment pages and impact analysis show complete numbers.
- **Findings, risks and tickets.** Risks close when their finding is fixed, and findings that come back count as open. A SARIF upload for one category no longer closes the others. Different code findings are no longer merged by mistake.
- **Cloud.** Account lists show every account, large environments get their attack paths, an approved fix can't run twice, and a silent event feed raises an alert.
- **Access and audit.** Only an admin can create teams or change the organization profile. API key rights follow the admin's teams, and the audit trail records file downloads and interrupted requests.
- **AI.** A fix that switches a check off is no longer called verified. Runs do not start when the budget can't be read. Knowledge base search covers every document.
- **Installer and monitoring.** An older installer no longer overwrites a newer release, `--require-signatures` insists on signed images, and an alert is raised when the scheduler stops.

## Known limits

- **Not tested on a real server.** The fixes were checked with automated tests, not on live cloud accounts, Jira, an AI provider or real servers being patched.
- **The images are not signed,** so don't use `--require-signatures` with this release.
- **An interrupted cloud fix** stays `executing` and is not run again by itself. Check the resource.
- **Old archives** restore without duplicates, but their dates stay text.
- **Three pages** can still show an empty list when loading fails: the assessment dashboard, and the data and transfer impact analyses.
- **Wazuh 5:** try it on a test server first. The limits listed for [1.6.0-beta.1](./v1-6-0-beta-1.md#known-limits) still apply.
- **Patching:** no automatic daily scan for updates, and no rollback. It has not yet been run with a real kernel update or on RHEL 7.
- **Known vulnerabilities in bundled libraries:** five, listed with their CVE numbers on the GitHub release.

## Check after upgrading

1. `/api/health` reports `1.6.0-beta.2`, and `/api/health/ready` answers 200.
2. **Patching:** a dry run lists no "not enforced" note. If it does, the patch files in Jenkins are older.
3. **Compliance:** compare the scores with those before the upgrade, and open the controls that went down.

**Full changelog (GitHub):** [`v1.6.0-beta.1...v1.6.0-beta.2`](https://github.com/offloadsecurity/offload-cspm/compare/v1.6.0-beta.1...v1.6.0-beta.2)
