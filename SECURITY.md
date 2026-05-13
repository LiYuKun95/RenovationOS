# Security Policy

## Reporting Security Vulnerabilities

If you discover a security vulnerability, please email security@your-domain.com.

Do not create a public GitHub issue for security vulnerabilities.

## Security Best Practices

### Authentication

- Change the default admin password immediately
- Use strong, unique passwords
- JWT tokens expire after 24 hours by default
- Configure `JWT_SECRET` with a random 256-bit key

### Network Security

- Use HTTPS in production
- Configure firewall to restrict access
- Only expose necessary ports (80, 443)
- Use reverse proxy (nginx/traefik)

### Data Security

- Regular database backups
- Encrypt sensitive data at rest
- MinIO access keys should be rotated periodically
- PostgreSQL password should be strong

### Application Security

- Keep dependencies updated
- Review CORS configuration
- Limit file upload sizes
- Validate all user inputs

## Default Credentials

⚠️ **IMPORTANT**: Change these immediately after installation!

| Service | Default Username | Default Password |
|---------|-----------------|------------------|
| Admin User | admin | admin123 |
| PostgreSQL | renovation | renovation_secret |
| MinIO | minioadmin | minioadmin_secret |

## Environment Variables

Never commit `.env` files to version control.

Required security-related variables:
- `POSTGRES_PASSWORD`
- `MINIO_ROOT_PASSWORD`
- `JWT_SECRET`

## License

AGPL-3.0 - See LICENSE file for details.
