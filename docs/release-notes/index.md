---
title: "Release Notes"
sidebar_label: "Release Notes"
description: "Offload Security platform releases — what changed in each version, upgrade steps that need an operator, and how the versioned documentation works."
---

# Release Notes

Each platform release is a version number (`MAJOR.MINOR.PATCH`) and a matching set of container image tags. On-premises installs pin a release with `IMAGE_TAG` in `.env` — see [Deployment & Operations](../on-premises/deployment.md#upgrades).

| Version | Released | Type | Notes |
| --- | --- | --- | --- |
| **1.6.0-beta.4** (latest) | 27 December 2026 | Pre-release | [1.6.0-beta.4 release notes](./v1-6-0-beta-4.md) |
| 1.6.0-beta.3 | 26 December 2026 | Pre-release | [1.6.0-beta.3 release notes](./v1-6-0-beta-3.md) |
| 1.6.0-beta.2 | 25 December 2026 | Pre-release | [1.6.0-beta.2 release notes](./v1-6-0-beta-2.md) |
| 1.6.0-beta.1 | 24 December 2026 | Pre-release | [1.6.0-beta.1 release notes](./v1-6-0-beta-1.md) |
| 1.5.0-beta.11 | 23 December 2026 | Pre-release | [1.5.0-beta.11 release notes](./v1-5-0-beta-11.md) |
| 1.5.0-beta.10 | 23 December 2026 | Pre-release | [1.5.0-beta.10 release notes](./v1-5-0-beta-10.md) |
| 1.5.0-beta.9 | 22 December 2026 | Pre-release | [1.5.0-beta.9 release notes](./v1-5-0-beta-9.md) |
| 1.5.0-beta.8 | 22 December 2026 | Pre-release | [1.5.0-beta.8 release notes](./v1-5-0-beta-8.md) |
| 1.5.0-beta.7 | 21 December 2026 | Pre-release | [1.5.0-beta.7 release notes](./v1-5-0-beta-7.md) |
| 1.5.0-beta.6 | 18 December 2026 | Pre-release | [1.5.0-beta.6 release notes](./v1-5-0-beta-6.md) |
| 1.5.0-beta.5 | 16 December 2026 | Pre-release | [1.5.0-beta.5 release notes](./v1-5-0-beta-5.md) |
| 1.5.0-beta.4 | 15 December 2026 | Pre-release | [1.5.0-beta.4 release notes](./v1-5-0-beta-4.md) |
| 1.5.0-beta.3 | 15 December 2026 | Pre-release | [1.5.0-beta.3 release notes](./v1-5-0-beta-3.md) |
| 1.5.0-beta.2 | 3 December 2026 | Pre-release | [GitHub release](https://github.com/offloadsecurity/offload-cspm/releases/tag/v1.5.0-beta.2) |
| 1.5.0-beta.1 | 30 November 2026 | Pre-release | [1.5.0-beta.1 release notes](./v1-5-0-beta-1.md) |
| 1.4.1-beta.13 | 28 November 2026 | Pre-release | [1.4.1-beta.13 release notes](./v1-4-1-beta-13.md) |
| 1.4.1-beta.12 | 28 November 2026 | Pre-release | [1.4.1-beta.12 release notes](./v1-4-1-beta-12.md) |
| 1.4.1-beta.11 | 23 November 2026 | Pre-release | [1.4.1-beta.11 release notes](./v1-4-1-beta-11.md) |
| 1.4.1-beta.10 | 22 November 2026 | Pre-release | [1.4.1-beta.10 release notes](./v1-4-1-beta-10.md) |
| 1.4.1-beta.9 | 21 November 2026 | Pre-release | [1.4.1-beta.9 release notes](./v1-4-1-beta-9.md) |
| 1.4.1-beta.8 | 19 November 2026 | Pre-release | [1.4.1-beta.8 release notes](./v1-4-1-beta-8.md) |
| 1.4.1-beta.7 | 15 November 2026 | Pre-release | [1.4.1-beta.7 release notes](./v1-4-1-beta-7.md) |
| 1.4.1-beta.6 | 14 November 2026 | Pre-release | [1.4.1-beta.6 release notes](./v1-4-1-beta-6.md) |
| 1.4.1-beta.5 | 13 November 2026 | Pre-release | [1.4.1-beta.5 release notes](./v1-4-1-beta-5.md) |
| 1.4.1-beta.4 | 12 November 2026 | Pre-release | [1.4.1-beta.4 release notes](./v1-4-1-beta-4.md) |
| 1.4.1-beta.3 | 9 November 2026 | Pre-release | [1.4.1-beta.3 release notes](./v1-4-1-beta-3.md) |
| 1.4.1-beta.1 | 2 November 2026 | Pre-release | [1.4.1-beta.1 release notes](./v1-4-1-beta-1.md) |
| **1.4.0** (stable) | 31 October 2026 | Beta | [1.4.0 release notes](./v1-4-0.md) |

Pre-releases (`1.4.1-beta.N`, `1.5.0-beta.N`) are builds for testing, not for production. 1.4.1-beta.2 was not published. 1.4.1 never shipped as a final release: the 1.4.1 betas led into the 1.5 line. Up to 1.4.1-beta.13, `/api/health` reported `1.4.0` on every beta; from 1.5.0-beta.1 it reports the release.

**Which docs describe which release:** the docs at the site root describe the latest pre-release, **1.5.0-beta.11**; pages for features added in 1.5.0 carry a *New in 1.5.0* badge. The [1.4.1-beta.8 documentation](/1.4.1-beta.8/) is kept for installs still on a 1.4.1 beta (no docs snapshot was cut for beta.9 to beta.13; their changes are in their release notes). The [1.4.0 documentation](/1.4.0/) is kept for installs on the last final release. Choose any of them from the version menu.

## Versioned documentation

These docs are versioned with the platform. The version selector at the top right shows which release you are reading.

- **The current release** is served at the site root (`docs.offloadsecurity.com/...`). Links to it never change between releases.
- **Earlier releases** stay available under their version number (`docs.offloadsecurity.com/<version>/...`) once a newer release ships, with a banner saying they are no longer the latest.
- **While the root describes a pre-release**, the last final release (1.4.0) stays under its version number without the "no longer maintained" banner, and a notice at the top of every page says which docs you are reading. Superseded pre-release snapshots (1.4.1-beta.8) carry the banner.
- 1.4.0 is the first release published with versioned docs. Earlier releases have no separate documentation snapshot.

:::tip[Which version am I running?]
On-premises: the `IMAGE_TAG` value in your `.env`, or `docker compose -f docker-compose.client.yml images`. Read the docs for that version; if you are on an earlier release than the oldest one listed here, upgrade first.
:::

## Version numbers

| Change | Example | Meaning |
| --- | --- | --- |
| Minor | 1.3.0 → 1.4.0 | A release with new features and fixes. Read the release notes' **Upgrade notes** before moving. |
| Patch | 1.4.0 → 1.4.1 | Fixes on top of a shipped release; no new operator steps unless the notes say so. |
| Major | 1.x → 2.0.0 | Breaking API or deployment changes, called out explicitly. |
| Pre-release suffix | 1.5.0-rc.1 | A release candidate — not for production. |
