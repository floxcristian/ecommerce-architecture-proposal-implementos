# Configuración SSL: Cloudflare + Traefik

## 🔐 SSL Configuration Strategy

### Escenario Recomendado: Cloudflare Proxy + Traefik Origin SSL

```
[Usuario] --HTTPS--> [Cloudflare] --HTTPS--> [Traefik] --HTTP--> [Pods]
           (Cert CF)              (Cert Let's Encrypt)
```

## ⚙️ Configuración Cloudflare

### SSL/TLS Settings

```yaml
SSL/TLS Mode: "Full (Strict)"
# ✅ Cloudflare valida certificado del origen
# ✅ Tráfico encriptado end-to-end
# ❌ NO usar "Flexible" (inseguro)

Edge Certificates:
  - Universal SSL: Enabled (automático)
  - Always Use HTTPS: Enabled
  - Minimum TLS Version: 1.2

Origin Server:
  - Origin CA Certificates: Crear certificado origen
```

### Cloudflare Origin Certificate

```bash
# 1. Crear certificado origen en Cloudflare
# Dashboard > SSL/TLS > Origin Server > Create Certificate

# 2. Descargar .pem y .key
# 3. Crear secret en Kubernetes
kubectl create secret tls cloudflare-origin-cert \
  --cert=origin.pem \
  --key=origin.key \
  -n traefik-system
```

## 🚦 Configuración Traefik

### Values Helm con Origin Certificate

```yaml
# values-traefik.yaml
deployment:
  enabled: true

ports:
  web:
    port: 8000
    expose: true
  websecure:
    port: 8443
    expose: true

# Usar certificado origen de Cloudflare
tls:
  stores:
    default:
      defaultCertificate:
        certFile: /certs/tls.crt
        keyFile: /certs/tls.key

volumes:
  - name: cloudflare-certs
    secret:
      secretName: cloudflare-origin-cert
  - name: certs
    mountPath: /certs

# También configurar Let's Encrypt como fallback
certificatesResolvers:
  letsencrypt:
    acme:
      email: admin@implementos.cl
      storage: /data/acme.json
      httpChallenge:
        entryPoint: web
```

### IngressRoute con Certificado Origen

```yaml
apiVersion: traefik.containo.us/v1alpha1
kind: IngressRoute
metadata:
  name: frontend-secure
spec:
  entryPoints:
    - websecure
  routes:
    - match: Host(`implementos.cl`)
      kind: Rule
      services:
        - name: frontend-service
          port: 80
  tls:
    secretName: cloudflare-origin-cert # Certificado origen
```

### Certificado Let's Encrypt (Fallback)

```yaml
apiVersion: traefik.containo.us/v1alpha1
kind: IngressRoute
metadata:
  name: api-letsencrypt
spec:
  entryPoints:
    - websecure
  routes:
    - match: Host(`api.implementos.cl`)
      kind: Rule
      services:
        - name: api-service
          port: 3000
  tls:
    certResolver: letsencrypt # Let's Encrypt
```

## 🎯 Comparativa de Enfoques

| Enfoque                 | Pros                                          | Contras                             | Recomendado           |
| ----------------------- | --------------------------------------------- | ----------------------------------- | --------------------- |
| **Cloudflare + Origin** | 🚀 Más rápido<br/>🛡️ Más seguro<br/>💰 Gratis | ⚙️ Setup inicial                    | ✅ **SÍ**             |
| **Solo Let's Encrypt**  | 🔧 Simple<br/>🆓 Estándar                     | 🐌 Más lento<br/>📊 Más carga       | ⚠️ Solo si no usas CF |
| **Cloudflare Flexible** | 🎯 Muy simple                                 | ❌ **INSEGURO**<br/>🔓 HTTP interno | ❌ **NUNCA**          |

## 🚀 Implementación Paso a Paso

### 1. Configurar Cloudflare

```bash
# Activar proxy (orange cloud)
# SSL Mode: Full (Strict)
# Crear Origin Certificate
```

### 2. Deploy Traefik con Origin Cert

```bash
# Crear secret con certificado origen
kubectl create namespace traefik-system
kubectl create secret tls cloudflare-origin-cert \
  --cert=origin.pem \
  --key=origin.key \
  -n traefik-system

# Deploy Traefik
helm install traefik traefik/traefik \
  -f values-traefik.yaml \
  -n traefik-system
```

### 3. Verificar SSL Chain

```bash
# Test SSL desde Cloudflare hasta origen
curl -I https://implementos.cl
# HTTP/2 200
# cf-ray: xxxxx
# server: cloudflare
```

## 🎯 Resultado Final

### SSL Chain Completa

- **Usuario ↔ Cloudflare**: Universal SSL (automático)
- **Cloudflare ↔ Traefik**: Origin Certificate (15 años validez)
- **Traefik ↔ Pods**: HTTP interno (seguro en cluster)

### Beneficios

- ⚡ **Performance**: SSL termination en edge
- 🛡️ **Security**: Encriptación end-to-end
- 💰 **Cost**: Certificados gratuitos
- 🔧 **Maintenance**: Renovación automática
