---
title: "1.5.0-beta.4 Release Notes"
sidebar_label: "1.5.0-beta.4"
slug: "/release-notes/1.5.0-beta.4"
description: "Offload Security 1.5.0-beta.4 (15 December 2026, pre-release): startup backfills run in one process and finish on large installs; the scheduler keeps its lease while busy and every scheduler stops when the lease is lost; Action Required starts collapsed on coverage dashboards."
---

# 1.5.0-beta.4 Release Notes

**Released:** 15 December 2026 · **Type:** Pre-release · **Image tag:** `1.5.0-beta.4` · **Previous pre-release:** [1.5.0-beta.3](./v1-5-0-beta-3.md) · **Built on:** 1.4.0

:::caution[Pre-release]
This beta is for testing, not for production. No upgrade step needs a change on your side.
:::

All six images are tagged `1.5.0-beta.4`. The backend base image is unchanged from 1.5.0-beta.3 (`offload-cspm-backend-base:49ea3dde54ae`), so an install already on beta.3 pulls only the app layers. `/api/health` reports `1.5.0-beta.4`.

This is a small release. It follows up a scheduler incident from 15 December 2026:
- after a restart, the backend and the scheduler both ran the startup data backfills at the same time;
- one backfill timed out and started over on every boot, keeping Mongo near 200% CPU;
- the scheduler then lost its leader lease and was killed for running out of memory.

## Install or upgrade

Download the one-file installer from the [GitHub release](https://github.com/offloadsecurity/offload-cspm/releases/tag/v1.5.0-beta.4) and check its SHA-256 (`07ccd2febe648ea97f131455862e11f26a43c5d8634d7bb4362c1c00fe788df7`). Then run:

```bash
sudo bash offload-install-1.5.0-beta.4.sh --domain <your-domain>
```

To upgrade an existing install, follow the upgrade steps in [Deployment & Operations](../on-premises/deployment.md#upgrades) with `IMAGE_TAG=1.5.0-beta.4`.

## Highlights

### Startup and the scheduler

- **One process runs the startup backfills.** Whichever process takes a Redis lock first runs them; the others skip them for that boot. If Redis is unreachable, they run as before.
- **The evidence scope backfill finishes on large installs.** It used to make three passes over the whole evidence store; it now reads the matching rows once and updates them 1,000 at a time. If it is interrupted, the next boot resumes where it stopped instead of starting over.
- **The scheduler keeps its lease while it is busy.** A background thread renews the leader lease while the scheduler's event loop is stalled. It does this for at most `SCHEDULER_LOOP_STALL_MAX_SECONDS` (default 900), then lets a standby take over.
- **Every scheduler stops when the lease is lost.** Before, 15 of the in-process schedulers kept running after a lost lease.
- **Two startup scans run once, not on every boot.**
  - These are the cloud occurrence re-key and the CCC identity backfills.
  - Each is skipped after a complete pass and re-run every `STARTUP_BACKFILL_REVERIFY_DAYS` days (default 30; 0 = every boot).

### Dashboards

- **Action Required starts collapsed on every coverage dashboard.** Click it to see the items.

## Upgrade notes

No action is needed. Both new settings are optional:

| Setting | Default | What it does |
| --- | --- | --- |
| `SCHEDULER_LOOP_STALL_MAX_SECONDS` | `900` | How long the scheduler keeps its lease while its event loop is stalled. |
| `STARTUP_BACKFILL_REVERIFY_DAYS` | `30` | How often the two once-only startup scans re-run; `0` runs them on every boot. |

## Known issues

- **Not yet checked on a live install.** These changes passed the full test suites only.
- **Slow aggregate queries remain.** Some slow aggregate queries on large vulnerability and findings collections, seen in the same incident, are not fixed in this release.

Full engineering record: `CHANGELOG.md` in the platform repository, under this release.
