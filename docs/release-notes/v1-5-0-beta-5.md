---
title: "1.5.0-beta.5 Release Notes"
sidebar_label: "1.5.0-beta.5"
slug: "/release-notes/1.5.0-beta.5"
description: "Offload Security 1.5.0-beta.5 (16 December 2026, pre-release): pages no longer time out under load; read requests get a database time budget, heavy reads take turns, Cloud Coverage is served from a stored summary, and the schedulers run in their own container."
---

# 1.5.0-beta.5 Release Notes

**Released:** 16 December 2026 · **Type:** Pre-release · **Image tag:** `1.5.0-beta.5` · **Previous pre-release:** [1.5.0-beta.4](./v1-5-0-beta-4.md) · **Built on:** 1.4.0

:::caution[Pre-release]
This beta is for testing, not for production. Upgrading adds a `cspm-scheduler` container: see the upgrade notes below.
:::

All six images are tagged `1.5.0-beta.5`. The backend base image is unchanged from 1.5.0-beta.4 (`offload-cspm-backend-base:49ea3dde54ae`), so an install already on beta.4 pulls only the app layers. `/api/health` reports `1.5.0-beta.5`.

**Fifth beta of the 1.5 line.** It fixes the "timeout of 60000ms exceeded" boxes and the "Connection problem" banner seen on busy installs, at the root rather than by raising timeouts. Measurements showed pages timing out because their requests never got a turn, not because they were slow. A few heavy reads, such as a Cloud Coverage load, filled the shared database worker threads. Abandoned requests kept their MongoDB queries running. The schedulers shared the web process. Every check, including the session check, then queued behind them. **Upgrading adds a container: see the upgrade notes.**

## Install or upgrade

Download the one-file installer from the [GitHub release](https://github.com/offloadsecurity/offload-cspm/releases/tag/v1.5.0-beta.5) and check its SHA-256 (`066f6429ff0b827c1dbef050a5f7ad8c6b80085257b8a084ab9b3c099e0c0727`). Then run:

```bash
sudo bash offload-install-1.5.0-beta.5.sh --domain <your-domain>
```

To upgrade an existing install, follow the upgrade steps in [Deployment & Operations](../on-premises/deployment.md#upgrades) with `IMAGE_TAG=1.5.0-beta.5`.

## Pages no longer time out under load

- **Each read request has a database time budget** (#2352).
  - On the default 30-second tier, a page read gives MongoDB at most 20 seconds in total (`REQUEST_DB_BUDGET_SECONDS`).
  - MongoDB stops the query at that point, so its worker thread is freed instead of running on after the browser has given up.
  - The answer is a 503 "server busy, try again" with `Retry-After`, not a hang.
  - An answer that arrives after the budget is never passed off as complete. It is replaced by the same 503, so a part that could not be read never shows as a zero.
- **Heavy reports take turns** (#2352). At most 4 heavy reads run at once per process (`HEAVY_READ_CONCURRENCY`). A further one waits up to 10 seconds for a slot (`HEAVY_READ_WAIT_SECONDS`), then answers "busy". The session check and ordinary pages are never stuck behind them.
- **The API's event loop stays free** (#2352). Spreadsheet exports, the scheduler's job-store read and the rate limiter's Redis calls no longer block the event loop. Redis calls are capped at 250 ms, and after a Redis error the limiter uses its in-memory window for 30 seconds.
- **Cloud Coverage loads at once** (#2352).
  - The Coverage tab is served from a stored summary, rebuilt in the background every 5 minutes. "Re-check now" rebuilds it straight away.
  - The first visit shows "Building…" for a few seconds, and the tab then says when it was last updated.
  - Nothing is capped. A fleet whose Action Required list is too large to store is served the full list live.
- **Schedulers have their own container** (#2354). A new `scheduler` service (`cspm-scheduler`) runs the schedulers and the startup backfills, so they no longer compete with page requests in the `backend` container.

## Clearer messages in the browser

- **Friendly errors** (#2353). "timeout of 60000ms exceeded" is replaced by "The server is busy… your data is safe; try again in a moment".
- **Session check** (#2353). The "can't reach the server" banner needs two failed session checks in a row, and the check has its own 15-second limit.
- **Coverage** (#2353). Coverage dashboards show "Building…" while a summary is first computed, and "Updated … ago" afterwards.

## Measured (1M-finding test database)

| | Before | After |
|---|---|---|
| One Cloud Coverage load | 5.6 s | under 0.1 s (stored summary) |
| 25 Coverage loads at once | 35–39 s each (5 at once) | at most 0.1 s each |
| Session check under that load | up to 18 s | at most 3.5 ms |
| Queries left running after the browser gives up | yes | none |

## Upgrade notes

- **One new container.** The installer and `docker compose up -d` start `cspm-scheduler` automatically.
  - It runs the same backend image with 1 CPU and a 3 GB memory limit (`SCHEDULER_MEM_LIMIT`). Make sure the host has about 3 GB of free memory.
  - The `backend` container no longer runs the schedulers.
  - If you cannot run the extra container, set `BACKEND_SCHEDULER_ENABLED=true` in `.env` to keep the old single-container behaviour.
- **New optional settings**, with defaults that suit most installs:
  - `REQUEST_DB_BUDGET_SECONDS`: default 20; 0 turns it off.
  - `HEAVY_READ_CONCURRENCY`: default 4.
  - `HEAVY_READ_WAIT_SECONDS`: default 10.
  - `MOTOR_MAX_WORKERS`: default 32.
  - `CLOUD_COVERAGE_SNAPSHOT_TTL_SECONDS`: default 300.
  - `RATE_LIMIT_REDIS_TIMEOUT_SECONDS`: default 0.25.
  - `RATE_LIMIT_REDIS_COOLDOWN_SECONDS`: default 30.
  - `STARTUP_BACKFILLS_ENABLED`: by default it follows `SCHEDULER_ENABLED`.

## Not in this release

- **Other heavy pages:** moving other heavy pages onto stored summaries and turning large exports into background jobs comes in the next phase.
- **Smaller review follow-ups:** about ten smaller follow-ups from code review are listed for a later round. None affects data or security.

## Check after upgrading

1. `/api/health` reports `1.5.0-beta.5`, and `/api/health/ready` answers 200.
2. **Containers:** `docker ps` shows `cspm-scheduler` healthy next to `cspm-backend`.
3. **Scheduler logs:** the scheduler container logs the scheduler start-up and the startup backfills. The backend logs "startup background backfills: not run in this process".
4. **Cloud Coverage:** the first visit shows "Building…", then the data with "Updated just now". Reloads are instant.
5. **Session banner:** no "Connection problem" banner while a heavy page loads in another tab.
6. **Busy answers:** under heavy load, a page shows the "server is busy" message instead of "timeout of 60000ms exceeded".


Full changelog: [`v1.5.0-beta.4...v1.5.0-beta.5`](https://github.com/offloadsecurity/offload-cspm/compare/v1.5.0-beta.4...v1.5.0-beta.5) and the `CHANGELOG.md` section for `v1.5.0-beta.5`.
