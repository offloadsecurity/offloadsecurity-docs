---
title: "1.5.0-beta.3 Release Notes"
sidebar_label: "1.5.0-beta.3"
slug: "/release-notes/1.5.0-beta.3"
description: "Offload Security 1.5.0-beta.3 (15 December 2026, pre-release): fixes from the December 2026 enterprise code review and VAPT. Tighter sign-in, roles and API access, scans that no longer report clean when they did not finish, safer findings and compliance data, and safer deploys and upgrades."
---

# 1.5.0-beta.3 Release Notes

**Released:** 15 December 2026 · **Type:** Pre-release · **Image tag:** `1.5.0-beta.3` · **Previous pre-release:** [1.5.0-beta.2](https://github.com/offloadsecurity/offload-cspm/releases/tag/v1.5.0-beta.2) · **Built on:** 1.4.0

:::caution[Pre-release]
This beta is for testing, not for production. Read the [upgrade notes](#upgrade-notes) before upgrading: four of them need a change on your side first.
:::

All six images are tagged `1.5.0-beta.3` and use a new backend base image (`offload-cspm-backend-base:49ea3dde54ae`), so the first pull is large. `/api/health` reports `1.5.0-beta.3`.

This release is almost entirely fixes. Most come from an enterprise code review and a VAPT report from December 2026. None of them adds a module.

## Install or upgrade

Download the one-file installer from the [GitHub release](https://github.com/offloadsecurity/offload-cspm/releases/tag/v1.5.0-beta.3) and check its SHA-256 (`f6bf22c29fad61cb9be644adca27a9c2e476cbd3e751b14faca4f92155cad1b4`). Then run:

```bash
sudo bash offload-install-1.5.0-beta.3.sh --domain <your-domain>
```

To upgrade by hand, follow the new [upgrade steps](../on-premises/deployment.md#upgrades): stop the writers, back up, set `IMAGE_TAG=1.5.0-beta.3`, pull, `up -d`, then check `/api/health/ready`.

## Highlights

### Sign-in, roles and API access

- **A team role now limits the session.** Each request uses the narrower of the account role and the role in the current team. A user demoted in a team loses those rights at once.
- **Modules you hide are refused by the API too.** Hiding a module in Client Menu Visibility used to only remove it from the sidebar. Its API routes now answer 403 `MODULE_DISABLED` for sessions and API keys. Platform admins are exempt.
- **SSO links an existing account only on a verified email.** This closes an account-takeover path on IdPs that let users change their email address. See the [upgrade notes](#upgrade-notes) for Entra ID.
- **Executive dashboard changes need the Manage Assessments permission.** Viewers and auditors can no longer change gap owners, status or roadmap progress, or schedule reports. Scheduled reports go only to team members or to addresses on an allowed domain.
- **Rate limits are per user again behind the bundled web front end.** Before this, the whole install shared one bucket, so five failed sign-ins a minute from anyone blocked everyone.
- **Logged-out sessions stay logged out.** Activity updates can no longer recreate a session after sign-out or undo a team switch. Only a 401 from the session check signs the browser out.
- **Smaller fixes:**
  - Password hashes are compared in constant time.
  - Setup-wizard sessions are bound to their owner.
  - Anonymous health endpoints report liveness only.
  - Secret previews are stored redacted.
  - Finding text sent to the AI is fenced off from the prompt.

### Scans that report what they did

- **A scan that did not finish is never stored as clean.** A tool that exits with an error no longer gives a completed scan. This covers:
  - cloud checks that errored on part of their resources;
  - Kubernetes controls the scan skipped;
  - a dependency scan that found no packages to check;
  - a failed git-history fetch.

  The coverage shows as partial, and those findings stay open.
- **The "SCA" scheduler type is retired.** It had no vulnerability data and stored every run as clean. Use a Code Command Center repository schedule with SCA selected.
- **Scheduled and queued scans are no longer reaped by mistake:**
  - staggered cloud runs;
  - container and code scans waiting in the queue;
  - Kubernetes scans waiting for a free slot.
- **A cloud scan run is marked failed only after its last retry.**
- **AWS scans whose region list leaves out us-east-1 now also check S3 and IAM.**
- **Registry credentials stay in each scan's own process** and are never put in the worker's environment.

### Findings and compliance data

- **Triage survives syncs.** Re-syncs, forced re-syncs and stale snapshots no longer overwrite triage, assignment, SLA or finding age. A sync cleanup that would delete findings now asks for confirmation and is audited.
- **Findings close only when the resource is shown to be gone.** CSPM sync no longer deletes occurrences on a guess. Absence-resolve keeps unexpired suppressions.
- **Compliance credit needs real evidence:**
  - Scan activity alone no longer earns control credit.
  - Evidence without an expiry date now ages out. Older evidence gets a grace period: at least 30 days from your upgrade, and not before 10 January 2027.
- **Attack graph:** public exposure is tracked per source, so a resource that is fixed or deleted stops showing as public.
- **GRC retention keeps open risks, assessments and live BIAs.**
- **Exports:** the DAST, SCA and audit-trail CSV exports no longer contain cells that run as spreadsheet formulas.
- **Kubernetes:** findings can be exported as CSV, Excel or JSON.
- **Container Security:** a whole registry scan job can be exported.

### Operations

- **Renewed TLS certificates are picked up** without restarting the front end. Certificate renewal restarts with the stack.
- **Deploys hand running work back to the queue.** Workers get enough time to finish their current task, so queued scans are not stranded for 24 hours.
- **Failed boot migrations show up.** `/api/health/ready` answers 503 if a critical boot step failed.
- **Containers run with fewer privileges.** All app containers drop every Linux capability. `agent-launcher` reaches Docker through the socket proxy instead of the raw socket.
- **No analytics in shipped builds.**
- **Unknown paths, such as scanner probes, get a 404** instead of the app page.
- **Memory:** requests, scheduled jobs and syncs no longer load a team's whole dataset at once.
- **Kubernetes compliance evidence is one row per cluster and finding**, instead of a new copy for every scan.

## Upgrade notes

**Before upgrading:**

| Change | What to do |
| --- | --- |
| **Upgrade steps changed** | Follow [Upgrades](../on-premises/deployment.md#upgrades): stop the writers (backend, `celery-*` workers, `agent-launcher`, `backup`), take an encrypted backup, then set `IMAGE_TAG`, pull and `up -d`. To roll back, go to the previous `IMAGE_TAG` and restore that backup. |
| **Entra ID SSO, users with a password account** | Enable the optional `xms_edov` claim in the Entra app registration. Without it, an existing password user's first SSO sign-in is refused (403) and they are told to use their password. Accounts already linked to SSO are unaffected. |
| **ECR registry webhooks** | Recreate any ECR webhook that has no SNS topic ARN, this time with the ARN. With `CSPM_WEBHOOK_STRICT_AUTH=true`, events to a webhook without one are refused. |
| **Partner tool API** | `/tool/api/v1/security` answers 404 until `TOOL_API_SHARED_SECRET` is set in `.env`. The partner then sends it as `X-Tool-Api-Key`. |

**Changes to expect after upgrading:**

| Change | What to expect |
| --- | --- |
| **Hidden modules** | Scripts, CI jobs and API keys that call a module hidden in Client Menu Visibility now get 403. |
| **"SCA" schedules** | Each run is stored as failed. Move them to Code Command Center. |
| **Compliance scores** | They may drop: scan activity no longer earns credit, and evidence with no expiry date starts to expire after the grace period. The score method moves to version 8, so trend charts mark the change instead of showing it as drift. |
| **Coverage** | Partial more often, wherever a tool did not finish. |
| **Deploy time** | `docker compose up -d` can take up to 30 minutes while a busy worker finishes its task. `--timeout N` shortens it once. |
| **Removed settings and routes** | `ALLOW_PUBLIC_REGISTRATION` was never read, so remove it from `.env`. `/api/ai-security-test/*` is gone. |
| **Compose files** | Database and cache healthchecks no longer contain passwords, and every container drops all Linux capabilities. If you keep a compose override for these services, update it. If your TLS certificate files are bind-mounted from the host, check that the front end can still read them. |
| **Frontend image** | Rebuild it for the TLS reload, the 404 handling and the analytics change. |
| **Large `evidence_store`** | Before deploying, pre-build the new indexes off-peak with `docs/onbox/k8s-evidence-cleanup/01-indexes.js`. The same kit cleans up the per-scan rows already stored. |
| **AI Access (GCP)** | After upgrading, re-run the identity analysis and click **Refresh now** on AI Access. |
| **Rollback** | The attack graph, GCP organisation scan rows and GRC retention changes are forward-only. Do not run an older image against the upgraded database. If you must roll back, restore the backup, then run a full CSPM sync. |

The full list of upgrade notes is in `CHANGELOG.md` in the platform repository, under this release.

## Known issues

These changes passed the full test suites but have not yet been checked on a live install:
- a TLS certificate renewal;
- an upgrade and a restore rehearsal;
- startup with the reduced container privileges;
- a GCP cloud scan;
- cloud check error attribution on real output;
- two PDF exports at the same time;
- an AWS scan without us-east-1;
- a deploy while a scan is running.

Full engineering record: `CHANGELOG.md` in the platform repository.
