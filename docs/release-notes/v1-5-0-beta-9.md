---
title: "1.5.0-beta.9 Release Notes"
sidebar_label: "1.5.0-beta.9"
slug: "/release-notes/1.5.0-beta.9"
description: "Offload Security 1.5.0-beta.9 (22 December 2026, pre-release): patch through the Jenkins you already connected, or without Jenkins through the Offload Runner."
---

# 1.5.0-beta.9 Release Notes

**Released:** 22 December 2026 · **Type:** Pre-release · **Image tag:** `1.5.0-beta.9` · **Previous pre-release:** [1.5.0-beta.8](./v1-5-0-beta-8.md) · **Built on:** 1.4.0

:::caution[Pre-release]
This beta is for testing, not for production.
:::

All seven images, including the new `offload-runner`, are tagged `1.5.0-beta.9`. The backend base image is unchanged from 1.5.0-beta.8 (`offload-cspm-backend-base:49ea3dde54ae`), so an install already on beta.8 pulls only the app layers. `/api/health` reports `1.5.0-beta.9`.

**Ninth beta of the 1.5 line.** Patching can now use the Jenkins you already connected on the Integrations page, and servers can be patched **without Jenkins** through the new **Offload Runner**.

## Install or upgrade

Download the one-file installer from the [GitHub release](https://github.com/offloadsecurity/offload-cspm/releases/tag/v1.5.0-beta.9) and check its SHA-256 (`16155f5fa23046622ebdfc8e176e0d56fc9713ba9fa2b60353d69c86b78d4f6d`). Then run:

```bash
sudo bash offload-install-1.5.0-beta.9.sh --domain <your-domain>
```

To upgrade an existing install, follow the upgrade steps in [Deployment & Operations](../on-premises/deployment.md#upgrades) with `IMAGE_TAG=1.5.0-beta.9`.

## Upgrade notes

- No new settings or containers on the OffloadSecurity server. The installer takes a backup before upgrading. If backups are turned off on your install, pass `--backup-age-recipient age1...` or `--skip-backup`.
- **Jenkins connections and patch jobs from beta.8 keep working.** Nothing to do.
- **Before rolling back** to beta.8 or earlier, let running campaigns finish. Then remove runners under Patching → Offload Runner, and any Jenkins connection marked "Address and API token come from the Integrations page". Older versions can't use them, or follow a build started through them.

## Changes

- **Use the Jenkins you already connected** (#2384). Patching → Jenkins offers the Jenkins from the Integrations page: select **Use this Jenkins** and choose the patch job. No API token to enter again, and a token you change on the Integrations page applies to patching too. If that Jenkins is moved to another address or removed, no new build starts and the page says why. A build already in Jenkins keeps its servers reserved until its outcome is known.
- **Offload Runner** (#2383), under **Infra Command Center → Patching → Offload Runner**. One container inside your network patches servers with Ansible over SSH. It connects out to OffloadSecurity over https and opens no port. The SSH key and inventory stay on that machine. It runs only the patch playbook, only for jobs signed by your OffloadSecurity, and each job at most once. Campaigns, approvals and the canary step are the same as with Jenkins.

## Before you use the Offload Runner

- It needs a Linux machine with Docker that reaches OffloadSecurity over https and your servers over SSH. **Don't use a server that it patches:** a reboot would stop the runner during its own job.
- That machine must be able to pull `ghcr.io/offloadsecurity/offload-runner`. Sign in with `docker login ghcr.io` if your packages are private.

## Known limits

- **Patching has not yet been run end to end on a live OffloadSecurity, Jenkins or Runner, and Wazuh together.** The Runner was tested by patching Ubuntu and Rocky Linux 8 containers, with the Wazuh result simulated. Use lab servers first. There is no automatic rollback.
- **Jenkins needs an https address** for patching, unless the operator set `JENKINS_ALLOW_HTTP=true`.
- **Wazuh 5:** alerts, active responses, MITRE, SCA, FIM and manager statistics are not supported yet. A server patched down to **zero** vulnerabilities stays "not verified".

## Check after upgrading

1. `/api/health` reports `1.5.0-beta.9`, and `/api/health/ready` answers 200.
2. **Infra Command Center → Patching → Jenkins:** "Use this Jenkins" shows your Integrations address and user, then registers the patch job.
3. **Optional, Patching → Offload Runner:** add a runner and follow the commands on the page. It shows as connected within a minute.
4. **Patching → Campaigns → New campaign:** the preview lists the lab servers with their fixable packages.

**Full changelog (GitHub):** [`v1.5.0-beta.8...v1.5.0-beta.9`](https://github.com/offloadsecurity/offload-cspm/compare/v1.5.0-beta.8...v1.5.0-beta.9)
