# Release verification report

**Status:** blocked for hosted release verification.
**Lane commit:** `24ea567289449b3e67a85896bf4a08956d0d7b8b`
**Base SHA:** not supplied in the slice brief.
**Repository:** not established; this checkout has no configured Git remote. The workflow references upstream `walidboulanouar/freefall`, but no local remote identifies the push target.

## Verified SHA-256

```text
2e5d2ccf13fd734d16912a0c0e59185a3d9d2b6bcc8d8b0c119ee485fda3918a  .github/workflows/build-signed-msi.yml
a6407348f1b63ee113a2f9fe8727c88fd961c289206d4227cdc4dc3264e26396  scripts/verify-and-scan-msi.ps1
4104b2ce97306c875b662a6f2130e26fc2f7a49bb6c9d56cc4314f182b1075cd  scripts/compare-msi-contents.ps1
9280dfa75587bf8179501d3ab066061225edda20ca679c0cc79069e92a76d8b2  scripts/build-and-sign-msi.ps1
```

All four observed hashes match their required digests. The three attached files also passed `cmp -s` against their specified input files (each exit 0). Sizes: workflow 22,509 B; verify script 8,383 B; compare script 23,090 B; untouched build wrapper 16,666 B.

## Local pre-release gates

| Command | Result | Evidence |
| --- | --- | --- |
| `python3 scripts/validate_inputs.py --root .` | PASS, exit 0 | 11 required files present; all 13 workflow action references pinned; no errors |
| `python3 scripts/check_secret_hygiene.py --root .` | PASS, exit 0 | 33 files scanned; 0 findings; 0 extra files |
| `python3 scripts/acceptance_gate.py --root . --pre-release` | PASS, exit 0 | Overall PASS; release tooling and input validation pass |
| `find . -path './.git' -prune -o -type l -print \| wc -l` | PASS, exit 0 | 0 symlinks |

Hash verification and byte comparisons passed as listed above. `git status --short` was clean before writing these two reports.

## Hosted workflow status

No push or workflow run was attempted. The exact blockers are: (1) no `remote.*` entry is configured (`git config --get-regexp '^remote\\.'` exited 1); (2) `gh auth status` exited 1 and reported that no GitHub host is logged in; and (3) this isolated executor lane explicitly forbids `git push`. Therefore there is no observed Actions run ID, workflow conclusion, step conclusion, Defender output, `diag/out/build.log`, or verified `v0.6.0-signed` release asset. No Defender scan result or detection status is claimed. The next step is for the integrator in an authorized push-enabled checkout to configure/use the intended repository and authenticated GitHub CLI, push the reviewed commit, and inspect the resulting run and diagnostic log.

No deliberate negative-control gate failure was run; gate failure behavior remains unproven here. Package build provenance and release asset contents also remain unproven because no hosted run occurred.
