# Contributing to Invar

Thanks for contributing. Invar is an enforcement primitive, so correctness matters more than adding features quickly.

## Non-negotiable invariant

**No model output may create, authorize, or bypass a commit.** Model-assisted recovery must return through the same deterministic validators as every other proposal.

## Local development

```bash
pnpm install --ignore-scripts
pnpm test
pnpm dev
```

Before opening a pull request, run:

```bash
pnpm test
pnpm build
```

## Contribution guidelines

- Keep domain logic pure and testable in `src/domain/`.
- Add or update tests whenever validator or state-machine behavior changes.
- Do not introduce client-side secrets or make model output authoritative.
- Preserve the deterministic demo path when no API key is configured.
- Keep user-facing language precise: **propose**, **validate**, **block**, and **commit** are distinct states.

## Reporting a security issue

Please do not open a public issue for a security vulnerability. See [SECURITY.md](./SECURITY.md).
