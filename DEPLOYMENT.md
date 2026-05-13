# Deployment Guide

## Prerequisites

- Debian 11/12 server
- Docker 20.10+
- Docker Compose 2.0+
- At least 2GB RAM
- 20GB+ storage

## Step 1: Install Docker

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com | sh

# Add user to docker group
sudo usermod -aG docker $USER

# Install Docker Compose
sudo apt install docker-compose-plugin -y

# Verify installation
docker --version
docker compose version
```

## Step 2: Clone and Configure

```bash
# Clone repository
git clone https://github.com/your-org/renovation-os.git
cd renovation-os

# Create environment file
cp .env.production.example .env

# Edit configuration
nano .env
```

### Required Changes

```env
# Change these values!
POSTGRES_PASSWORD=your_strong_password
MINIO_ROOT_PASSWORD=your_strong_password
JWT_SECRET=your_random_256_bit_secret

# Update URLs for your domain
CORS_ORIGINS=https://your-domain.com
NEXT_PUBLIC_API_URL=https://api.your-domain.com
NEXT_PUBLIC_MINIO_URL=https://storage.your-domain.com
```

## Step 3: Configure Reverse Proxy

### Using Nginx

```bash
sudo apt install nginx certbot python3-certbot-nginx -y
```

Create `/etc/nginx/sites-available/renovation-os`:

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}

server {
    listen 80;
    server_name api.your-domain.com;

    location / {
        proxy_pass http://localhost:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}

server {
    listen 80;
    server_name storage.your-domain.com;

    location / {
        proxy_pass http://localhost:9000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

Enable and start:

```bash
sudo ln -s /etc/nginx/sites-available/renovation-os /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

## Step 4: SSL Certificates

```bash
sudo certbot --nginx -d your-domain.com -d api.your-domain.com -d storage.your-domain.com
```

## Step 5: Start Services

```bash
# Start all services
docker compose up -d

# Check status
docker compose ps

# View logs
docker compose logs -f
```

## Step 6: Verify Installation

1. Visit `https://your-domain.com`
2. Login with `admin` / `admin123`
3. Change the admin password immediately

## Maintenance

### Backup

```bash
# Backup database
docker compose exec postgres pg_dump -U renovation renovation_db > backup.sql

# Backup MinIO data
docker compose exec minio mc mirror local/renovation-photos /backup/photos
```

### Update

```bash
git pull
docker compose pull
docker compose up -d
```

### Logs

```bash
# All logs
docker compose logs -f

# Specific service
docker compose logs -f backend
docker compose logs -f frontend
```

### Restart

```bash
docker compose restart
```

### Stop

```bash
docker compose down
```

## Security Checklist

- [ ] Changed all default passwords
- [ ] Enabled HTTPS
- [ ] Configured firewall (ufw)
- [ ] Regular backups scheduled
- [ ] Updated JWT secret
- [ ] Limited CORS origins
