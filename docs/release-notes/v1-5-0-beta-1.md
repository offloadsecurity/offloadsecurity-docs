---
title: "1.5.0-beta.1 Release Notes"
sidebar_label: "1.5.0-beta.1"
slug: "/release-notes/1.5.0-beta.1"
description: "Offload Security 1.5.0-beta.1 (30 November 2026, pre-release): the first beta of the 1.5 line. Every module now has proactive Action Required monitoring, Kubernetes scans run Trivy for configuration checks only, code findings reach the findings lake, reports get a longer timeout, and registry scans can target the newest images."
---

# 1.5.0-beta.1 Release Notes

**Released:** 30 November 2026 · **Type:** Pre-release · **Image tag:** `1.5.0-beta.1` · **Previous pre-release:** [1.4.1-beta.13](./v1-4-1-beta-13.md) · **Built on:** 1.4.0

:::caution[Pre-release]
This beta is for testing, not for production. The current documentation describes this release. The [1.4.0 documentation](/1.4.0/) describes the last final release; the [1.4.1-beta.8 documentation](/1.4.1-beta.8/) is kept for installs still on a 1.4.1 beta.
:::

This is the first beta of the 1.5 line. Before it, pre-releases were numbered `1.4.1-beta.N` and `/api/health` kept reporting `1.4.0`. From this release on, **`/api/health` reports the release version** (`1.5.0-beta.1`).

## Install or upgrade

Download the one-file installer from the [GitHub release](https://github.com/offloadsecurity/offload-cspm/releases/tag/v1.5.0-beta.1), check its SHA-256 (`3f30cf4132ef0c154e3b80cf1396f47d4400896e7c4925488171d832f0dc262c`), then run:

```bash
sudo bash offload-install-1.5.0-beta.1.sh --domain <your-domain>
```

All six images are tagged `1.5.0-beta.1`. The backend base image is the same one 1.4.1-beta.12 and beta.13 used (`offload-cspm-backend-base:03e51c003615`), so the pull is small. The two fixes that beta.13 carried only on its release branch (#2192, #2198) are now in the main build.

## Highlights

### Proactive monitoring in every module

1.4.1-beta.13 added an **Action Required** list to Code Command Center, Cloud Security, Kubernetes, Container Security and Endpoint Security. This release adds it to every other module. Each list names the asset and the gap, ranks it, and gives a fix. A monitor records **one deduplicated alert per gap**, sends a single summary on each team's first run, reminds as the gap ages, and **resolves the alert on its own** once a later scan or sync shows the gap closed. Anything the platform could not check is shown as **Not assessed**, never as clean. See [Proactive Monitoring](../introduction/proactive-monitoring.md).

| Module | Gaps it raises |
| --- | --- |
| [Vulnerability Management](../vulnerability-risk/vulnerability-management/index.mdx#action-required) | KEV-listed or high-EPSS findings on exposed or business-critical assets; SLAs due soon; risk exceptions and accepted risks ending soon; critical and high findings with no owner |
| [SBOM and supply chain](../security-scanning/code/sbom-and-licenses.md#action-required) | scanned repositories or images with no SBOM; stale SBOMs; components with a CISA KEV CVE; denied license categories; deprecated or unmaintained components |
| [App Scan (DAST)](../security-scanning/app-scan.md#action-required) | internet-facing web endpoints no target covers; targets never scanned, failing, stalled, stale or unscheduled; authenticated targets whose login keeps failing |
| [OpenVAS](../on-premises/openvas-scanning.md#action-required) | scanner unreachable or login rejected; stale feeds; failing tasks; hosts never scanned or stale |
| [Compliance](../compliance/compliance-dashboard.md#action-required) | stale or missing evidence; controls never assessed; failing evidence collectors and schedules; frameworks not scored recently |
| [Platform health](../integrations/capability-health.md#action-required) | failing integrations, notification channels and SIEM forwarding; stale or degraded integrations; Docker unavailable; scanner images missing; scan lanes offline; queue backlog; backups failing or unverified |
| [AI-SPM](../ai-threat-intelligence/ai-spm.md#action-required) | AI resources in the cloud that are not registered; registered models never assessed; high-risk AI alerts open too long |
| [Threat Intelligence](../ai-threat-intelligence/threat-intelligence.md#action-required) | failing or stale feeds; IOC matches left untriaged |
| [Asset Inventory](../cloud-security/asset-inventory.md#action-required) | exposed or production assets with no owner or criticality; assets not seen recently; new assets with no scanner result |
| [Attack Paths](../cloud-security/attack-paths.md#action-required) | open critical paths to data stores (ranked higher when nobody is working them); paths that grew; stale or missing analysis |
| [DPDP](../compliance/dpdp-privacy.md#action-required) | CERT-In (6 h) and Data Protection Board (72 h) breach reports near or past due; Data Principals not notified; DPIAs and vendor assessments expiring; processing with no lawful basis |

### Kubernetes scans

- **Trivy runs configuration checks only** (`--scanners misconfig,rbac`). It no longer pulls every workload image to match CVEs. On large clusters that step ran the scan worker out of memory and into its timeout. Vulnerabilities inside workload images come from [Container Security](../security-scanning/containers/index.md); each Kubernetes scan record says so (`not_covered`). A failed scan's stored error now starts with Trivy's FATAL line.
- **A refused write is no longer a coverage gap.** Kubescape's refused `create events` call used to mark every scan partial and stopped that namespace's findings from auto-resolving. Only refused reads count now. A refused impersonation still counts.
- A cluster-wide `secrets` read denial still makes a scan partial. Granting that permission gives the scan credential every Secret in the cluster, so decide per cluster.

### Newest-image registry scans

- Bulk scan jobs and schedules can scan the **newest 1 to 50 images of each repository** instead of every matching image. Tagged images are preferred over untagged digests, and images already scanned are skipped. See [Registries](../security-scanning/containers/registries.md#scan-the-newest-images).
- **Scan latest after sync** (per registry) scans the newest unscanned image of each repository after every sync. It is **off** for every registry until you turn it on, because it adds scan-worker load.
- Google Artifact Registry is now listed newest first, so the 10,000-images-per-repository limit drops the oldest pushes rather than arbitrary ones.

### Other fixes

- **Code findings reach the findings lake.** On large teams the per-team sync ran the code steps last, behind a long cloud step, and they were cut off on every run. Repository scan findings then never reached consolidated reports or Vulnerability Management. They now run as their own task with every per-team sync and about a minute after each Code Command Center scan.
- **Report downloads no longer time out at 30 seconds.** Report generation now has its own timeout: 500 s soft (logged as over budget) and 870 s hard, under nginx's 900 s. See [Deployment & Operations](../on-premises/deployment.md#request-timeouts).
- **Prowler:** a run that reaches its time limit also stops its container.

## Upgrade notes

| Change | What to do |
| --- | --- |
| **New notifications** | Eleven new monitors run on the maintenance worker: ten daily, plus an hourly platform-health monitor. Each team's first run is quiet (one summary per module). After that, new gaps notify and reminders follow. Check that your notification channels are the ones you want before upgrading. |
| **New optional settings** | All are documented blank in `.env.example`; blank keeps the default. See [Proactive Monitoring](../introduction/proactive-monitoring.md#settings) and [Deployment & Operations](../on-premises/deployment.md#request-timeouts). Nothing needs to be set to upgrade. |
| **Code Command Center schedules** | If you have not done so since 1.4.1-beta.13: open each schedule saved while running 1.4.1-beta.12 and save it again. Those schedules ran as Full scans on GitHub whatever was chosen. |
| **Large cloud accounts** | The `DISCOVERY_*` and `PROWLER_*` limits from 1.4.1-beta.13 still apply. See the [1.4.1-beta.13 notes](./v1-4-1-beta-13.md#upgrade-notes). |
| **Compose and database** | No compose change and no database migration in this release. |

## Known issues

- DPDP rule citations in breach and DPIA records still need counsel's confirmation.
- The proactive monitors have not yet been checked against a large production data set. Compare each module's Action Required list with what you know is missing before relying on it.

Full engineering record: `CHANGELOG.md` in the platform repository.
