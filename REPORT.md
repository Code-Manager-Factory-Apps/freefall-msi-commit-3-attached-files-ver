# Release verification report

**Status:** blocked for hosted release verification.
**Specified base:** `freefall-msi-commit-3-attached-files-ver@c5efb0a1` (per `SPEC.md`).
**Lane snapshot commit:** `24ea567289449b3e67a85896bf4a08956d0d7b8b` (recorded by the earlier isolated lane; **not verifiable from this directory** because `site/` contains no `.git` metadata).
**Baseline parity:** unverified locally (`git_metadata_present: false`). Because no `.git` history is present in this snapshot, commit ancestry and full file-tree parity against `c5efb0a1` must be checked in the push-enabled Git repository before pushing.
**Repository:** not established; this snapshot has no configured Git remote (`scripts/run_release_pipeline.py` defaults to `Code-Manager-Factory-Apps/freefall-v0-6-0-windows-msi-signed-rebui`, and the workflow checks out upstream `walidboulanouar/freefall`, but no local Git remote verifies the push target).

## Verified SHA-256

```text
2e5d2ccf13fd734d16912a0c0e59185a3d9d2b6bcc8d8b0c119ee485fda3918a  .github/workflows/build-signed-msi.yml
a6407348f1b63ee113a2f9fe8727c88fd961c289206d4227cdc4dc3264e26396  scripts/verify-and-scan-msi.ps1
4104b2ce97306c875b662a6f2130e26fc2f7a49bb6c9d56cc4314f182b1075cd  scripts/compare-msi-contents.ps1
9280dfa75587bf8179501d3ab066061225edda20ca679c0cc79069e92a76d8b2  scripts/build-and-sign-msi.ps1
```

All four files are present in this tree and match their required SHA-256 digests. All three attached files passed `cmp -s` against their source attachments (exit 0). Sizes: workflow 22,509 B; verify script 8,383 B; compare script 23,090 B; untouched build wrapper 16,666 B.

## Local pre-release gates

| Command | Result | Evidence |
| --- | --- | --- |
| `python3 scripts/validate_inputs.py --root .` | PASS, exit 0 | 11 required files present; `.github/workflows/build-signed-msi.yml` present and all 13 workflow action references match pinned SHAs; 0 errors |
| `python3 scripts/check_secret_hygiene.py --root .` | PASS, exit 0 | 31 files scanned; 0 findings; 0 extra files |
| `python3 scripts/acceptance_gate.py --root . --pre-release` | PASS, exit 0 | Overall PASS; release tooling and input validation pass |
| `find . -path './.git' -prune -o -type l -print \| wc -l` | PASS, exit 0 | 0 symlinks |

## Hosted workflow status

No push or hosted workflow run was executed. The exact blockers are: (1) this workspace snapshot has no `.git` metadata or configured remote; and (2) `gh auth status` exits 1 (`You are not logged into any GitHub hosts`). Therefore the following hosted stages are **not run / unverified**:

- **GitHub Actions run ID & step conclusions:** `not_run` (`null`)
- **Microsoft Defender (`MpCmdRun.exe`) raw output & threat lines:** `not_run` (`null` — no scan result or zero-threat claim is established)
- **Diagnostic build log (`diag/out/build.log`):** `not_run` (`null`)
- **MSI content comparison (step 11), Linux ClamAV/VirusTotal/hygiene/evidence jobs, and `Publish Release v0.6.0-signed`:** `not_run` (`null`)

The integrator must apply the verified commit on top of `freefall-msi-commit-3-attached-files-ver@c5efb0a1` in an authenticated, push-enabled Git checkout, confirm `git diff` scope and the three SHA-256 digests, push `main`, watch the Actions run, and record the resulting run ID, step conclusions, Defender raw output / threat lines, and published release asset.
