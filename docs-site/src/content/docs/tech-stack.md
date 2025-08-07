---
title: Stack Tecnológico
description: Descripción detallada del stack tecnológico completo para la arquitectura de e-commerce
---

import { Card, CardGrid } from '@astrojs/starlight/components';

# Stack Tecnológico - Arquitectura E-commerce

## 📋 Resumen del Stack

Una arquitectura moderna de e-commerce diseñada para **escalabilidad**, **mantenibilidad** y **optimización de costos**.

<CardGrid>
  <Card title="🎨 Frontend Moderno" icon="rocket">
    **NX Monorepo + Angular** - Escalabilidad y reutilización de código
  </Card>
  <Card title="🔧 Backend Robusto" icon="setting">
    **NestJS + Microservicios** - Arquitectura desacoplada y mantenible
  </Card>
  <Card title="☁️ Cloud-Native" icon="approve-check">
    **Kubernetes + Docker** en GCP - Escalabilidad automática
  </Card>
  <Card title="📊 Observabilidad" icon="star">
    **Prometheus + Grafana** - Monitoreo completo y alertas inteligentes
  </Card>
</CardGrid>

---

## 🏗️ Arquitectura de Alto Nivel

```mermaid
graph TB
    subgraph "Edge Layer"
        CF[🌥️ Cloudflare CDN + WAF]
    end

    subgraph "Load Balancing"
        GCB[⚖️ Google Cloud Load Balancer]
    end

    subgraph "Kubernetes Cluster (GKE)"
        TR[🚦 Traefik Ingress]

        subgraph "Frontend Services"
            FE[🎨 Angular Apps]
            ADM[👨‍💼 Admin Panel]
        end

        subgraph "Backend Services"
            API[🔌 API Gateway]
            AUTH[🔐 Auth Service]
            PROD[📦 Products Service]
            ORD[🛒 Orders Service]
            PAY[💳 Payments Service]
            NOT[📧 Notifications Service]
        end

        subgraph "Background Processing"
            JOBS[⚙️ BullMQ Workers]
            REDIS[⚡ Redis]
        end
    end

    subgraph "Data Layer"
        SQL[🗄️ Cloud SQL (PostgreSQL)]
        FIRE[🔥 Firestore]
        R2[📁 Cloudflare R2]
        GCS[💾 Google Cloud Storage]
    end

    subgraph "Monitoring"
        PROM[📊 Prometheus]
        GRAF[📈 Grafana]
        LOGS[📝 Loki]
    end

    CF --> GCB
    GCB --> TR
    TR --> FE
    TR --> ADM
    TR --> API

    API --> AUTH
    API --> PROD
    API --> ORD
    API --> PAY
    API --> NOT

    JOBS --> REDIS
    NOT --> JOBS
    ORD --> JOBS
    PAY --> JOBS

    PROD --> SQL
    ORD --> FIRE
    AUTH --> REDIS

    FE --> R2
    ADM --> GCS

    PROM --> TR
    PROM --> API
    GRAF --> PROM
    LOGS --> FE
    LOGS --> API
```

---

## 🎨 Frontend Stack

### NX Monorepo + Angular

**¿Por qué esta combinación?**

- **Escalabilidad**: Múltiples aplicaciones en un solo repositorio
- **Reutilización**: Librerías compartidas entre proyectos
- **Consistencia**: Estándares de código unificados
- **Tooling**: Generadores automáticos y herramientas de desarrollo

### Estructura del Monorepo

```
nx-workspace/
├── apps/
│   ├── ecommerce-web/          # Frontend principal
│   ├── admin-panel/            # Panel administrativo
│   └── mobile-app/             # App móvil (futuro)
├── libs/
│   ├── shared/ui/              # Componentes UI compartidos
│   ├── shared/data-access/     # Servicios y modelos
│   ├── shared/utils/           # Utilidades comunes
│   └── feature/
│       ├── auth/               # Feature de autenticación
│       ├── products/           # Feature de productos
│       └── orders/             # Feature de pedidos
└── tools/
    ├── generators/             # Generadores personalizados
    └── executors/              # Ejecutores personalizados
```

### Tecnologías Frontend

| Tecnología           | Versión | Propósito            | Justificación                             |
| -------------------- | ------- | -------------------- | ----------------------------------------- |
| **Angular**          | 18+     | Framework principal  | Robustez empresarial, TypeScript nativo   |
| **NX**               | 19+     | Monorepo tooling     | Escalabilidad y reutilización             |
| **Angular Material** | 18+     | UI Components        | Diseño consistente y accesible            |
| **NGRX**             | 18+     | State Management     | Gestión de estado predictible             |
| **RxJS**             | 7+      | Reactive Programming | Manejo elegante de operaciones asíncronas |
| **Tailwind CSS**     | 3+      | Utility-first CSS    | Desarrollo rápido y consistente           |
| **Cypress**          | 13+     | E2E Testing          | Testing integral de workflows             |
| **Jest**             | 29+     | Unit Testing         | Testing rápido y confiable                |

---

## 🔧 Backend Stack

### NestJS + Microservicios

**Arquitectura de Microservicios:**

```mermaid
graph TB
    subgraph "API Gateway"
        GW[🔌 NestJS Gateway]
    end

    subgraph "Core Services"
        AUTH[🔐 Auth Service]
        PROD[📦 Products Service]
        ORD[🛒 Orders Service]
        PAY[💳 Payments Service]
        USER[👤 Users Service]
        NOT[📧 Notifications Service]
    end

    subgraph "Data Services"
        CART[🛍️ Cart Service]
        INV[📊 Inventory Service]
        REV[⭐ Reviews Service]
    end

    GW --> AUTH
    GW --> PROD
    GW --> ORD
    GW --> PAY
    GW --> USER
    GW --> NOT

    ORD --> CART
    ORD --> INV
    PROD --> REV

    style GW fill:#ff9999
    style AUTH fill:#99ccff
    style PROD fill:#99ff99
    style ORD fill:#ffcc99
    style PAY fill:#cc99ff
```

### Tecnologías Backend

| Servicio             | Tecnología         | Base de Datos | Justificación                             |
| -------------------- | ------------------ | ------------- | ----------------------------------------- |
| **API Gateway**      | NestJS + Express   | -             | Enrutamiento y autenticación centralizada |
| **Auth Service**     | NestJS + JWT       | Redis         | Sessions rápidas y escalables             |
| **Products Service** | NestJS + TypeORM   | PostgreSQL    | Consistencia ACID para catálogo           |
| **Orders Service**   | NestJS + Firestore | Firestore     | Escalabilidad NoSQL para transacciones    |
| **Payments Service** | NestJS + Stripe    | PostgreSQL    | Auditabilidad financiera                  |
| **Notifications**    | NestJS + BullMQ    | Redis         | Procesamiento asíncrono de notificaciones |

### Patrón de Comunicación

- **API Gateway**: Punto de entrada único para clientes
- **Service-to-Service**: Comunicación HTTP REST + Event-driven
- **Message Queue**: BullMQ para procesamiento asíncrono
- **Event Bus**: Redis Pub/Sub para eventos en tiempo real

---

## ☁️ Infraestructura Cloud

### Google Cloud Platform (GCP)

**Servicios Principales:**

| Servicio GCP                       | Propósito                    | Configuración                            |
| ---------------------------------- | ---------------------------- | ---------------------------------------- |
| **Google Kubernetes Engine (GKE)** | Orquestación de contenedores | Cluster autopilot, auto-scaling          |
| **Cloud SQL**                      | Base de datos PostgreSQL     | Alta disponibilidad, backups automáticos |
| **Firestore**                      | NoSQL para órdenes           | Multi-region, consistencia eventual      |
| **Cloud Storage**                  | Archivos empresariales       | Lifecycle policies, versioning           |
| **Cloud Load Balancer**            | Balanceador de carga         | SSL termination, health checks           |
| **Cloud Monitoring**               | Observabilidad básica        | Métricas nativas, alertas                |

### Kubernetes Configuration

```yaml
# Ejemplo de configuración para Products Service
apiVersion: apps/v1
kind: Deployment
metadata:
  name: products-service
spec:
  replicas: 3
  selector:
    matchLabels:
      app: products-service
  template:
    metadata:
      labels:
        app: products-service
    spec:
      containers:
        - name: products
          image: gcr.io/project/products-service:latest
          ports:
            - containerPort: 3000
          env:
            - name: DATABASE_URL
              valueFrom:
                secretKeyRef:
                  name: db-secret
                  key: url
          resources:
            requests:
              memory: "256Mi"
              cpu: "250m"
            limits:
              memory: "512Mi"
              cpu: "500m"
---
apiVersion: v1
kind: Service
metadata:
  name: products-service
spec:
  selector:
    app: products-service
  ports:
    - port: 80
      targetPort: 3000
  type: ClusterIP
```

---

## 🚦 Networking & Load Balancing

### Traefik Ingress Controller

**¿Por qué Traefik?**

- **Auto-discovery**: Detecta automáticamente nuevos servicios
- **SSL automático**: Integración con Let's Encrypt
- **Configuración dinámica**: Sin recargas manuales
- **Observabilidad**: Métricas Prometheus integradas

### Ejemplo de IngressRoute

```yaml
apiVersion: traefik.containo.us/v1alpha1
kind: IngressRoute
metadata:
  name: ecommerce-routes
spec:
  entryPoints:
    - websecure
  routes:
    # Frontend principal
    - match: Host(`implementos.cl`)
      kind: Rule
      services:
        - name: frontend-service
          port: 80

    # API Gateway
    - match: Host(`api.implementos.cl`)
      kind: Rule
      services:
        - name: api-gateway-service
          port: 80
      middlewares:
        - name: auth-middleware
        - name: rate-limit

    # Admin panel
    - match: Host(`admin.implementos.cl`)
      kind: Rule
      services:
        - name: admin-service
          port: 80
      middlewares:
        - name: admin-auth

  tls:
    certResolver: letsencrypt
```

---

## 💾 Almacenamiento de Datos

### Estrategia Multi-Storage

| Tipo de Datos               | Storage              | Justificación                           |
| --------------------------- | -------------------- | --------------------------------------- |
| **Assets públicos**         | Cloudflare R2        | Egress gratuito, edge delivery          |
| **Catálogo de productos**   | PostgreSQL           | Consistencia ACID, relaciones complejas |
| **Órdenes y transacciones** | Firestore            | Escalabilidad NoSQL, tiempo real        |
| **Sesiones de usuario**     | Redis                | Acceso ultra-rápido, TTL automático     |
| **Archivos empresariales**  | Google Cloud Storage | Integración GCP, compliance             |
| **Cache de aplicación**     | Redis                | Performance, datos temporales           |

### Política de Datos

```mermaid
graph TB
    subgraph "Data Flow"
        APP[📱 Application]
        CACHE[⚡ Redis Cache]
        SQL[🗄️ PostgreSQL]
        NOSQL[🔥 Firestore]
        CDN[🌐 Cloudflare R2]
        BACKUP[💾 GCS Backup]
    end

    APP --> CACHE
    CACHE -->|Miss| SQL
    APP --> NOSQL
    APP --> CDN

    SQL --> BACKUP
    NOSQL --> BACKUP

    style CACHE fill:#ff9999
    style SQL fill:#99ccff
    style NOSQL fill:#99ff99
    style CDN fill:#ffcc99
```

---

## 📊 Observabilidad Stack

### Prometheus + Grafana + Loki

**Componentes de Monitoreo:**

| Component        | Propósito           | Configuración                      |
| ---------------- | ------------------- | ---------------------------------- |
| **Prometheus**   | Métricas y alertas  | Scraping automático de servicios   |
| **Grafana**      | Visualización       | Dashboards pre-configurados        |
| **Loki**         | Logs centralizados  | Agregación de logs de contenedores |
| **Jaeger**       | Distributed tracing | Trazabilidad entre microservicios  |
| **AlertManager** | Gestión de alertas  | Notificaciones a Slack/PagerDuty   |

### Dashboards Principales

1. **Infrastructure Overview**: CPU, memoria, red, disco
2. **Application Metrics**: Latencia, throughput, errores
3. **Business Metrics**: Ventas, conversiones, usuarios activos
4. **Security Dashboard**: Intentos de login, tráfico malicioso

---

## 🔄 CI/CD Pipeline

### GitHub Actions Workflow

```yaml
name: E-commerce Full Pipeline

on:
  push:
    branches: [main, develop]

jobs:
  test:
    name: Run Tests
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: "20"

      - name: Install dependencies
        run: npm ci

      - name: Lint code
        run: npm run lint

      - name: Run unit tests
        run: npm run test:ci

      - name: Run e2e tests
        run: npm run e2e:ci

  build-and-deploy:
    name: Build and Deploy
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'

    strategy:
      matrix:
        service: [frontend, api-gateway, products-service, orders-service]

    steps:
      - uses: actions/checkout@v4

      - name: Authenticate to Google Cloud
        uses: google-github-actions/auth@v2
        with:
          credentials_json: ${{ secrets.GCP_SA_KEY }}

      - name: Build and push Docker image
        run: |
          docker build -t gcr.io/$PROJECT_ID/${{ matrix.service }}:$GITHUB_SHA ./apps/${{ matrix.service }}
          docker push gcr.io/$PROJECT_ID/${{ matrix.service }}:$GITHUB_SHA

      - name: Deploy to GKE
        run: |
          gcloud container clusters get-credentials prod-cluster
          kubectl set image deployment/${{ matrix.service }} ${{ matrix.service }}=gcr.io/$PROJECT_ID/${{ matrix.service }}:$GITHUB_SHA
          kubectl rollout status deployment/${{ matrix.service }}
```

---

## 🛡️ Seguridad

### Security Stack

| Layer                    | Implementation             | Tools                |
| ------------------------ | -------------------------- | -------------------- |
| **Edge Security**        | WAF, DDoS Protection       | Cloudflare           |
| **Network Security**     | VPC, Firewall Rules        | GCP Security         |
| **Application Security** | JWT, OAuth2, RBAC          | NestJS Guards        |
| **Data Security**        | Encryption at rest/transit | GCP KMS              |
| **Container Security**   | Image scanning, RBAC       | GKE Security         |
| **Monitoring Security**  | Security logs, alerts      | Prometheus + Grafana |

### Compliance Features

- **HTTPS Everywhere**: SSL/TLS en todos los endpoints
- **Data Encryption**: En tránsito y en reposo
- **Access Controls**: RBAC granular por servicio
- **Audit Logging**: Logs completos de acceso y cambios
- **Backup Strategy**: Backups automáticos y testing de restauración

---

## 📈 Escalabilidad

### Auto-scaling Configuration

```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: products-service-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: products-service
  minReplicas: 2
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
    - type: Resource
      resource:
        name: memory
        target:
          type: Utilization
          averageUtilization: 80
```

### Performance Targets

| Métrica           | Target      | Herramienta de Medición |
| ----------------- | ----------- | ----------------------- |
| **Response Time** | <200ms      | Prometheus + Grafana    |
| **Throughput**    | 1000+ req/s | Load testing            |
| **Availability**  | 99.9%       | Uptime monitoring       |
| **Error Rate**    | <0.1%       | Application logs        |
| **Time to Scale** | <2 min      | Kubernetes HPA          |

---

## 🎯 Beneficios del Stack

### Para el Negocio

- **Time to Market**: Desarrollo y despliegue acelerado
- **Escalabilidad**: Crecimiento automático con la demanda
- **Costos Optimizados**: Pay-per-use y automatización
- **Reliability**: Alta disponibilidad y recuperación automática

### Para el Equipo de Desarrollo

- **Developer Experience**: Tooling moderno y automatizado
- **Maintainability**: Código modular y bien estructurado
- **Observability**: Debugging y monitoring eficiente
- **Collaboration**: Workflows colaborativos con GitHub

### Para Operations

- **Automation**: Despliegues y scaling automáticos
- **Monitoring**: Visibilidad completa del sistema
- **Security**: Controles de seguridad integrados
- **Backup & Recovery**: Estrategias automatizadas de respaldo
