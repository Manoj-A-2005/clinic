# Deploying to a VPS

Written for: whoever operates the clinic's server.

## 1. Server
- Ubuntu 24.04 LTS VPS, 1 GB RAM minimum, 20 GB disk.
- Open ports 22 (SSH), 80 and 443 only. Nothing else.
- Install Docker Engine and the compose plugin.

## 2. DNS
- A record `@` and `www` pointing at the server's public IP.
- Wait for DNS to resolve before the first start (Caddy needs it for HTTPS).

## 3. Code and secrets
```bash
git clone https://github.com/Manoj-A-2005/clinic.git /opt/clinic
cd /opt/clinic
cp .env.production.example .env.production
```
Edit `.env.production`:
- `SITE_DOMAIN=ramdevclinic.in` (no https://, no www)
- `NEXT_PUBLIC_SITE_URL=https://ramdevclinic.in`
- `JWT_SECRET` = output of `openssl rand -hex 48`
- `ADMIN_PASSWORD` = a strong password you keep private (used only on the first start)
- `SEED_DEMO_DATA=false`

Keep `.env.production` out of git and readable only by the operator (`chmod 600`).

## 4. Start
Docker Compose reads a file named `.env` (not `.env.production`) for build-time values. The site URL is baked into the build, so set it here before building:
```bash
printf "SITE_DOMAIN=ramdevclinic.in\nNEXT_PUBLIC_SITE_URL=https://ramdevclinic.in\n" > .env
```
```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
docker compose ps                     # clinic should show "healthy"
curl -I https://ramdevclinic.in       # 200 once Caddy has the certificate
```

## 5. First login
1. Open `https://<domain>/admin/login`, sign in with `ADMIN_EMAIL` and `ADMIN_PASSWORD`.
2. Change the password from the admin settings immediately.
3. Replace all placeholder content (doctors, photos, reviews, social links) before publishing.

## 6. Backups (required)
```bash
# Nightly consistent snapshot of the database, kept 14 days (writes into the clinic-data volume)
0 2 * * * cd /opt/clinic && docker compose exec -T clinic node scripts/backup-db.mjs /app/data/backups && find /var/lib/docker/volumes/clinic_clinic-data/_data/backups -name 'clinic-*.db' -mtime +14 -delete
```
Also copy the `clinic-data` volume (database and uploaded photos) off the server, for example with `rsync` to another machine or object storage. A backup that lives only on the same disk is not a backup.

## 7. Updating
```bash
cd /opt/clinic && git pull && docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
```

## 8. Rollback
Keep the previous image tag before rebuilding, or `git checkout <last-good-commit>` and rebuild.

## Troubleshooting
- `docker compose logs clinic` for app errors; `docker compose logs caddy` for certificate or proxy errors.
- "JWT_SECRET is not set": `.env.production` is missing or not in the project folder.
- Certificate not issued: DNS not pointing at the server yet, or ports 80/443 closed.
