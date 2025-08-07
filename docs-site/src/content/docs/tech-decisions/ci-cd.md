---
title: CI/CD - GitHub Actions vs Google Cloud Build
description: Comparación técnica entre GitHub Actions y Google Cloud Build para automatización de CI/CD
---

import { Card, CardGrid } from '@astrojs/starlight/components';

# Comparativa de Herramientas CI/CD: GitHub Actions vs Google Cloud Build

## 📋 Resumen Ejecutivo

**Recomendación:** **GitHub Actions (GHA)** como plataforma principal de CI/CD para nuestro proyecto.

<CardGrid>
  <Card title="🔗 Integración Total" icon="approve-check">
    **Nativa con GitHub** - Sin configuración externa adicional
  </Card>
  <Card title="🎯 Marketplace Amplio" icon="rocket">
    **Miles de acciones** reutilizables y comunidad activa
  </Card>
  <Card title="💰 Costo-Efectivo" icon="star">
    **Generosos límites gratuitos** para proyectos pequeños y medianos
  </Card>
  <Card title="☁️ Multi-Cloud" icon="setting">
    **Flexibilidad total** - No limitado a Google Cloud Platform
  </Card>
</CardGrid>

**¿Por qué GitHub Actions?**

- ✅ Integración total con GitHub sin necesidad de configurar otros servicios externos
- ✅ Flujo de trabajo sencillo y transparente a través de YAML versionado
- ✅ Gran ecosistema gracias al **GitHub Actions Marketplace**
- ✅ Ideal para proyectos multi-cloud o repositorios que ya viven en GitHub
- ✅ Gratis con generosos límites para proyectos pequeños y medianos

---

## 🧪 Tabla Comparativa

| Característica                        | **GitHub Actions (GHA)**                 | **Google Cloud Build (GCB)**                       |
| ------------------------------------- | ---------------------------------------- | -------------------------------------------------- |
| **Proveedor**                         | GitHub (Microsoft)                       | Google Cloud Platform                              |
| **Integración con GitHub**            | ✅ Nativa y total                        | ⚠️ Parcial (requiere configurar triggers)          |
| **Soporte para repos privados**       | ✅ Incluido en todos los planes          | ✅ Sí, con permisos de acceso                      |
| **Configuración**                     | ✅ YAML en `.github/workflows/`          | ✅ YAML en `cloudbuild.yaml`                       |
| **Facilidad de uso**                  | ✅ Muy intuitivo                         | ⚠️ Mayor curva de aprendizaje                      |
| **Ejecutores personalizados**         | ✅ Soporte (runners self-hosted)         | ⚠️ Limitado, orientado a infraestructura de Google |
| **Costo**                             | ✅ Gratuito con límites generosos        | ✅ Gratuito con límites (120 min/día)              |
| **Logs y monitoreo**                  | ✅ Consola integrada en GitHub           | ✅ Stackdriver / Cloud Logging                     |
| **Integración con GCP**               | ⚠️ Requiere configuración adicional      | ✅ Nativa y profunda                               |
| **Escalabilidad automática**          | ✅ Soporte cloud                         | ✅ Escalado gestionado por GCB                     |
| **Marketplace de acciones**           | ✅ Amplio y activo                       | ❌ No aplica                                       |
| **Despliegues automáticos**           | ✅ Fácil integración con cualquier cloud | ✅ Optimizado para GCP                             |
| **Control de versiones de pipelines** | ✅ Versionado con el código fuente       | ✅ También versionado en el repositorio            |

---

## 💰 Análisis de Costos

### GitHub Actions - Límites Gratuitos (2025)

**Plan Gratuito:**

- **2,000 minutos/mes** para repos privados
- **Ilimitado** para repos públicos
- **500 MB** de almacenamiento para artefactos

**Plan Team ($4/usuario/mes):**

- **3,000 minutos/mes** para repos privados
- **2 GB** de almacenamiento para artefactos

**Costo adicional:**

- **$0.008/minuto** para runners Linux (planes pagos)
- **$0.016/minuto** para runners Windows
- **$0.064/minuto** para runners macOS

### Google Cloud Build - Límites Gratuitos (2025)

**Plan Gratuito:**

- **120 build-minutos/día** (3,600 minutos/mes)
- **10 builds concurrentes**

**Costo adicional:**

- **$0.003/build-minuto** después del límite gratuito
- **Máquina n1-standard-1**: 1 vCPU, 3.75 GB RAM

### Comparativa de Costos para Proyecto Mediano

**Escenario:** 50 builds/mes, 10 minutos promedio por build (500 min/mes total)

| Proveedor              | Plan           | Costo Mensual | Costo Anual |
| ---------------------- | -------------- | ------------- | ----------- |
| **GitHub Actions**     | Gratuito       | $0            | $0          |
| **GitHub Actions**     | Team           | $4/usuario    | $48/usuario |
| **Google Cloud Build** | Gratuito       | $0            | $0          |
| **Google Cloud Build** | Después límite | $1.50/mes     | $18/año     |

**Conclusión de costos:** Ambos son muy económicos para proyectos pequeños-medianos, GitHub Actions tiene límites más generosos.

---

## 🏗️ Arquitectura de CI/CD Recomendada

### Flujo de GitHub Actions

```mermaid
graph TB
    A[Developer Push] --> B[GitHub Repository]
    B --> C[GitHub Actions Trigger]
    C --> D[Build & Test]
    D --> E[Docker Build]
    E --> F[Push to Registry]
    F --> G[Deploy to GCP]

    subgraph "GitHub Actions Runners"
        D
        E
        F
    end

    subgraph "Google Cloud Platform"
        G --> H[GKE Cluster]
        G --> I[Cloud Run]
        G --> J[App Engine]
    end

    style C fill:#f39c12
    style D fill:#3498db
    style E fill:#e74c3c
    style F fill:#2ecc71
    style G fill:#9b59b6
```

### Pipeline Típico para E-commerce

```yaml
name: E-commerce CI/CD Pipeline

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: "20"
          cache: "npm"

      - name: Install dependencies
        run: npm ci

      - name: Run tests
        run: npm run test:ci

      - name: Run e2e tests
        run: npm run test:e2e

  build-and-deploy:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'

    steps:
      - uses: actions/checkout@v4

      - name: Authenticate to Google Cloud
        uses: google-github-actions/auth@v2
        with:
          credentials_json: ${{ secrets.GCP_SA_KEY }}

      - name: Configure Docker
        run: gcloud auth configure-docker

      - name: Build Docker image
        run: |
          docker build -t gcr.io/${{ secrets.PROJECT_ID }}/ecommerce:${{ github.sha }} .
          docker push gcr.io/${{ secrets.PROJECT_ID }}/ecommerce:${{ github.sha }}

      - name: Deploy to GKE
        run: |
          gcloud container clusters get-credentials prod-cluster --zone us-central1-a
          kubectl set image deployment/ecommerce ecommerce=gcr.io/${{ secrets.PROJECT_ID }}/ecommerce:${{ github.sha }}
```

---

## ✅ Ventajas de GitHub Actions

### 1. **Integración Nativa con GitHub**

- **Sin configuración adicional**: Los workflows se activan automáticamente
- **Pull Request checks**: Integración directa con code reviews
- **Status checks**: Bloqueo automático de merges si fallan los tests
- **Comentarios automáticos**: Resultados directamente en PRs

### 2. **Ecosistema y Marketplace**

- **12,000+ acciones** en el marketplace
- **Acciones oficiales** de proveedores (Google, AWS, Azure, Docker)
- **Comunidad activa**: Nuevas acciones constantemente
- **Reutilización fácil**: Acciones composables y modulares

### 3. **Flexibilidad Multi-Cloud**

- **No vendor lock-in**: Deploy a cualquier proveedor cloud
- **Configuración declarativa**: YAML versionado junto al código
- **Runners personalizados**: On-premises o cloud privado
- **Matrix builds**: Múltiples versiones/ambientes en paralelo

### 4. **Developer Experience Superior**

- **Feedback inmediato**: Resultados visibles en la UI de GitHub
- **Debugging fácil**: Logs detallados y re-ejecución de jobs
- **Secrets management**: Gestión segura de credenciales
- **Conditional workflows**: Lógica compleja de deployment

---

## ⚠️ Cuándo Considerar Google Cloud Build

### Google Cloud Build es mejor si:

1. **Infraestructura 100% GCP**: Todo el stack ya está en Google Cloud
2. **Integración profunda requerida**: Necesitas acceso nativo a servicios GCP
3. **Builds muy pesados**: Necesitas máquinas con más recursos
4. **Compliance estricto**: Requisitos específicos de residencia de datos

### Limitaciones de Google Cloud Build:

- **Configuración más compleja** para repos en GitHub
- **Menos opciones de runners** (solo GCP)
- **Marketplace limitado** comparado con GitHub Actions
- **Learning curve** mayor para equipos no familiarizados con GCP

---

## 🎯 Casos de Uso Específicos

### Para Frontend (Angular):

```yaml
name: Frontend CI/CD

on:
  push:
    paths: ["frontend/**"]

jobs:
  frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4

      - name: Install and build
        working-directory: ./frontend
        run: |
          npm ci
          npm run build:prod

      - name: Deploy to CDN
        uses: cloudflare/wrangler-action@v3
        with:
          apiToken: ${{ secrets.CF_API_TOKEN }}
          command: pages publish dist/
```

### Para Backend (NestJS):

```yaml
name: Backend CI/CD

on:
  push:
    paths: ["backend/**"]

jobs:
  backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Run tests
        working-directory: ./backend
        run: |
          npm ci
          npm run test
          npm run test:e2e

      - name: Build and deploy
        if: github.ref == 'refs/heads/main'
        run: |
          docker build -t backend:latest ./backend
          # Deploy to GKE cluster
```

---

## 📊 Métricas de Éxito

### KPIs para CI/CD

| Métrica                 | Target  | Actual | Tool                    |
| ----------------------- | ------- | ------ | ----------------------- |
| **Build time**          | <5 min  | -      | GitHub Actions insights |
| **Deploy frequency**    | >5/day  | -      | GitHub API              |
| **Lead time**           | <30 min | -      | GitHub metrics          |
| **MTTR**                | <15 min | -      | Incident tracking       |
| **Change failure rate** | <5%     | -      | Monitoring              |

### Monitoreo y Alertas

```yaml
- name: Notify on failure
  if: failure()
  uses: 8398a7/action-slack@v3
  with:
    status: failure
    channel: "#deployments"
    webhook_url: ${{ secrets.SLACK_WEBHOOK }}
```

---

## 🎯 Recomendación Final

### GitHub Actions es la elección correcta porque:

1. **Simplifica el workflow**: Un solo lugar para código, reviews y CI/CD
2. **Reduce complejidad**: Sin configurar conexiones entre herramientas
3. **Acelera development**: Feedback inmediato en pull requests
4. **Flexibilidad futura**: No nos ata a un solo proveedor cloud
5. **Costo-efectivo**: Límites generosos y precios competitivos

### Próximos Pasos

1. **Migrar workflows existentes** a GitHub Actions
2. **Configurar secrets** para GCP deployment
3. **Implementar workflows por componente** (frontend, backend, mobile)
4. **Setup de notificaciones** para el equipo
5. **Monitoreo de métricas** de CI/CD

---

## 📝 ¿Cuándo usar cada uno?

- **GitHub Actions (GHA)**: Ideal para desarrolladores que ya usan GitHub, buscan rapidez en la configuración y flexibilidad multi-cloud.
- **Google Cloud Build (GCB)**: Recomendado si toda tu infraestructura ya está en **Google Cloud** y buscas una solución altamente integrada con servicios como Cloud Run, App Engine o GKE.

GitHub Actions es una solución **más universal, fácil de adoptar y flexible**, especialmente si tu código ya está en GitHub y trabajas con múltiples servicios cloud.
