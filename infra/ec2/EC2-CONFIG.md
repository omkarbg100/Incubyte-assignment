# EC2 Configuration (BandBook)

## Recommended machine

| Item | Recommended | Notes |
|---|---|---|
| AMI | Ubuntu Server 22.04 LTS (x86_64) | Matches Docker install commands below; Amazon Linux 2023 also works with yum/dnf adjustments. |
| Instance type | `t3.small` (2 vCPU, 2 GiB RAM) | Minimum practical for Node + MongoDB + Docker builds. Use `t3.medium` for smoother builds/traffic. `t2.micro` may OOM during Docker builds. |
| Root volume | 20 GiB gp3 (SSD) | Room for Docker images, Mongo data, logs. Increase for production data/backups. |
| Architecture | x86_64 | Matches standard mongo/node images used by compose. |
| IAM role | none required (minimum) | Add only if you pull from ECR/use SSM/CloudWatch etc. |
| Key pair | ED25519 or RSA SSH key | Public key on instance; private key stored as GitHub secret `EC2_SSH_KEY`. |

## Network / Security Group

| Port | Source | Purpose |
|---:|---|---|
| 22 | Your IP / CI runner IPs as needed | SSH deploy/admin. Restrict tightly. |
| 80 | 0.0.0.0/0 (and ::/0) | HTTP (only if using Nginx/Caddy redirect). |
| 443 | 0.0.0.0/0 (and ::/0) | HTTPS (recommended public entry). |
| 5000 | Your IP or reverse proxy SG only | Direct app port for simple setups. Do **not** expose publicly without TLS/auth consideration. |
| 27017 | never public | MongoDB must remain private (Docker internal network only). |

## OS packages / runtime

Install on Ubuntu 22.04:

```bash
sudo apt-get update
sudo apt-get install -y ca-certificates curl git
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker $USER
# re-login, then verify:
docker --version
docker compose version
```

## Application config (.env on server)

Create `/home/ubuntu/BandBook/.env` (or `EC2_PROJECT_DIR/.env`):

```dotenv
NODE_ENV=production
PORT=5000
MONGO_URI=mongodb://mongo:27017/bandbook
JWT_SECRET=<long-random-secret>
JWT_EXPIRES_IN=1d
ADMIN_EMAIL=admin@yourdomain.com
ADMIN_PASSWORD=<strong-password>
ADMIN_NAME=Administrator
CORS_ORIGIN=https://yourdomain.com
```

Notes:
- `JWT_SECRET` is required (compose has a local fallback; do not use it on public servers).
- `CORS_ORIGIN` must match the real browser origin.
- Existing `.env` is not overwritten by CI deploy.

## Docker Compose runtime

From repo root on EC2:

```bash
docker compose up -d --build
docker compose ps
docker compose logs -f app
curl -fsS http://127.0.0.1:5000/api/health
```

Persistence: MongoDB data is stored in named volume `mongo-data`.

## GitHub Actions deploy secrets/vars

Required secrets: `EC2_HOST`, `EC2_USERNAME`, `EC2_SSH_KEY`, `EC2_REPO_URL`, `JWT_SECRET`.
Optional secrets: `EC2_PORT` (22), `JWT_EXPIRES_IN`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME`, `CORS_ORIGIN`.
Optional variable: `EC2_PROJECT_DIR` (default `/home/ubuntu/BandBook`).

## Recommended production hardening

- Put Nginx/Caddy/ALB in front with HTTPS; proxy to `127.0.0.1:5000`.
- Restrict SSH to known IPs; use key auth only.
- Enable automatic security updates and backups/snapshots for Mongo volume.
- Rotate `JWT_SECRET`/admin credentials carefully (existing tokens/users affected).
- Monitor disk usage (`docker system df`) and set log rotation.
