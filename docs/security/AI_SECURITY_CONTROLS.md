# AI Security Control Register

Entity tag: HKGC platform engineering. Status: working document. Owner: Trevor Isaacs.

This register maps each layer of the open source AI security stack to a control for the platform, with its current status. Framework references are pointers for engineering use. They are not statements of regulatory compliance. Any regulatory or statutory claim made externally requires a cited source and review by Cayman counsel.

| Layer | Control | Tooling | Status |
|---|---|---|---|
| Secrets and SBOM | Secret scanning on every push and PR | Gitleaks | Active (this PR) |
| Secrets and SBOM | Dependency, filesystem, misconfiguration scan | Trivy | Active (this PR) |
| Secrets and SBOM | SBOM per run | CycloneDX | Active (this PR) |
| Secrets and SBOM | Static analysis | CodeQL | Active (this PR) |
| Supply chain | Automated dependency updates | Dependabot | Active (this PR) |
| Injection detection | Screen user and document input before it reaches an LLM | Prompt Guard 2 or equivalent | Required before any LLM feature ships |
| Guardrails | Output policy checks, no client data in prompts beyond need | NeMo Guardrails or Guardrails AI | Required before any LLM feature ships |
| Monitoring | Trace LLM calls, tool calls, latency and errors | Langfuse or Arize Phoenix | Required before any LLM feature ships |
| Policy and access | Role-based access to client-facing tier | Application-level RBAC first; OPA or Cedar only at multi-tenant scale | Deferred |
| Red teaming | Prompt-injection and jailbreak test pass before release | promptfoo or garak | Required before any LLM feature ships |
| Model scanning | Scan any third-party model artefact before use | ModelScan | Not applicable. No models are hosted. |

## Release rule

Trevor Isaacs is the sole approver for releases to the client-facing tier. Each release is logged (date, document, recipient) and passes a fresh-session second-reader review before it goes out.

## Reference frameworks

OWASP Top 10 for LLM Applications, NIST AI Risk Management Framework, MITRE ATLAS.
