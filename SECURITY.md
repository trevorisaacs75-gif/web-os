# Security Policy

## Reporting a vulnerability

Report suspected vulnerabilities by email to operations@hermeskubera.com. Do not open a public issue. Include the affected component, reproduction steps and potential impact. Reports are acknowledged within five business days.

## Data handling

- No financial, client or counterparty data is committed to this repository.
- Application data is held in browser storage on the user's device only.
- Secrets, API keys and tokens are never committed. Environment files are excluded by `.gitignore` and the Gitleaks scan blocks changes that contain them.

## Automated controls

- Secret scanning on every push and pull request (Gitleaks)
- Dependency, filesystem and misconfiguration scanning (Trivy)
- `npm audit` at high severity
- Dependency review on pull requests
- Static analysis (CodeQL)
- CycloneDX SBOM generated on every run
- Weekly Dependabot updates for npm packages and GitHub Actions

See `docs/security/AI_SECURITY_CONTROLS.md` for the control register covering AI components.
