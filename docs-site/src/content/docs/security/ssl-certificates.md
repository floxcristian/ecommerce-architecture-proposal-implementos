---
title: Certificados SSL/TLS
description: Gestión de certificados SSL/TLS para la infraestructura de e-commerce
---

# Certificados SSL/TLS

## Estrategia de Certificados

### Cert-Manager + Let's Encrypt

- **Automatización**: Renovación automática cada 90 días
- **Wildcard**: `*.implementos.cl` para todos los subdominios
- **Backup**: Certificados comerciales de respaldo

### Configuración en Kubernetes

```yaml
apiVersion: cert-manager.io/v1
kind: ClusterIssuer
metadata:
  name: letsencrypt-prod
spec:
  acme:
    server: https://acme-v02.api.letsencrypt.org/directory
    email: admin@implementos.cl
    privateKeySecretRef:
      name: letsencrypt-prod
    solvers:
      - dns01:
          cloudflare:
            email: admin@implementos.cl
            apiTokenSecretRef:
              name: cloudflare-api-token
              key: api-token
```

## Dominios y Subdominios

### Producción (implementos.cl)

- `implementos.cl` - Frontend principal
- `admin.implementos.cl` - Panel administrativo
- `api.implementos.cl` - API Gateway
- `traefik.implementos.cl` - Dashboard Traefik

### Desarrollo (dev.implementos.cl)

- `dev.implementos.cl` - Frontend desarrollo
- `admin.dev.implementos.cl` - Admin desarrollo
- `api.dev.implementos.cl` - API desarrollo
- `traefik.dev.implementos.cl` - Traefik desarrollo

## Configuración de Seguridad

### Headers de Seguridad

```yaml
# Traefik middleware
apiVersion: traefik.containo.us/v1alpha1
kind: Middleware
metadata:
  name: security-headers
spec:
  headers:
    customRequestHeaders:
      X-Forwarded-Proto: https
    customResponseHeaders:
      X-Frame-Options: DENY
      X-Content-Type-Options: nosniff
      Referrer-Policy: strict-origin-when-cross-origin
      Permissions-Policy: geolocation=(), microphone=(), camera=()
    contentSecurityPolicy: |
      default-src 'self';
      script-src 'self' 'unsafe-inline' *.cloudflare.com;
      style-src 'self' 'unsafe-inline';
      img-src 'self' data: *.cloudflare.com;
```

### Cifrado TLS

- **Versión mínima**: TLS 1.2
- **Cifrados preferidos**: ECDHE-RSA-AES256-GCM-SHA384
- **HSTS**: Max-age 31536000 (1 año)
- **Perfect Forward Secrecy**: Habilitado

## Monitoreo de Certificados

### Alertas Prometheus

```yaml
# Alerta por certificado próximo a vencer
- alert: CertificateExpiring
  expr: probe_ssl_earliest_cert_expiry - time() < 7 * 24 * 3600
  for: 0m
  labels:
    severity: warning
  annotations:
    summary: "Certificado SSL expirando en {{ $labels.instance }}"
    description: "El certificado expira en menos de 7 días"
```

### Dashboard Grafana

- Tiempo de expiración de certificados
- Estado de renovación automática
- Errores de validación DNS/HTTP
- Métricas de rendimiento TLS
