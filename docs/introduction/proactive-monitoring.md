---
title: "Proactive Monitoring (Action Required)"
sidebar_label: "Proactive Monitoring"
sidebar_position: 5
new_in: 1.5.0
description: "How every module's Action Required list works: one deduplicated alert per coverage or hygiene gap, a quiet first run, reminders as a gap ages, automatic resolution once the gap is closed, and Not assessed instead of a false clean."
---

# Proactive Monitoring (Action Required)

Findings tell you what a scan found. They don't tell you what was never scanned, what stopped being checked, or what is about to go overdue. Each module's **Action Required** list covers that: it names the asset and the gap, ranks it, says why it matters, and gives the fix.

Code Command Center, Cloud Security, Kubernetes, Container Security and Endpoint Security got their lists in 1.4.1-beta.13. From 1.5.0 every other module has one too.

## How it works

The same rules apply in every module:

- **The list starts collapsed.** The heading shows the counts, the summary chips and the Re-check action. Click **Action Required** to open the list; choosing a kind filter opens it too. Each item is one line until you click it for its reason and details.
- **Each item** shows the asset and the gap, a **priority** with the factors behind it (gap severity, asset criticality, exposure and age), the **reason**, how long it has been **pending**, and a **fix**: a one-click action where the platform can do it, otherwise the exact steps or commands.
- **A monitor per module** runs in the background (daily; the platform-health monitor runs hourly) and records **one deduplicated alert per gap**. The same gap seen again refreshes that alert without notifying again.
- **The first run is quiet.** On a team's first run the existing backlog is recorded without a notification per item, and one summary is sent per module. Later runs notify each new gap.
- **Reminders** go out as a gap ages: by default at 7, 30 and 90 days pending (1, 7 and 30 days for platform health and for DPDP breach items).
- **Alerts resolve on their own** once a later scan or sync shows the gap closed. A run that couldn't read what it needs resolves nothing.
- **Not assessed, never clean.** If the platform couldn't check something (a source is unreachable, a read failed, data isn't cached), the item says **Not assessed**. It is never counted as covered.

Alerts appear in [Alerts](../vulnerability-risk/alerts.md) and go to your [notification channels](../integrations/notifications.md) like other alerts.

## What each module checks

| Module | Gaps it raises | Since |
| --- | --- | --- |
| [Code Command Center](../security-scanning/code/index.md) | repositories never scanned, with no recurring schedule, or missing a required scan type | 1.4.1-beta.13 |
| [Cloud Security](../cloud-security/index.md) | accounts or projects discovered but not onboarded; paused or failing scans; accounts never or not recently scanned, or with no schedule; credentials rejected or old; AWS regions outside the scan scope that still hold assets | 1.4.1-beta.13 |
| [Kubernetes](../security-scanning/kubernetes/index.md) | clusters discovered but not connected, never scanned, failing, due or stale, or unscheduled; running images never scanned; exposed workloads on images with critical vulnerabilities | 1.4.1-beta.13 |
| [Container Security](../security-scanning/containers/index.md) | registry images never scanned or stale; running images with no scan; end-of-life base OS; newer base OS point release available | 1.4.1-beta.13 |
| [Endpoint Security](../on-premises/endpoint-security.md) | cloud VMs with no Wazuh agent; agents disconnected, never connected or outdated; OS patches available (a kernel patch also says a reboot is needed) | 1.4.1-beta.13 |
| [Vulnerability Management](../vulnerability-risk/vulnerability-management/index.mdx#action-required) | KEV-listed or high-EPSS findings on exposed or business-critical assets; SLAs due soon; risk exceptions and accepted risks ending soon; critical and high findings with no owner | 1.5.0 |
| [SBOM and supply chain](../security-scanning/code/sbom-and-licenses.md#action-required) | scanned repositories or images with no SBOM; stale SBOMs; components with a CISA KEV CVE; denied license categories; deprecated or unmaintained components | 1.5.0 |
| [App Scan (DAST)](../security-scanning/app-scan.md#action-required) | internet-facing web endpoints no target covers; targets never scanned, failing, stalled, stale or unscheduled; authenticated targets whose login keeps failing | 1.5.0 |
| [OpenVAS](../on-premises/openvas-scanning.md#action-required) | scanner unreachable or login rejected; stale feeds; failing tasks; hosts never scanned or stale | 1.5.0 |
| [Compliance](../compliance/compliance-dashboard.md#action-required) | stale or missing evidence; controls never assessed; failing evidence collectors and schedules; frameworks not scored recently | 1.5.0 |
| [Platform health](../integrations/capability-health.md#action-required) | failing integrations, notification channels and SIEM forwarding; stale or degraded integrations; Docker unavailable; scanner images missing; scan lanes offline; queue backlog; backups failing or unverified | 1.5.0 |
| [AI-SPM](../ai-threat-intelligence/ai-spm.md#action-required) | AI resources in the cloud that are not registered; registered models never assessed; high-risk AI alerts open too long | 1.5.0 |
| [Threat Intelligence](../ai-threat-intelligence/threat-intelligence.md#action-required) | failing or stale feeds; IOC matches left untriaged (one item per asset or indicator) | 1.5.0 |
| [Asset Inventory](../cloud-security/asset-inventory.md#action-required) | exposed or production assets with no owner or criticality; assets not seen recently; new assets with no scanner result (grouped per cloud account) | 1.5.0 |
| [Attack Paths](../cloud-security/attack-paths.md#action-required) | open critical paths to data stores (ranked higher when nobody is working them); paths that grew; stale or missing analysis | 1.5.0 |
| [DPDP](../compliance/dpdp-privacy.md#action-required) | CERT-In (6 h) and Data Protection Board (72 h) breach reports near or past due; Data Principals not notified; DPIAs and vendor assessments expiring; processing with no lawful basis | 1.5.0 |

Some gaps show up in two modules on purpose. For example, Kubernetes raises "running image never scanned" per cluster, and Container Security raises it per image.

## Settings

On-premises installs can tune the thresholds in `.env`. Every setting is optional and listed blank in `.env.example`; a blank value keeps the default. Reminder settings take comma-separated day counts. Run `docker compose -f docker-compose.client.yml up -d` after changing `.env`.

| Module | Setting | Default |
| --- | --- | --- |
| Code Command Center | `CCC_REQUIRED_SCAN_TYPES` | `secrets,sast,sca,iac` |
| Cloud Security | `CLOUD_COVERAGE_SCAN_STALE_DAYS` · `CLOUD_CREDENTIAL_ROTATION_WARN_DAYS` / `CLOUD_CREDENTIAL_ROTATION_MAX_DAYS` · `CLOUD_COVERAGE_REMINDER_DAYS` | 7 · 60 / 90 · 7,30,90 |
| Kubernetes | `K8S_COVERAGE_SCAN_DUE_DAYS` · `K8S_COVERAGE_STALE_DAYS` | 7 · 30 |
| Container Security | `CONTAINER_COVERAGE_SCAN_STALE_DAYS` · `CONTAINER_COVERAGE_REMINDER_DAYS` | 7 · 7,30,90 |
| Endpoint Security | `ENDPOINT_AGENT_DISCONNECTED_HOURS` · `ENDPOINT_COVERAGE_SYNC_STALE_HOURS` · `ENDPOINT_COVERAGE_REMINDER_DAYS` | 24 · 6 · 7,30,90 |
| Vulnerability Management | `VM_ACTION_EPSS_THRESHOLD` · `VM_ACTION_SLA_WARN_DAYS` · `VM_ACTION_EXCEPTION_WARN_DAYS` · `VM_ACTION_REMINDER_DAYS` (`off` turns reminders off) | 0.5 · 3 · 14 · 7,30,90 |
| SBOM and supply chain | `SBOM_COVERAGE_STALE_DAYS` · `SBOM_LICENSE_DENY_CATEGORIES` · `SBOM_COVERAGE_REMINDER_DAYS` | 30 · `network_copyleft,strong_copyleft,commercial_restrictive` · 7,30,90 |
| App Scan | `APP_SCAN_COVERAGE_STALE_DAYS` · `APP_SCAN_AUTH_FAIL_RUNS` · `APP_SCAN_COVERAGE_REMINDER_DAYS` | 30 · 2 · 7,30,90 |
| OpenVAS | `OPENVAS_COVERAGE_STALE_DAYS` · `OPENVAS_FEED_STALE_DAYS` · `OPENVAS_COVERAGE_REMINDER_DAYS` | 30 · 7 · 7,30,90 |
| Compliance | `COMPLIANCE_EVIDENCE_MAX_AGE_DAYS` · `COMPLIANCE_ASSESSMENT_MAX_AGE_DAYS` · `COMPLIANCE_ACTION_REMINDER_DAYS` | 90 · 7 · 7,30,90 |
| Platform health | `PLATFORM_HEALTH_QUEUE_BACKLOG` (messages waiting in one queue) · `PLATFORM_HEALTH_REMINDER_DAYS` | 500 · 1,7,30 |
| AI-SPM | `AI_SPM_HIGH_RISK_PENDING_DAYS` · `AI_SPM_COVERAGE_REMINDER_DAYS` | 14 · 7,30,90 |
| Threat Intelligence | `THREAT_INTEL_FEED_STALE_HOURS` (or twice the feed's own refresh interval, if longer) · `THREAT_INTEL_TRIAGE_HOURS` · `THREAT_INTEL_COVERAGE_REMINDER_DAYS` | 48 · 24 · 7,30,90 |
| Asset Inventory | `ASSET_ACTION_NOT_SEEN_DAYS` · `ASSET_ACTION_NEW_DAYS` · `ASSET_ACTION_NEW_GRACE_DAYS` · `ASSET_ACTION_REMINDER_DAYS` | 7 · 14 · 2 · 7,30,90 |
| Attack Paths | `ATTACK_PATH_UNWORKED_DAYS` · `ATTACK_PATH_ANALYSIS_STALE_DAYS` · `ATTACK_PATH_ACTION_REMINDER_DAYS` | 7 · 7 · 7,30,90 |
| DPDP | `DPDP_ACTION_EXPIRY_WARN_DAYS` · `DPDP_ACTION_REMINDER_DAYS` · `DPDP_BREACH_REMINDER_DAYS` · `DPDP_CERT_IN_WARNING_HOURS` · `DPDP_DPB_WARNING_HOURS` (0 = no advance warning) | 30 · 7,30,90 · 1,7,30 · 2 · 24 |

The DPDP breach deadlines themselves (6 h for CERT-In, 72 h for the Board) are fixed by the breach module, not settings.

## After an upgrade

Expect one summary per module per team on the first run, then notifications only for new gaps. If the first summary lists something you know is covered, open the item: the reason says what the platform saw, or that it couldn't check (**Not assessed**).

## Related

- [Alerts](../vulnerability-risk/alerts.md)
- [Notifications](../integrations/notifications.md)
- [Data Collection Health](../integrations/capability-health.md)
- [1.5.0-beta.1 release notes](../release-notes/v1-5-0-beta-1.md)
