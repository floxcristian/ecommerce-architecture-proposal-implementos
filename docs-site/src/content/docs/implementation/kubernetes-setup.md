---
title: "Configuración de Kubernetes"
description: "Guía completa para configurar Kubernetes en GCP"
---

# Configuración de Kubernetes

## Introducción

Esta guía cubre la configuración completa de Kubernetes para el despliegue del e-commerce en Google Cloud Platform.

## Requisitos Previos

- Cuenta de Google Cloud Platform
- CLI de `gcloud` instalado
- `kubectl` configurado
- Docker instalado

## Configuración del Cluster

### 1. Crear Cluster GKE

```bash
gcloud container clusters create ecommerce-cluster \
  --zone=us-central1-a \
  --machine-type=e2-standard-4 \
  --num-nodes=3 \
  --enable-autoscaling \
  --min-nodes=1 \
  --max-nodes=10
```

### 2. Configurar kubectl

```bash
gcloud container clusters get-credentials ecommerce-cluster \
  --zone=us-central1-a
```

## Estructura de Namespaces

```yaml
# namespaces.yaml
apiVersion: v1
kind: Namespace
metadata:
  name: ecommerce-prod
---
apiVersion: v1
kind: Namespace
metadata:
  name: ecommerce-dev
---
apiVersion: v1
kind: Namespace
metadata:
  name: monitoring
```

## Configuración de Ingress

### Traefik como Ingress Controller

```yaml
# traefik-config.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: traefik-config
  namespace: kube-system
data:
  traefik.yml: |
    entryPoints:
      web:
        address: ":80"
      websecure:
        address: ":443"
    certificatesResolvers:
      letsencrypt:
        acme:
          email: admin@implementos.cl
          storage: /data/acme.json
          httpChallenge:
            entryPoint: web
```

## Deployments

### Frontend Angular

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: frontend
  namespace: ecommerce-prod
spec:
  replicas: 3
  selector:
    matchLabels:
      app: frontend
  template:
    metadata:
      labels:
        app: frontend
    spec:
      containers:
        - name: frontend
          image: gcr.io/proyecto/frontend:latest
          ports:
            - containerPort: 80
          resources:
            requests:
              memory: "256Mi"
              cpu: "250m"
            limits:
              memory: "512Mi"
              cpu: "500m"
```

### Backend NestJS

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: backend
  namespace: ecommerce-prod
spec:
  replicas: 2
  selector:
    matchLabels:
      app: backend
  template:
    metadata:
      labels:
        app: backend
    spec:
      containers:
        - name: backend
          image: gcr.io/proyecto/backend:latest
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
              memory: "512Mi"
              cpu: "500m"
            limits:
              memory: "1Gi"
              cpu: "1000m"
```

## Services

```yaml
apiVersion: v1
kind: Service
metadata:
  name: frontend-service
  namespace: ecommerce-prod
spec:
  selector:
    app: frontend
  ports:
    - port: 80
      targetPort: 80
  type: ClusterIP
```

## Secrets y ConfigMaps

### Database Secret

```yaml
apiVersion: v1
kind: Secret
metadata:
  name: db-secret
  namespace: ecommerce-prod
type: Opaque
data:
  url: <base64-encoded-database-url>
  username: <base64-encoded-username>
  password: <base64-encoded-password>
```

## Monitoring

### Prometheus

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: prometheus
  namespace: monitoring
spec:
  replicas: 1
  selector:
    matchLabels:
      app: prometheus
  template:
    metadata:
      labels:
        app: prometheus
    spec:
      containers:
        - name: prometheus
          image: prom/prometheus:latest
          ports:
            - containerPort: 9090
```

## Escalado Automático

```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: frontend-hpa
  namespace: ecommerce-prod
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: frontend
  minReplicas: 2
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
```

## Comandos Útiles

```bash
# Ver pods
kubectl get pods -n ecommerce-prod

# Ver logs
kubectl logs -f deployment/backend -n ecommerce-prod

# Aplicar configuración
kubectl apply -f k8s/

# Escalar deployment
kubectl scale deployment frontend --replicas=5 -n ecommerce-prod
```

## Troubleshooting

### Problemas Comunes

1. **Pods en estado Pending**

   - Verificar recursos disponibles
   - Revisar limits y requests

2. **Errores de conectividad**

   - Verificar services
   - Revisar network policies

3. **Certificados SSL**
   - Verificar cert-manager
   - Revisar ingress annotations
