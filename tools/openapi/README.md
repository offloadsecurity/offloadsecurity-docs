# API reference files

| File | What | Used by |
| --- | --- | --- |
| `static/api/openapi/<version>.json` | The **published API reference**: operations an API key can call, with the scope each one needs (`x-offload-api-key-scope`) | `/api/reference/`, and readers' tools |
| `tools/openapi/routes/<version>.txt` | The published operations plus the other endpoints the docs name, `METHOD /path` only | `check_doc_endpoints.py` |

Both are generated from the platform at each release tag. The export procedure is in the internal documentation.

## For each release

1. Add the two files for the new version.
2. Add the version to `VERSIONS` in `static/api/reference/index.html`, newest first.
3. Run the check:

```bash
python3 tools/openapi/check_doc_endpoints.py
```

It fails when a `METHOD /api/...` written in `docs/` (checked against the `CURRENT_RELEASE` list) or in `versioned_docs/version-X/` (checked against `routes/X.txt`) is not in that release's list. It runs on every pull request (`.github/workflows/docs-checks.yml`).

When a page names an existing endpoint for the first time, the check fails until the list is regenerated. Regenerate it from the full list; do not add a line by hand without confirming the endpoint exists in that release.
