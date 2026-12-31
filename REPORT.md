# Freefall MSI release verification

## Verbatim file checks

All three attached files were hashed in this worktree. Each observed SHA-256 and exact byte count matches the specification (`match=true`).

| Path | Observed SHA-256 | Bytes | Match |
| --- | --- | ---: | :---: |
| `.github/workflows/build-signed-msi.yml` | `2e5d2ccf13fd734d16912a0c0e59185a3d9d2b6bcc8d8b0c119ee485fda3918a` | 22509 | true |
| `scripts/verify-and-scan-msi.ps1` | `05550af70b9f7299b002bd05c47121f6ddee922ac42bb196399e45acfed8070f` | 8302 | true |
| `scripts/compare-msi-contents.ps1` | `4104b2ce97306c875b662a6f2130e26fc2f7a49bb6c9d56cc4314f182b1075cd` | 23090 | true |

Preservation check: `scripts/build-and-sign-msi.ps1` SHA-256 is `13d5f1307f83ca746058fa4dc2e15e4d13dbaabaa178d4f46c5bfd1d7b7dba95` (15980 bytes), matching the required invariant.

## Local gates

All requested commands exited 0:

| Command | Result | Evidence |
| --- | --- | --- |
| `python3 scripts/validate_inputs.py --root .` | PASS (exit 0) | 11 required files present; upstream manifest/action pins, digest shape, and both JSON data files passed; symlink check passed with none found. |
| `python3 scripts/check_secret_hygiene.py --root .` | PASS (exit 0) | 33 files scanned; 0 findings; 0 extra files. |
| `python3 scripts/acceptance_gate.py --root . --pre-release` | PASS (exit 0) | `release_tooling` and `validate_inputs` checks passed; nested validation reported no errors and no symlinks. |

`find . -type l -print` returned no paths (zero symlinks).

## GitHub workflow and release

No live push or release verification was possible in this executor lane. `git remote -v` returned no remotes, and `gh auth status` returned: `You are not logged into any GitHub hosts. To log in, run: gh auth login`. The inspected worktree was clean before these two report files were created. No commit, workflow run, or release asset result is claimed; run ID, commit SHA, conclusion, and asset sizes are therefore unavailable.
