# Angular SSR en Kubernetes - Estrategia de Pods

## 🎯 Configuración de Replicas para Angular SSR

### Deployment con 3 Replicas

```yaml
# k8s/frontend-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: angular-frontend
  labels:
    app: angular-frontend
spec:
  replicas: 3 # Equivalente a PM2 --instances 3
  selector:
    matchLabels:
      app: angular-frontend
  template:
    metadata:
      labels:
        app: angular-frontend
    spec:
      containers:
        - name: angular-app
          image: us-central1-docker.pkg.dev/PROJECT_ID/ecommerce-images/frontend:latest
          ports:
            - containerPort: 4000 # Puerto SSR de Angular
          env:
            - name: NODE_ENV
              value: "production"
            - name: PORT
              value: "4000"
          resources:
            requests:
              memory: "256Mi"
              cpu: "200m"
            limits:
              memory: "512Mi"
              cpu: "500m"
          livenessProbe:
            httpGet:
              path: /health
              port: 4000
            initialDelaySeconds: 30
            periodSeconds: 10
          readinessProbe:
            httpGet:
              path: /ready
              port: 4000
            initialDelaySeconds: 5
            periodSeconds: 5
      imagePullSecrets:
        - name: artifact-registry-secret
```

### Service para Load Balancing

```yaml
# k8s/frontend-service.yaml
apiVersion: v1
kind: Service
metadata:
  name: angular-frontend-service
spec:
  selector:
    app: angular-frontend
  ports:
    - protocol: TCP
      port: 80
      targetPort: 4000
  type: ClusterIP
```

### HorizontalPodAutoscaler (HPA)

```yaml
# k8s/frontend-hpa.yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: angular-frontend-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: angular-frontend
  minReplicas: 3 # Mínimo 3 pods (como PM2)
  maxReplicas: 10 # Máximo 10 pods bajo carga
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

## 🚀 Ventajas vs PM2

### Distribución y Resilencia

| Aspecto                | PM2                            | Kubernetes                  |
| ---------------------- | ------------------------------ | --------------------------- |
| **Distribución**       | ❌ Un servidor                 | ✅ Múltiples nodos          |
| **Failover**           | ⚠️ Si falla servidor, todo cae | ✅ Pods en diferentes nodos |
| **Escalado**           | ❌ Manual                      | ✅ Automático (HPA)         |
| **Resource Isolation** | ⚠️ Comparten recursos          | ✅ Limits por pod           |
| **Health Checks**      | ⚠️ Básico                      | ✅ Liveness + Readiness     |

### Performance Optimizada

```yaml
# Configuración para máximo rendimiento SSR
spec:
  containers:
    - name: angular-app
      image: frontend:latest
      env:
        # Optimizaciones Node.js
        - name: NODE_OPTIONS
          value: "--max-old-space-size=400 --optimize-for-size"
        # Cache SSR
        - name: SSR_CACHE_TTL
          value: "300" # 5 minutos
        # Prerender routes populares
        - name: PRERENDER_ROUTES
          value: "/,/products,/categories"
      resources:
        requests:
          memory: "256Mi" # Equivalente a ~256MB por instancia PM2
          cpu: "200m" # 0.2 CPU cores
        limits:
          memory: "512Mi" # Límite superior
          cpu: "500m" # 0.5 CPU cores máximo
```

## 🎯 Estrategia de Escalado Inteligente

### Pod Disruption Budget

```yaml
# Garantiza disponibilidad durante updates
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: angular-frontend-pdb
spec:
  minAvailable: 2 # Siempre mantener al menos 2 pods
  selector:
    matchLabels:
      app: angular-frontend
```

### Rolling Update Strategy

```yaml
# Actualizaciones sin downtime
spec:
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1 # Máximo 1 pod extra durante update
      maxUnavailable: 1 # Máximo 1 pod no disponible
```

## 🔧 Configuración Angular SSR Optimizada

### Dockerfile para SSR

```dockerfile
# Dockerfile.frontend
FROM node:18-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build:ssr

FROM node:18-alpine AS runtime
WORKDIR /app

# Copiar solo lo necesario para SSR
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./

# Health check endpoints
COPY health-check.js ./

# Usuario no-root para seguridad
RUN addgroup -g 1001 -S nodejs
RUN adduser -S angular -u 1001
USER angular

EXPOSE 4000

# Comando optimizado para SSR
CMD ["node", "dist/server/main.js"]
```

### Health Check para SSR

```javascript
// health-check.js
const express = require("express");
const app = express();

app.get("/health", (req, res) => {
  res.status(200).json({
    status: "healthy",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

app.get("/ready", (req, res) => {
  // Verificar que SSR esté listo
  if (global.ssrReady) {
    res.status(200).json({ status: "ready" });
  } else {
    res.status(503).json({ status: "not ready" });
  }
});
```

## 📊 Comparativa de Rendimiento

### PM2 Setup Actual

```
1 servidor físico
├── 3 procesos Node.js (PM2)
├── Memoria compartida
└── CPU compartida
```

### Kubernetes Setup Recomendado

```
GKE Cluster (3+ nodos)
├── Pod 1 (Nodo A) - 256MB, 0.2 CPU
├── Pod 2 (Nodo B) - 256MB, 0.2 CPU
├── Pod 3 (Nodo C) - 256MB, 0.2 CPU
└── HPA: Escala automáticamente hasta 10 pods
```

## 🎯 Recomendación Final

### Configuración Inicial (equivalente a PM2)

- **3 pods mínimos** (réplicas)
- **256MB RAM** por pod
- **0.2 CPU** por pod
- **HPA habilitado** para picos de tráfico

### Configuración Optimizada (mejorada)

- **HPA**: 3-10 pods según demanda
- **Pod Disruption Budget**: Mínimo 2 pods siempre
- **Resource Limits**: Evitar resource starvation
- **Rolling Updates**: Cero downtime en deployments

Esta configuración te dará **mejor rendimiento que PM2** porque:

- ✅ **Distribución real** entre nodos físicos
- ✅ **Escalado automático** según carga
- ✅ **Resilencia** ante fallas de nodo
- ✅ **Aislamiento de recursos** por pod
