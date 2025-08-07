# GKE Cluster Architecture - Single vs Multi Cluster

## 🚀 Arquitectura Recomendada: UN Solo GKE Cluster

### Estructura del Cluster

```
GKE Cluster "ecommerce-production"
├── Node Pool 1 (Zona us-central1-a)
│   ├── Node 1: e2-standard-2 (2 vCPU, 8GB RAM)
│   └── Node 2: e2-standard-2 (2 vCPU, 8GB RAM)
├── Node Pool 2 (Zona us-central1-b)
│   ├── Node 3: e2-standard-2 (2 vCPU, 8GB RAM)
│   └── Node 4: e2-standard-2 (2 vCPU, 8GB RAM)
└── Node Pool 3 (Zona us-central1-c)
    ├── Node 5: e2-standard-2 (2 vCPU, 8GB RAM)
    └── Node 6: e2-standard-2 (2 vCPU, 8GB RAM)
```

### Distribución de Pods en el Cluster

```yaml
# Tus aplicaciones distribuidas en UN cluster
Cluster: ecommerce-production
├── Frontend Pods (3 réplicas)
│   ├── Pod 1 → Node 1 (Zona A)
│   ├── Pod 2 → Node 3 (Zona B)
│   └── Pod 3 → Node 5 (Zona C)
├── Auth Service Pods (2 réplicas)
│   ├── Pod 1 → Node 2 (Zona A)
│   └── Pod 2 → Node 4 (Zona B)
├── Orders Service Pods (2 réplicas)
│   ├── Pod 1 → Node 6 (Zona C)
│   └── Pod 2 → Node 1 (Zona A)
└── Products Service Pods (2 réplicas)
    ├── Pod 1 → Node 3 (Zona B)
    └── Pod 2 → Node 5 (Zona C)
```

## 🎯 Single Cluster vs Multi Cluster

### ✅ Recomendado: Single Cluster

```yaml
# Configuración GKE
cluster_name: "ecommerce-production"
location: "us-central1" # Regional cluster (multi-zona)
node_pools:
  - name: "general-pool"
    node_count: 2
    machine_type: "e2-standard-2"
    zones: ["us-central1-a", "us-central1-b", "us-central1-c"]

services_in_cluster:
  - frontend (3 pods)
  - auth-service (2 pods)
  - orders-service (2 pods)
  - products-service (2 pods)
  - redis (1 pod + replica)
  - traefik-ingress
```

### ❌ No Recomendado: Multi Cluster (para tu caso)

```yaml
# Innecesario para tu ecommerce
clusters:
  - frontend-cluster # Overkill
  - backend-cluster # Complejo
  - data-cluster # Costoso
```

## 🔧 Configuración Terraform para GKE

### Cluster Regional (Multi-Zona)

```hcl
# terraform/gke-cluster.tf
resource "google_container_cluster" "ecommerce_cluster" {
  name     = "ecommerce-production"
  location = "us-central1"  # Regional = multi-zona automático

  # Configuración de red
  network    = google_compute_network.vpc.name
  subnetwork = google_compute_subnetwork.subnet.name

  # Configuración inicial
  remove_default_node_pool = true
  initial_node_count       = 1

  # Configuración de seguridad
  master_auth {
    client_certificate_config {
      issue_client_certificate = false
    }
  }

  # IP privadas para seguridad
  private_cluster_config {
    enable_private_nodes    = true
    enable_private_endpoint = false
    master_ipv4_cidr_block  = "172.16.0.0/28"
  }

  # Addons útiles
  addons_config {
    horizontal_pod_autoscaling {
      disabled = false
    }
    network_policy_config {
      disabled = false
    }
  }
}

# Node pool optimizado
resource "google_container_node_pool" "general_pool" {
  name       = "general-pool"
  location   = "us-central1"
  cluster    = google_container_cluster.ecommerce_cluster.name
  node_count = 2  # 2 nodos por zona = 6 nodos total

  node_config {
    preemptible  = false
    machine_type = "e2-standard-2"  # 2 vCPU, 8GB RAM

    # Optimización para costos
    disk_size_gb = 50
    disk_type    = "pd-standard"

    # Security
    service_account = google_service_account.gke_sa.email
    oauth_scopes = [
      "https://www.googleapis.com/auth/cloud-platform"
    ]

    # Labels para organización
    labels = {
      environment = "production"
      team        = "devops"
    }
  }

  # Auto-scaling por zona
  autoscaling {
    min_node_count = 1
    max_node_count = 4
  }

  # Rolling updates
  management {
    auto_repair  = true
    auto_upgrade = true
  }
}
```

## 📊 Ventajas del Single Cluster

### Costo-Efectivo

| Aspecto           | Single Cluster             | Multi Cluster           |
| ----------------- | -------------------------- | ----------------------- |
| **Control Plane** | $0.10/hora                 | $0.10/hora × N clusters |
| **Networking**    | Gratuito interno           | Costo entre clusters    |
| **Management**    | Simple                     | Complejo                |
| **Resources**     | Compartidos eficientemente | Desperdicio             |

### Simplificación Operacional

```yaml
# Un solo cluster = Una sola configuración
kubectl config:
  - context: ecommerce-production
  - namespace: default, monitoring, ingress-system

# vs múltiples clusters
kubectl config:
  - context: frontend-cluster
  - context: backend-cluster
  - context: data-cluster
```

## 🎯 Cuándo usar Multi Cluster

### ✅ Casos válidos para Multi Cluster:

- **Geografía**: Clusters en diferentes regiones/continentes
- **Compliance**: Separación por regulaciones
- **Equipos**: Aislamiento total entre departamentos
- **Staging**: Producción vs Development en clusters separados

### ❌ Tu caso NO necesita Multi Cluster:

- **Escala pequeña**: < 100 pods
- **Una aplicación**: Ecommerce monolítico (microservicios relacionados)
- **Un equipo**: Mismo team desarrolla todo
- **Una región**: Usuarios principalmente locales

## 🚀 Configuración Recomendada

### Cluster Setup

```bash
# Crear cluster regional (multi-zona automático)
gcloud container clusters create ecommerce-production \
    --location=us-central1 \
    --machine-type=e2-standard-2 \
    --num-nodes=2 \
    --enable-autoscaling \
    --min-nodes=1 \
    --max-nodes=4 \
    --enable-autorepair \
    --enable-autoupgrade \
    --network=ecommerce-vpc \
    --subnetwork=ecommerce-subnet \
    --enable-ip-alias \
    --enable-network-policy
```

### Namespaces para Organización

```yaml
# Organización dentro del cluster
apiVersion: v1
kind: Namespace
metadata:
  name: frontend
---
apiVersion: v1
kind: Namespace
metadata:
  name: backend
---
apiVersion: v1
kind: Namespace
metadata:
  name: data
---
apiVersion: v1
kind: Namespace
metadata:
  name: monitoring
```

## 🎯 Resultado Final

### Tu Arquitectura Óptima:

```
1 GKE Cluster Regional (us-central1)
├── 6 Nodos (2 por zona A, B, C)
├── Namespaces para organización
├── Pods distribuidos automáticamente
└── HPA para auto-scaling

= Costo eficiente + Alta disponibilidad + Simple gestión
```
