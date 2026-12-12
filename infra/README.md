# Infrastructure

This folder contains deployment/infrastructure notes for BandBook.

## Contents

- [`ec2/EC2-CONFIG.md`](./ec2/EC2-CONFIG.md) — recommended EC2 machine/config, networking, env/secrets, and deploy/runbook.
- [`ec2/user-data.sh`](./ec2/user-data.sh) — example EC2 bootstrap script (Docker + Compose + app clone/start).

## Deployment model

- Single EC2 host runs Docker Compose (`docker-compose.yml` at repo root).
- `app` container: serves React build + Express API on port `5000`.
- `mongo` container: MongoDB 7 with persistent named volume `mongo-data`.
- CI/CD: `.github/workflows/ci-cd.yml` builds/tests then deploys over SSH on pushes to `main`/`master`.

## Production minimums

- Use a long random `JWT_SECRET` and strong `ADMIN_PASSWORD`.
- Set `CORS_ORIGIN` to the real public HTTPS origin (not localhost).
- Do not expose MongoDB port `27017` publicly.
- Terminate TLS (Nginx/Caddy/ALB) in front of the app when public.
