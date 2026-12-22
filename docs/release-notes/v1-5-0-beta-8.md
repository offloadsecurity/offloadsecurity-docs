---
title: "1.5.0-beta.8 Release Notes"
sidebar_label: "1.5.0-beta.8"
slug: "/release-notes/1.5.0-beta.8"
description: "Offload Security 1.5.0-beta.8 (22 December 2026, pre-release): screens for Linux patching through your own Jenkins, and Wazuh 5 agents and vulnerabilities."
---

# 1.5.0-beta.8 Release Notes

**Released:** 22 December 2026 · **Type:** Pre-release · **Image tag:** `1.5.0-beta.8` · **Previous pre-release:** [1.5.0-beta.7](./v1-5-0-beta-7.md) · **Built on:** 1.4.0

:::caution[Pre-release]
This beta is for testing, not for production.
:::

All six images are tagged `1.5.0-beta.8`. The backend base image is unchanged from 1.5.0-beta.7 (`offload-cspm-backend-base:49ea3dde54ae`), so an install already on beta.7 pulls only the app layers. `/api/health` reports `1.5.0-beta.8`.

**Eighth beta of the 1.5 line.** Linux patching through your own Jenkins now has screens, and vulnerabilities from **Wazuh 5** are now read.

## Install or upgrade

Download the one-file installer from the [GitHub release](https://github.com/offloadsecurity/offload-cspm/releases/tag/v1.5.0-beta.8) and check its SHA-256 (`20ba31408b2551bd290cb4eaf4f3537dbacc4a91d201e591e6ba14bf958d4ee5`). Then run:

```bash
sudo bash offload-install-1.5.0-beta.8.sh --domain <your-domain>
```

To upgrade an existing install, follow the upgrade steps in [Deployment & Operations](../on-premises/deployment.md#upgrades) with `IMAGE_TAG=1.5.0-beta.8`.

## Upgrade notes

- No new settings or containers. The installer takes a backup before upgrading. If backups are turned off on your install, pass `--backup-age-recipient age1...` or `--skip-backup`.
- **Jenkins connections with a registered patch job are now protected.** The connection can't be removed, and its address can't be changed, until the patch job is removed. You can still replace the API token.
- **API clients that resume a patch campaign** can send `resume_round`, the campaign's value when the stop was reviewed. A later stop is then refused with 409. Without it, resume works as before.
- **Patch jobs registered on 1.5.0-beta.6 or beta.7 need one check.** Those versions did not record which Jenkins a job was checked on. After upgrading, open **Patching → Jenkins** and select **Check again**. Until then no new build starts and the job is not offered for campaigns; a campaign that needs one stops, and can be resumed after the check. Builds already in Jenkins are followed as usual.
- **Before rolling back** to beta.7 or earlier, remove any patch job that Patching → Jenkins shows as "registration didn't finish". Older versions would offer it as usable.
- **After a Wazuh 4 to 5 upgrade**, the old manager host's vulnerabilities close as "agent removed", because Wazuh 5 has no agent `000`.

## Changes

- **Patching screens** (#2381), under **Infra Command Center → Patching**. Connect Jenkins once, create a campaign from a preview, approve it, give the go, follow the builds, resume or cancel. The person who created or submitted a campaign can't approve it, give the go or resume it.
- **Wazuh 5: agents and vulnerabilities** (#2380). A connected Wazuh 5 showed agents but no vulnerabilities, so there was nothing to patch.

## Known limits

- **Patching has not yet been run end to end on a live OffloadSecurity, Jenkins and Wazuh together.** Use lab servers first. There is no automatic rollback.
- **Wazuh 5:** alerts, active responses, MITRE, SCA, FIM and manager statistics are not supported yet, and the pages say so. A server patched down to **zero** vulnerabilities stays "not verified". Tested against a real Wazuh 5 indexer with synthetic data, not a real Wazuh 5 manager and agent.
- **Wazuh 4 vulnerability indices restored next to Wazuh 5 (rare):** if both version checks fail during a sync, OffloadSecurity reads the old indices, and a vulnerability that is still open could be closed. Do not keep the old indices beside the new ones.


## Check after upgrading

1. `/api/health` reports `1.5.0-beta.8`, and `/api/health/ready` answers 200.
2. **Infra Command Center → Patching → Jenkins:** "Connect and test" signs in and registers the patch job.
3. **Wazuh 5 only:** after the next sync, vulnerabilities appear for your agents.
4. **Patching → Campaigns → New campaign:** the preview lists the lab servers with their fixable packages.

**Full changelog (GitHub):** [`v1.5.0-beta.7...v1.5.0-beta.8`](https://github.com/offloadsecurity/offload-cspm/compare/v1.5.0-beta.7...v1.5.0-beta.8)
