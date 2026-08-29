# Local Privacy Inspector

**Local Privacy Inspector** is an offline, read-only project scanner for likely accidental secret exposure. It recursively reviews an explicitly selected local folder, applies heuristic rules, and writes local JSON/HTML reports containing **masked excerpts only**.

> **Security boundary:** The scanner has no network client, never uploads a file, never changes source files, and never stores a full matched value in a finding or report. A finding is a heuristic review signal, not proof that a value is active, valid, or safe to revoke/delete automatically.

## Detection coverage

| Signal | Default severity | Confidence | Notes |
|---|---:|---:|---|
| Named secret assignments | High | Medium | Covers conventional names such as `SERVICE_TOKEN`, `API_KEY`, `PASSWORD`, and `CLIENT_SECRET` when assigned a non-placeholder value. |
| Private-key markers | Critical | High | Detects standard private-key header markers. |
| GitHub-style tokens | High | High | Detects token-shaped public patterns only; the matched portion is redacted. |
| AWS access-key identifiers | High | High | Detects identifier-shaped values; it does not verify an account or credential. |
| Credential-bearing connection URIs | High | Medium | Detects URI shapes containing a user/password segment and masks that segment. |

The scanner deliberately ignores common non-secret references such as `process.env.API_TOKEN` and placeholder values beginning with `example`, `sample`, `placeholder`, `changeme`, `your`, `fake`, or `test`. Heuristics can still miss real exposures or flag benign configuration, so always review the local source responsibly.

## Safe scanning behavior

The scan does not follow symbolic links. It ignores `.git`, `node_modules`, `.cache`, `dist`, `build`, and `coverage` by default. It reads text-like file extensions only and skips binary files unless `--include-binary` is explicitly supplied. Files larger than 2 MiB are skipped by default to limit accidental memory use and scanning impact.

Every report includes only file path, line number, rule ID, severity, confidence, and a bounded masked context such as `SERVICE_TOKEN=[REDACTED 28 chars]`. It never writes the secret-shaped value to JSON or HTML output.

## Local Linux and Windows use

Install **Node.js 22+** and pnpm. The report server binds only to `127.0.0.1`; its default port is configurable.

| Task | Linux / macOS shell | Windows PowerShell or Command Prompt |
|---|---|---|
| Scan an explicit folder | `./run-local.sh scan /path/to/project --out reports/scan` | `run-local.cmd scan C:\path\to\project --out reports\scan` |
| Add an ignore name | `./run-local.sh scan /path/to/project --ignore vendor --out reports/scan` | `run-local.cmd scan C:\path\to\project --ignore vendor --out reports\scan` |
| Restrict extensions | `./run-local.sh scan /path/to/project --extensions js,ts,env --out reports/scan` | `run-local.cmd scan C:\path\to\project --extensions js,ts,env --out reports\scan` |
| Apply allowlist | `./run-local.sh scan /path/to/project --allowlist allowlist.json --out reports/scan` | `run-local.cmd scan C:\path\to\project --allowlist allowlist.json --out reports\scan` |
| Run synthetic demo | `./run-local.sh demo --out reports/demo` | `run-local.cmd demo --out reports\demo` |
| Serve local report | `./run-local.sh serve reports/scan --port=4083` | `run-local.cmd serve reports\scan --port=4083` |

The demo uses **fake, nonfunctional secret-shaped fixtures only** beneath `reports/synthetic-fixture`. It does not scan personal files. Generated reports are stored locally as `privacy-inspector.html` and `privacy-inspector.json`. There is no hosted site URL for this repository.

## Allowlist format

Use a JSON array of non-secret identifiers. A rule ID suppresses that rule globally; `relative/path:rule-id` suppresses it for one path only.

```json
[
  "github-token",
  "examples/demo.env:secret-assignment"
]
```

Never place the secret value itself in an allowlist, file name, report, issue, or commit message. Use the narrowest path-specific allowlist practical and document why the item is benign.

## Validation

```bash
pnpm install
pnpm test
pnpm check
pnpm demo
```

The tests cover detections, common false positives, excerpt masking, ignore/allowlist behavior, and JSON/HTML report generation.

## License

MIT.

## Live Render Demo

A responsive, synthetic/demo report is available at [https://privacy-inspector.onrender.com](https://privacy-inspector.onrender.com). The hosted view is read-only and preserves the repository's documented local-first boundaries.

<!-- render-live-url:https://privacy-inspector.onrender.com -->

<!-- clear-use-guide -->
## Clear use guide

### Install

Use Node.js 22 or newer, clone this repository, and install its dependencies:

```bash
git clone https://github.com/nandurpm/privacy-inspector.git
cd privacy-inspector
pnpm install
```

### Open it locally

Start the local web/report server:

```bash
pnpm start
```

Then open the URL printed by the terminal. The production report hosts use http://localhost:4080 unless a different PORT value is set. To choose another port, use PORT=5050 pnpm start on Linux/macOS or set PORT=5050 && pnpm start in Windows Command Prompt.


### Use the hosted version

**Live URL:** [https://privacy-inspector.onrender.com](https://privacy-inspector.onrender.com)

The hosted version is a browser-friendly report or application view. It runs on Render’s free tier, so the first request after inactivity can take longer while the instance starts.

### Windows and Linux

The same Node.js commands work in Windows PowerShell, Windows Command Prompt, and a Linux terminal. Use the platform-specific port command above only when you need a non-default local port.

### Important scope

This project follows its existing local-first and read-only boundaries. Demo/report content is generated or supplied through the documented local workflow; a hosted page does not provide hidden access to your device, private files, hardware, accounts, or network.

## Project structure

| Path | Responsibility |
|---|---|
| [`notes/`](notes/README.md) | Contains design verification notes and screenshots that support maintainers but are not loaded by the application at runtime. |
| [`src/`](src/README.md) | Contains the production implementation of Local Privacy Inspector: command handling, domain rules, storage, reports, and local serving as applicable. |
| [`tests/`](tests/README.md) | Contains automated regression tests for Local Privacy Inspector's public behavior and important safety constraints. |

Important root files include `package.json` for supported commands, `run-local.sh` and `run-local.cmd` where present for platform launchers, and this README as the primary developer entry point.

## Documentation map

- [`notes/README.md`](notes/README.md) — Contains design verification notes and screenshots that support maintainers but are not loaded by the application at runtime.
- [`src/README.md`](src/README.md) — Contains the production implementation of Local Privacy Inspector: command handling, domain rules, storage, reports, and local serving as applicable.
- [`tests/README.md`](tests/README.md) — Contains automated regression tests for Local Privacy Inspector's public behavior and important safety constraints.

