---
title: "Configuración de Docker"
description: "Configuración de contenedores Docker para microservicios"
---

# Configuración de Docker

## Introducción

Esta guía cubre la configuración de Docker para containerizar todos los microservicios del e-commerce.

## Estructura de Dockerfiles

### Frontend Angular

```dockerfile
# Dockerfile.frontend
FROM node:18-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build:prod

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### Backend NestJS

```dockerfile
# Dockerfile.backend
FROM node:18-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

FROM node:18-alpine AS production
WORKDIR /app

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package*.json ./

USER node
EXPOSE 3000
CMD ["node", "dist/main.js"]
```

### Microservicio de Productos

```dockerfile
# Dockerfile.products
FROM node:18-alpine AS builder

WORKDIR /app
COPY apps/products/package*.json ./
RUN npm ci --only=production

COPY apps/products/ .
RUN npm run build

FROM node:18-alpine AS production
WORKDIR /app

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist

USER node
EXPOSE 3001
CMD ["node", "dist/main.js"]
```

## Docker Compose para Desarrollo

```yaml
# docker-compose.dev.yml
version: "3.8"

services:
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: ecommerce
      POSTGRES_USER: admin
      POSTGRES_PASSWORD: password123
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data

  backend:
    build:
      context: .
      dockerfile: Dockerfile.backend
    environment:
      DATABASE_URL: postgresql://admin:password123@postgres:5432/ecommerce
      REDIS_URL: redis://redis:6379
    ports:
      - "3000:3000"
    depends_on:
      - postgres
      - redis
    volumes:
      - ./apps/backend:/app
      - /app/node_modules

  frontend:
    build:
      context: .
      dockerfile: Dockerfile.frontend
    ports:
      - "4200:80"
    depends_on:
      - backend

  products-service:
    build:
      context: .
      dockerfile: Dockerfile.products
    environment:
      DATABASE_URL: postgresql://admin:password123@postgres:5432/ecommerce
    ports:
      - "3001:3001"
    depends_on:
      - postgres

volumes:
  postgres_data:
  redis_data:
```

## Multi-stage Builds

### Optimización de Imágenes

```dockerfile
# Dockerfile.optimized
FROM node:18-alpine AS dependencies
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production && npm cache clean --force

FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:18-alpine AS production
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nestjs -u 1001

WORKDIR /app
COPY --from=dependencies --chown=nestjs:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=nestjs:nodejs /app/dist ./dist

USER nestjs
EXPOSE 3000
CMD ["node", "dist/main.js"]
```

## Configuración de Nginx

```nginx
# nginx.conf
events {
  worker_connections 1024;
}

http {
  include       /etc/nginx/mime.types;
  default_type  application/octet-stream;

  upstream backend {
    server backend:3000;
  }

  server {
    listen 80;
    server_name localhost;

    # Frontend
    location / {
      root /usr/share/nginx/html;
      index index.html;
      try_files $uri $uri/ /index.html;
    }

    # API Proxy
    location /api/ {
      proxy_pass http://backend/;
      proxy_set_header Host $host;
      proxy_set_header X-Real-IP $remote_addr;
      proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
      proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Health check
    location /health {
      access_log off;
      return 200 "healthy\n";
      add_header Content-Type text/plain;
    }
  }
}
```

## Scripts de Construcción

### build.sh

```bash
#!/bin/bash

# Script para construir todas las imágenes

set -e

echo "🔨 Construyendo imágenes Docker..."

# Frontend
echo "📦 Construyendo Frontend..."
docker build -f Dockerfile.frontend -t ecommerce/frontend:latest .

# Backend
echo "🚀 Construyendo Backend..."
docker build -f Dockerfile.backend -t ecommerce/backend:latest .

# Microservicios
echo "🛍️ Construyendo Productos Service..."
docker build -f Dockerfile.products -t ecommerce/products:latest .

echo "👥 Construyendo Users Service..."
docker build -f Dockerfile.users -t ecommerce/users:latest .

echo "🛒 Construyendo Orders Service..."
docker build -f Dockerfile.orders -t ecommerce/orders:latest .

echo "✅ Todas las imágenes construidas exitosamente!"
```

### deploy.sh

```bash
#!/bin/bash

# Script para desplegar en Google Container Registry

set -e

PROJECT_ID="ecommerce-project"
REGION="us-central1"

echo "🚀 Desplegando imágenes a GCR..."

# Tag y push de imágenes
docker tag ecommerce/frontend:latest gcr.io/$PROJECT_ID/frontend:latest
docker tag ecommerce/backend:latest gcr.io/$PROJECT_ID/backend:latest
docker tag ecommerce/products:latest gcr.io/$PROJECT_ID/products:latest

docker push gcr.io/$PROJECT_ID/frontend:latest
docker push gcr.io/$PROJECT_ID/backend:latest
docker push gcr.io/$PROJECT_ID/products:latest

echo "✅ Imágenes desplegadas exitosamente!"
```

## Optimización

### .dockerignore

```gitignore
node_modules
npm-debug.log
.git
.gitignore
README.md
.env
.nyc_output
coverage
.vscode
.idea
*.log
dist
build
.cache
.DS_Store
```

### Health Checks

```dockerfile
# En el Dockerfile
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3000/health || exit 1
```

## Comandos Útiles

```bash
# Construir todas las imágenes
docker-compose build

# Levantar servicios
docker-compose up -d

# Ver logs
docker-compose logs -f backend

# Parar servicios
docker-compose down

# Limpiar imágenes
docker system prune -a

# Ejecutar comando en contenedor
docker exec -it backend_container_name bash
```

## Troubleshooting

### Problemas Comunes

1. **Error de memoria durante build**

   ```bash
   docker build --memory=4g -f Dockerfile .
   ```

2. **Problemas de permisos**

   ```dockerfile
   RUN chown -R node:node /app
   USER node
   ```

3. **Variables de entorno**
   ```yaml
   environment:
     NODE_ENV: production
     DATABASE_URL: ${DATABASE_URL}
   ```
