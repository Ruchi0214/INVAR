# Security Policy

Invar is an early-stage reference implementation. Do not use it as the sole enforcement layer for production systems without independent security review, identity integration, durable storage, and operational controls.

## Reporting a vulnerability

Until a dedicated security contact is published, report suspected vulnerabilities privately to the repository owner. Do not include exploit details in a public issue.

## Security boundaries in this demo

- `OPENAI_API_KEY` is server-side only.
- The model may propose recovery text but cannot authorize a commit.
- The current receipt store is browser localStorage, suitable only for a demo.
- The validator suite demonstrates semantics; it is not a production authorization service.
