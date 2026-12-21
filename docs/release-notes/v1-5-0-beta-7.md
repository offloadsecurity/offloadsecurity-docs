---
title: "1.5.0-beta.7 Release Notes"
sidebar_label: "1.5.0-beta.7"
slug: "/release-notes/1.5.0-beta.7"
description: "Offload Security 1.5.0-beta.7 (21 December 2026, pre-release): every Action Required list starts collapsed, the Cloud Security SSL Certificates tab is removed, and Threat Intelligence KEV counts are corrected."
---

# 1.5.0-beta.7 Release Notes

**Released:** 21 December 2026 · **Type:** Pre-release · **Image tag:** `1.5.0-beta.7` · **Previous pre-release:** [1.5.0-beta.6](./v1-5-0-beta-6.md) · **Built on:** 1.4.0

:::caution[Pre-release]
This beta is for testing, not for production.
:::

All six images are tagged `1.5.0-beta.7`. The backend base image is unchanged from 1.5.0-beta.6 (`offload-cspm-backend-base:49ea3dde54ae`), so an install already on beta.6 pulls only the app layers. `/api/health` reports `1.5.0-beta.7`.

**Seventh beta of the 1.5 line.** A small UI release: every **Action Required** list starts collapsed, the Cloud Security **SSL Certificates** tab is removed, and Threat Intelligence no longer double-counts KEV indicators.

## Install or upgrade

Download the one-file installer from the [GitHub release](https://github.com/offloadsecurity/offload-cspm/releases/tag/v1.5.0-beta.7) and check its SHA-256 (`87d127830768b1ce604ca4d1c7c7d6bd881137b6d1ca42e21aae624a5a4f76ee`). Then run:

```bash
sudo bash offload-install-1.5.0-beta.7.sh --domain <your-domain>
```

To upgrade an existing install, follow the upgrade steps in [Deployment & Operations](../on-premises/deployment.md#upgrades) with `IMAGE_TAG=1.5.0-beta.7`.

## Upgrade notes

- No new settings, containers or API changes. The installer takes a backup before upgrading, as in 1.5.0-beta.6. If backups are turned off on your install, pass `--backup-age-recipient age1...` or `--skip-backup`.
- **The SSL Certificates tab is gone from Cloud Security.** Old links to it open the Coverage tab. The `/api/ssl-monitor/*` endpoints and the domains you registered are unchanged, so scripts keep working.

## Changes

- **Action Required starts collapsed on every module** (#2376). Each panel shows its heading with the counts, the summary chips, any warnings and the Re-check action. Click **Action Required** to open the list; choosing a kind filter opens it too. Each item is still one line until you click it. This applies to Code Command Center, Cloud, Kubernetes, Container, Vulnerability Management, Endpoint, Scan Coverage (App Scan, OpenVAS), Compliance and platform health, SBOM, AI-SPM, DPDP, Asset Inventory, Attack Paths and Threat Intelligence.
- **Cloud Security: SSL Certificates tab removed** (#2377). **Remediation Queue stays**: it lists the tasks the Findings **Fix** button creates.
- **Threat Intelligence: KEV counts corrected** (#2374). A KEV entry's own CVE indicator no longer shows as "1 IOC match", and an indicator stored in several chunks counts once per CVE.

## Check after upgrading

1. `/api/health` reports `1.5.0-beta.7`, and `/api/health/ready` answers 200.
2. **Code Command Center → Overview:** the Action Required panel shows only its heading and chips. Clicking the heading opens the list.
3. **Cloud Security:** the tab bar has no SSL Certificates tab, and Remediation Queue still opens.
4. **Threat Intelligence:** KEV-only CVEs no longer show an IOC match.

**Full changelog (GitHub):** [`v1.5.0-beta.6...v1.5.0-beta.7`](https://github.com/offloadsecurity/offload-cspm/compare/v1.5.0-beta.6...v1.5.0-beta.7)
