# Traefik Configuration para Ecommerce

## 🚦 Traefik Ingress Controller Setup

### Valores Helm para Traefik

```yaml
# values-traefik.yaml
deployment:
  enabled: true
  replicas: 2

ports:
  web:
    port: 8000
    expose: true
    exposedPort: 80
  websecure:
    port: 8443
    expose: true
    exposedPort: 443

ingressRoute:
  dashboard:
    enabled: true
    matchRule: Host(`traefik.implementos.cl`) || Host(`traefik.dev.implementos.cl`)
    entryPoints: ["websecure"]

certificatesResolvers:
  letsencrypt:
    acme:
      email: admin@implementos.cl
      storage: /data/acme.json
      httpChallenge:
        entryPoint: web

providers:
  kubernetes:
    enabled: true
  kubernetesIngress:
    enabled: true
```

### IngressRoute para Frontend

```yaml
apiVersion: traefik.containo.us/v1alpha1
kind: IngressRoute
metadata:
  name: frontend-secure
spec:
  entryPoints:
    - websecure
  routes:
    - match: Host(`implementos.cl`) || Host(`dev.implementos.cl`)
      kind: Rule
      services:
        - name: frontend-service
          port: 80
      middlewares:
        - name: security-headers
  tls:
    certResolver: letsencrypt
```

### IngressRoute para API Gateway

```yaml
apiVersion: traefik.containo.us/v1alpha1
kind: IngressRoute
metadata:
  name: api-gateway-secure
spec:
  entryPoints:
    - websecure
  routes:
    - match: Host(`api.implementos.cl`) || Host(`api.dev.implementos.cl`)
      kind: Rule
      services:
        - name: api-gateway-service
          port: 3000
      middlewares:
        - name: rate-limit
        - name: cors
        - name: security-headers
  tls:
    certResolver: letsencrypt
```

### Middlewares de Seguridad

```yaml
apiVersion: traefik.containo.us/v1alpha1
kind: Middleware
metadata:
  name: security-headers
spec:
  headers:
    customRequestHeaders:
      X-Forwarded-Proto: "https"
    customResponseHeaders:
      X-Frame-Options: "DENY"
      X-Content-Type-Options: "nosniff"
      X-XSS-Protection: "1; mode=block"
      Strict-Transport-Security: "max-age=31536000; includeSubDomains"

---
apiVersion: traefik.containo.us/v1alpha1
kind: Middleware
metadata:
  name: rate-limit
spec:
  rateLimit:
    burst: 100
    average: 50

---
apiVersion: traefik.containo.us/v1alpha1
kind: Middleware
metadata:
  name: cors
spec:
  headers:
    accessControlAllowCredentials: true
    accessControlAllowHeaders:
      - "Authorization"
      - "Content-Type"
    accessControlAllowMethods:
      - "GET"
      - "POST"
      - "PUT"
      - "DELETE"
    accessControlAllowOriginList:
      - "https://implementos.cl"
      - "https://admin.implementos.cl"
      - "https://dev.implementos.cl"
      - "https://admin.dev.implementos.cl"
```

### Service Load Balancing

```yaml
apiVersion: traefik.containo.us/v1alpha1
kind: TraefikService
metadata:
  name: auth-service-lb
spec:
  weighted:
    services:
      - name: auth-service-v1
        weight: 80
        port: 3000
      - name: auth-service-v2
        weight: 20
        port: 3000
```

## 🎯 Comparativa: Traefik vs NGINX

| Feature            | Traefik       | NGINX Ingress      |
| ------------------ | ------------- | ------------------ |
| **Auto-Discovery** | ✅ Automático | ❌ Manual          |
| **Dashboard**      | ✅ Built-in   | ❌ Externo         |
| **Let's Encrypt**  | ✅ Integrado  | ⚠️ cert-manager    |
| **Hot Reload**     | ✅ Automático | ⚠️ Manual/Webhook  |
| **Microservices**  | ✅ Nativo     | ⚠️ Requiere config |
| **Learning Curve** | ✅ Fácil      | ❌ Complejo        |

## 🚀 Ventajas para tu Arquitectura

### Service Mesh Ready

- **Preparado para Istio** si decides escalar
- **Distributed tracing** con Jaeger out-of-the-box
- **Circuit breaker** y **retry policies**

### DevOps Friendly

- **GitOps compatible** con ArgoCD
- **Canary deployments** nativos
- **A/B testing** con weighted routing

### Monitoring Integration

- **Prometheus metrics** automáticos
- **Grafana dashboards** pre-built
- **Health checks** avanzados

```

```
