---
title: "1.5.0-beta.4 Release Notes"
sidebar_label: "1.5.0-beta.4"
slug: "/release-notes/1.5.0-beta.4"
description: "Offload Security 1.5.0-beta.4 (15 December 2026, pre-release): startup data updates finish on large installs; the scheduler stays active while it is busy and only one runs at a time; Action Required starts collapsed on coverage dashboards."
---

# 1.5.0-beta.4 Release Notes

**Released:** 15 December 2026 · **Type:** Pre-release · **Image tag:** `1.5.0-beta.4` · **Previous pre-release:** [1.5.0-beta.3](./v1-5-0-beta-3.md) · **Built on:** 1.4.0

:::caution[Pre-release]
This beta is for testing, not for production. No upgrade step needs a change on your side.
:::

All six images are tagged `1.5.0-beta.4`. An install already on beta.3 downloads only what changed. `/api/health` reports `1.5.0-beta.4`.

This is a small release. It follows up a scheduler incident from 15 December 2026:
- after a restart, the backend and the scheduler both ran the startup data backfills at the same time;
- one backfill timed out and started over on every boot, keeping the database near 200% CPU;
- the scheduler then ran out of memory and stopped.

## Install or upgrade

Download the one-file installer from the [GitHub release](https://github.com/offloadsecurity/offload-cspm/releases/tag/v1.5.0-beta.4) and check its SHA-256 (`07ccd2febe648ea97f131455862e11f26a43c5d8634d7bb4362c1c00fe788df7`). Then run:

```bash
sudo bash offload-install-1.5.0-beta.4.sh --domain <your-domain>
```

To upgrade an existing install, follow the upgrade steps in [Deployment & Operations](../on-premises/deployment.md#upgrades) with `IMAGE_TAG=1.5.0-beta.4`.

## Highlights

### Startup and the scheduler

- **Only one process runs the startup backfills**; the others skip them for that boot.
- **The evidence scope backfill finishes on large installs.** If it is interrupted, the next boot resumes where it stopped instead of starting over.
- **The scheduler stays active while it is busy**, for at most `SCHEDULER_LOOP_STALL_MAX_SECONDS` (default 900). After that, a standby takes over.
- **Only one scheduler runs at a time**, including after a takeover.
- **Two startup scans run once, not on every boot.**
  - Each is skipped after a complete pass and re-run every `STARTUP_BACKFILL_REVERIFY_DAYS` days (default 30; 0 = every boot).

### Dashboards

- **Action Required starts collapsed on every coverage dashboard.** Click it to see the items.

## Upgrade notes

No action is needed. Both new settings are optional:

| Setting | Default | What it does |
| --- | --- | --- |
| `SCHEDULER_LOOP_STALL_MAX_SECONDS` | `900` | How long a busy scheduler stays active before a standby takes over. |
| `STARTUP_BACKFILL_REVERIFY_DAYS` | `30` | How often the two once-only startup scans re-run; `0` runs them on every boot. |

## Known issues

- **Not yet checked on a live install.** These changes passed the full test suites only.
- **Some slow queries remain.** Some slow queries on large installs, seen in the same incident, are not fixed in this release.
