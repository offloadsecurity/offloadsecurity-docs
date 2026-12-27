---
title: "Platform Architecture"
description: "How Offload Security works, from collection to reports: how data is collected, analyzed, correlated, prioritized and presented, where it lives, and how SaaS and on-premises deployments differ."
sidebar_label: "Architecture"
sidebar_position: 11
---

# Platform Architecture

This page explains how Offload Security works: how it collects data from your environment, analyzes and correlates it, decides what matters first, and presents the result. It also covers where your data lives and how the SaaS and on-premises deployments differ. **[Data Lake & Single Pane of Glass](./introduction/unified-data-layer.mdx)** covers *why* everything shares one data model.

For a security review that needs more technical depth, [contact us](./trust-and-security.md) for the NDA trust pack.

## How it fits together

```mermaid
flowchart LR
  subgraph S["Your environment"]
    CL["Cloud accounts"]
    CO["Code repositories"]
    CT["Container images<br/>& Kubernetes"]
    WEB["Web apps, APIs<br/>& networks"]
    EP["Endpoints<br/>& connected tools"]
  end

  C["Collect<br/>read-only access,<br/>authorized scans, imports"]
  A["Analyze<br/>misconfigurations, vulnerabilities,<br/>secrets, exposure"]
  R["Correlate<br/>one finding per issue,<br/>linked to assets and controls"]
  P["Prioritize<br/>severity, exploitation,<br/>exposure, business context"]

  subgraph V["Present"]
    D["Dashboards"]
    T["Triage & remediation"]
    G["Risk & compliance"]
    X["Reports, alerts<br/>& tickets"]
  end

  CL --> C
  CO --> C
  CT --> C
  WEB --> C
  EP --> C
  C --> A --> R --> P
  P --> D
  P --> T
  P --> G
  P --> X
```

| Stage | What happens | What you control |
|---|---|---|
| **Collect** | The platform reads configuration, code, images and telemetry with the read-only access you grant, runs the web, API and network scans you authorize, and imports results from the tools you connect. | Which accounts, repositories, clusters and targets are connected, and when scans run |
| **Analyze** | Each source is checked for misconfigurations, known vulnerabilities, exposed secrets and policy violations. | Scan profiles, exclusions, custom rules and policies |
| **Correlate** | Results become one kind of finding on one severity scale. Repeats of the same issue are merged and linked to the asset, control and risk they affect. | Ownership, environments and business context |
| **Prioritize** | Findings are ranked by severity, known exploitation, exploit likelihood, exposure and the importance of the asset. | Triage decisions, exceptions and SLAs |
| **Present** | Dashboards, triage queues, the risk register, compliance status, alerts and reports all read the same findings. | Roles, notifications, schedules and integrations |

You use the platform through the **web app**, the **[REST API](./api-reference/index.md)** or your **[CI/CD pipeline](./cli-and-cicd.md)**. Long scans run in the background, so the web app stays responsive while they work.

## How a scan runs

```mermaid
flowchart LR
  A["Start<br/>by hand, schedule or CI/CD"] --> B["Check<br/>permission and authorization"]
  B --> C["Collect and analyze<br/>the targets in scope"]
  C --> D["Correlate<br/>with earlier results"]
  D --> E["Prioritize"]
  E --> F["Present<br/>findings, alerts, reports"]
```

Key properties:

- **Credentials are decrypted only for the scan that needs them**, and only while it runs.
- **Re-scans update findings rather than duplicate them.** An issue keeps its history and your triage decision from one scan to the next.
- **Each run records what produced it**: the scanner and version, settings, and UTC start and end times. Web, API and network scans also keep the raw output with its SHA-256. Cloud, Kubernetes, container and code runs freeze their findings or report at completion, so a past run can be reported on and compared with another run later.
- **Exports are fingerprinted.** Issued reports carry a SHA-256 digest and can be checked later against what the platform issued.
- Terminal states are **Completed**, **Partial** (some parts failed: usable but incomplete), **Failed**, or **Cancelled**. See [How Cloud Scans Run](./cloud-security/scan-orchestration.md).

## Where your data lives

- **Findings, assets and settings** are stored in the platform's database and always scoped to a team.
- **Larger files**, such as raw scan output kept as evidence, frozen reports and uploaded evidence, are stored on the deployment's file storage or in an S3-compatible bucket.
- **Backups** on an on-premises install are scheduled, encrypted to a key you hold, and periodically restored as a test. See [Deployment & Operations](./on-premises/deployment.md).
- **External services** are called only for the features that need them. AI providers are called only when AI features are enabled. The full list for an on-premises install is in [What needs outbound access](./on-premises/deployment.md#what-needs-outbound-access).

## Deployment models

The same platform runs either as a managed service or entirely inside your environment.

| | **SaaS (managed)** | **On-premises / self-hosted** |
|---|---|---|
| **Where it runs** | Offload-operated cloud | A Docker Compose stack of prebuilt images on your host — see [Deployment & Operations](./on-premises/deployment.md). The agentic-fix services start only under the `agentic-fix` Compose profile. |
| **Where your data lives** | Offload-managed stores, team-isolated | **Entirely within your environment** |
| **Cloud scanning** | Read-only, over the provider APIs | Same |
| **Internal network reach** | — | Internal hosts, private apps / APIs (once `ALLOW_PRIVATE_SCAN_TARGETS` is set), [Wazuh](./on-premises/wazuh-integration.md), Greenbone / OpenVAS |
| **AI features** | Call the external LLM provider (optional) | Call the external LLM provider (optional) — or **disable** them; see [AI Data & Privacy](./ai-threat-intelligence/ai-data-privacy.md) |

For internal-network coverage and on-premises ingestion, see **[On-Premises](./on-premises/index.mdx)**.

:::note[Scanning is read-only; writes are separate]
Across both models, cloud, registry, cluster and code scans only **read** your environment using the read-only credentials you provide. Web, API and network scans send test traffic to their targets. Writes are separate capabilities, each off by default or approval-gated: the Auto-Fix Engine (approved actions, simulated until an operator sets `REMEDIATION_LIVE_EXECUTE=true`), fix pull requests (a branch and a PR, never a merge; agent-written ones also need `AGENTIC_FIX_ENABLED` and run in a disposable sandbox whose only network exit is an egress proxy), pull request comments and checks, tickets in Jira or GitHub / GitLab, and OpenVAS tasks in Greenbone. The full list, with permissions and approval gates, is in [What Offload Reads, Tests and Changes](./what-offload-changes.md).
:::

## Related

- **[Data Lake & Single Pane of Glass](./introduction/unified-data-layer.mdx)** — the shared data model behind every module.
- **[Trust & Security](./trust-and-security.md)** — encryption, tenant isolation, credential and secret handling.
- **[On-Premises](./on-premises/index.mdx)** — self-hosted and air-gapped deployment.
- **[AI Data & Privacy](./ai-threat-intelligence/ai-data-privacy.md)** — what AI features see and how to disable them.
