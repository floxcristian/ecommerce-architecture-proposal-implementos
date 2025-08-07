# Artifact Registry Configuration

## 📦 Google Artifact Registry Setup

### Crear Registry para el Proyecto

```bash
# Habilitar API
gcloud services enable artifactregistry.googleapis.com

# Crear registry para Docker images
gcloud artifacts repositories create ecommerce-images \
    --repository-format=docker \
    --location=us-central1 \
    --description="Ecommerce microservices container images"

# Crear registry para Helm charts
gcloud artifacts repositories create ecommerce-charts \
    --repository-format=helm \
    --location=us-central1 \
    --description="Ecommerce Helm charts repository"
```

### Configuración de Autenticación

```bash
# Configurar Docker para usar Artifact Registry
gcloud auth configure-docker us-central1-docker.pkg.dev

# Crear service account para CI/CD
gcloud iam service-accounts create artifact-registry-sa \
    --description="Service account for Artifact Registry access" \
    --display-name="Artifact Registry SA"

# Asignar roles necesarios
gcloud projects add-iam-policy-binding PROJECT_ID \
    --member="serviceAccount:artifact-registry-sa@PROJECT_ID.iam.gserviceaccount.com" \
    --role="roles/artifactregistry.writer"

# Generar key para GitHub Actions
gcloud iam service-accounts keys create artifact-registry-key.json \
    --iam-account=artifact-registry-sa@PROJECT_ID.iam.gserviceaccount.com
```

## 🚀 GitHub Actions Configuration

### Workflow para Build y Push

```yaml
# .github/workflows/docker-build.yml
name: Build and Push to Artifact Registry

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

env:
  PROJECT_ID: your-gcp-project-id
  GAR_LOCATION: us-central1
  REPOSITORY: ecommerce-images

jobs:
  build-and-push:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        service: [frontend, auth, orders, products]

    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Google Auth
        id: auth
        uses: google-github-actions/auth@v2
        with:
          credentials_json: "${{ secrets.GAR_JSON_KEY }}"

      - name: Docker Auth
        id: docker-auth
        uses: docker/login-action@v3
        with:
          registry: ${{ env.GAR_LOCATION }}-docker.pkg.dev
          username: _json_key
          password: ${{ secrets.GAR_JSON_KEY }}

      - name: Build and Push Container
        run: |-
          docker build -t "${{ env.GAR_LOCATION }}-docker.pkg.dev/${{ env.PROJECT_ID }}/${{ env.REPOSITORY }}/${{ matrix.service }}:${{ github.sha }}" ./apps/${{ matrix.service }}
          docker push "${{ env.GAR_LOCATION }}-docker.pkg.dev/${{ env.PROJECT_ID }}/${{ env.REPOSITORY }}/${{ matrix.service }}:${{ github.sha }}"

          # Tag como latest si es main branch
          if [[ "${{ github.ref }}" == "refs/heads/main" ]]; then
            docker tag "${{ env.GAR_LOCATION }}-docker.pkg.dev/${{ env.PROJECT_ID }}/${{ env.REPOSITORY }}/${{ matrix.service }}:${{ github.sha }}" "${{ env.GAR_LOCATION }}-docker.pkg.dev/${{ env.PROJECT_ID }}/${{ env.REPOSITORY }}/${{ matrix.service }}:latest"
            docker push "${{ env.GAR_LOCATION }}-docker.pkg.dev/${{ env.PROJECT_ID }}/${{ env.REPOSITORY }}/${{ matrix.service }}:latest"
          fi
```

### Workflow para Helm Charts

```yaml
# .github/workflows/helm-package.yml
name: Package and Push Helm Charts

on:
  push:
    paths:
      - "helm/**"
    branches: [main]

env:
  PROJECT_ID: your-gcp-project-id
  GAR_LOCATION: us-central1
  REPOSITORY: ecommerce-charts

jobs:
  helm-package:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Setup Helm
        uses: azure/setup-helm@v3
        with:
          version: "3.12.0"

      - name: Google Auth
        uses: google-github-actions/auth@v2
        with:
          credentials_json: "${{ secrets.GAR_JSON_KEY }}"

      - name: Configure Helm for Artifact Registry
        run: |
          gcloud auth configure-docker ${{ env.GAR_LOCATION }}-docker.pkg.dev
          helm registry login -u _json_key \
            --password-stdin ${{ env.GAR_LOCATION }}-docker.pkg.dev <<< '${{ secrets.GAR_JSON_KEY }}'

      - name: Package and Push Helm Charts
        run: |
          for chart in helm/*/; do
            if [ -f "$chart/Chart.yaml" ]; then
              chart_name=$(basename "$chart")
              helm package "$chart" --destination ./packaged-charts/
              helm push ./packaged-charts/$chart_name-*.tgz oci://${{ env.GAR_LOCATION }}-docker.pkg.dev/${{ env.PROJECT_ID }}/${{ env.REPOSITORY }}
            fi
          done
```

## 🔧 Kubernetes Integration

### ImagePullPolicy Configuration

```yaml
# deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: auth-service
spec:
  template:
    spec:
      containers:
        - name: auth
          image: us-central1-docker.pkg.dev/PROJECT_ID/ecommerce-images/auth:latest
          imagePullPolicy: Always
      imagePullSecrets:
        - name: artifact-registry-secret
```

### Crear Secret para Pull de Imágenes

```bash
# Crear secret en Kubernetes para pull de imágenes
kubectl create secret docker-registry artifact-registry-secret \
  --docker-server=us-central1-docker.pkg.dev \
  --docker-username=_json_key \
  --docker-password="$(cat artifact-registry-key.json)" \
  --docker-email=any@example.com

# O usar Workload Identity (recomendado)
kubectl annotate serviceaccount default \
  iam.gke.io/gcp-service-account=artifact-registry-sa@PROJECT_ID.iam.gserviceaccount.com
```

## 📊 Ventajas de Artifact Registry

### vs Docker Hub

| Feature                    | Artifact Registry     | Docker Hub       |
| -------------------------- | --------------------- | ---------------- |
| **Integración GCP**        | ✅ Nativa             | ❌ Externa       |
| **IAM Integration**        | ✅ Granular           | ❌ Básico        |
| **Vulnerability Scanning** | ✅ Automático         | 💰 Paid          |
| **Multi-format**           | ✅ Docker, Helm, etc  | ❌ Solo Docker   |
| **Regional Replication**   | ✅ Automática         | ❌ Manual        |
| **Network Egress**         | ✅ Gratuito en región | 💰 Siempre costo |

### vs Container Registry (Legacy)

| Feature                  | Artifact Registry           | Container Registry |
| ------------------------ | --------------------------- | ------------------ |
| **Multi-format Support** | ✅ Docker, Helm, Maven, etc | ❌ Solo Docker     |
| **Granular IAM**         | ✅ Por repositorio          | ❌ Por proyecto    |
| **Regional Control**     | ✅ Específico               | ❌ Global          |
| **Future Support**       | ✅ Activo desarrollo        | ⚠️ Deprecated      |

## 🎯 URLs de Registry

### Docker Images

```bash
# Frontend
us-central1-docker.pkg.dev/PROJECT_ID/ecommerce-images/frontend:latest

# Auth Service
us-central1-docker.pkg.dev/PROJECT_ID/ecommerce-images/auth:latest

# Orders Service
us-central1-docker.pkg.dev/PROJECT_ID/ecommerce-images/orders:latest

# Products Service
us-central1-docker.pkg.dev/PROJECT_ID/ecommerce-images/products:latest
```

### Helm Charts

```bash
# Instalar desde Artifact Registry
helm install auth-service oci://us-central1-docker.pkg.dev/PROJECT_ID/ecommerce-charts/auth-service --version 1.0.0
```

## 🔐 Security Best Practices

### Registry Permissions

```bash
# Solo lectura para GKE nodes
gcloud projects add-iam-policy-binding PROJECT_ID \
    --member="serviceAccount:GKE_NODE_SA@PROJECT_ID.iam.gserviceaccount.com" \
    --role="roles/artifactregistry.reader"

# Escritura solo para CI/CD
gcloud projects add-iam-policy-binding PROJECT_ID \
    --member="serviceAccount:artifact-registry-sa@PROJECT_ID.iam.gserviceaccount.com" \
    --role="roles/artifactregistry.writer"
```

### Image Scanning

```bash
# Habilitar vulnerability scanning automático
gcloud artifacts repositories update ecommerce-images \
    --location=us-central1 \
    --enable-vulnerability-scanning
```
