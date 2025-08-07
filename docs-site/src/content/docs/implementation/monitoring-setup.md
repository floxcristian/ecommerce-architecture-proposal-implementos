---
title: "Configuración de Monitoreo"
description: "Configuración de Prometheus, Grafana y alertas"
---

# Configuración de Monitoreo

## Introducción

Esta guía cubre la configuración completa del stack de monitoreo para el e-commerce utilizando Prometheus, Grafana y Alertmanager.

## Stack de Monitoreo

### Componentes Principales

- **Prometheus** - Recolección y almacenamiento de métricas
- **Grafana** - Visualización y dashboards
- **Alertmanager** - Gestión de alertas
- **Node Exporter** - Métricas del sistema
- **Redis Exporter** - Métricas de Redis

## Configuración de Prometheus

### prometheus.yml

```yaml
global:
  scrape_interval: 15s
  evaluation_interval: 15s

rule_files:
  - "alert_rules.yml"

alerting:
  alertmanagers:
    - static_configs:
        - targets:
            - alertmanager:9093

scrape_configs:
  - job_name: "prometheus"
    static_configs:
      - targets: ["localhost:9090"]

  - job_name: "node"
    static_configs:
      - targets: ["node-exporter:9100"]

  - job_name: "backend"
    static_configs:
      - targets: ["backend:3000"]
    metrics_path: "/metrics"

  - job_name: "redis"
    static_configs:
      - targets: ["redis-exporter:9121"]

  - job_name: "postgres"
    static_configs:
      - targets: ["postgres-exporter:9187"]
```

### Reglas de Alertas

```yaml
# alert_rules.yml
groups:
  - name: ecommerce.rules
    rules:
      - alert: HighCPUUsage
        expr: 100 - (avg by(instance) (irate(node_cpu_seconds_total{mode="idle"}[5m])) * 100) > 80
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "Alto uso de CPU en {{ $labels.instance }}"
          description: "CPU usage is above 80% for more than 5 minutes"

      - alert: HighMemoryUsage
        expr: (node_memory_MemTotal_bytes - node_memory_MemAvailable_bytes) / node_memory_MemTotal_bytes * 100 > 85
        for: 5m
        labels:
          severity: critical
        annotations:
          summary: "Alto uso de memoria en {{ $labels.instance }}"

      - alert: ServiceDown
        expr: up == 0
        for: 1m
        labels:
          severity: critical
        annotations:
          summary: "Servicio {{ $labels.instance }} está down"

      - alert: DatabaseConnectionFailure
        expr: pg_up == 0
        for: 30s
        labels:
          severity: critical
        annotations:
          summary: "No se puede conectar a la base de datos"

      - alert: HighResponseTime
        expr: histogram_quantile(0.95, http_request_duration_seconds_bucket) > 0.5
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "Alto tiempo de respuesta en API"
```

## Configuración de Grafana

### Datasources

```yaml
# grafana-datasources.yml
apiVersion: 1

datasources:
  - name: Prometheus
    type: prometheus
    access: proxy
    url: http://prometheus:9090
    isDefault: true
```

### Dashboards Principales

#### Dashboard del Sistema

- CPU Usage por nodo
- Memoria utilizada
- Espacio en disco
- Network I/O
- Load average

#### Dashboard de Aplicación

- Requests por segundo
- Tiempo de respuesta
- Errores HTTP
- Conexiones de base de datos
- Cache hit rate

#### Dashboard de Negocio

- Órdenes por hora
- Revenue en tiempo real
- Usuarios activos
- Productos más vendidos
- Conversión de checkout

### Configuración de Dashboard

```json
{
  "dashboard": {
    "title": "E-commerce Overview",
    "panels": [
      {
        "title": "Requests per Second",
        "type": "stat",
        "targets": [
          {
            "expr": "rate(http_requests_total[5m])",
            "legendFormat": "RPS"
          }
        ]
      },
      {
        "title": "Response Time",
        "type": "graph",
        "targets": [
          {
            "expr": "histogram_quantile(0.95, http_request_duration_seconds_bucket)",
            "legendFormat": "95th percentile"
          }
        ]
      }
    ]
  }
}
```

## Alertmanager

### Configuración

```yaml
# alertmanager.yml
global:
  smtp_smarthost: "localhost:587"
  smtp_from: "alerts@implementos.cl"

route:
  group_by: ["alertname"]
  group_wait: 10s
  group_interval: 10s
  repeat_interval: 1h
  receiver: "web.hook"

receivers:
  - name: "web.hook"
    email_configs:
      - to: "admin@implementos.cl"
        subject: "🚨 Alerta: {{ .GroupLabels.alertname }}"
        body: |
          {{ range .Alerts }}
          Alerta: {{ .Annotations.summary }}
          Descripción: {{ .Annotations.description }}
          {{ end }}

    slack_configs:
      - api_url: "YOUR_SLACK_WEBHOOK_URL"
        channel: "#alerts"
        title: "Alerta en E-commerce"
        text: "{{ .CommonAnnotations.summary }}"

inhibit_rules:
  - source_match:
      severity: "critical"
    target_match:
      severity: "warning"
    equal: ["alertname", "dev", "instance"]
```

## Métricas Personalizadas

### Backend NestJS

```typescript
// metrics.service.ts
import { Injectable } from "@nestjs/common";
import { register, Counter, Histogram, Gauge } from "prom-client";

@Injectable()
export class MetricsService {
  private httpRequestsTotal = new Counter({
    name: "http_requests_total",
    help: "Total number of HTTP requests",
    labelNames: ["method", "route", "status_code"],
  });

  private httpRequestDuration = new Histogram({
    name: "http_request_duration_seconds",
    help: "HTTP request duration in seconds",
    labelNames: ["method", "route"],
    buckets: [0.1, 0.3, 0.5, 0.7, 1, 3, 5, 7, 10],
  });

  private activeUsers = new Gauge({
    name: "active_users_total",
    help: "Number of active users",
  });

  recordHttpRequest(
    method: string,
    route: string,
    statusCode: number,
    duration: number
  ) {
    this.httpRequestsTotal.inc({ method, route, status_code: statusCode });
    this.httpRequestDuration.observe({ method, route }, duration);
  }

  setActiveUsers(count: number) {
    this.activeUsers.set(count);
  }

  getMetrics() {
    return register.metrics();
  }
}
```

### Middleware de Métricas

```typescript
// metrics.middleware.ts
import { Injectable, NestMiddleware } from "@nestjs/common";
import { Request, Response, NextFunction } from "express";
import { MetricsService } from "./metrics.service";

@Injectable()
export class MetricsMiddleware implements NestMiddleware {
  constructor(private metricsService: MetricsService) {}

  use(req: Request, res: Response, next: NextFunction) {
    const startTime = Date.now();

    res.on("finish", () => {
      const duration = (Date.now() - startTime) / 1000;
      this.metricsService.recordHttpRequest(
        req.method,
        req.route?.path || req.path,
        res.statusCode,
        duration
      );
    });

    next();
  }
}
```

## Docker Compose para Monitoreo

```yaml
# docker-compose.monitoring.yml
version: "3.8"

services:
  prometheus:
    image: prom/prometheus:latest
    ports:
      - "9090:9090"
    volumes:
      - ./monitoring/prometheus.yml:/etc/prometheus/prometheus.yml
      - ./monitoring/alert_rules.yml:/etc/prometheus/alert_rules.yml
    command:
      - "--config.file=/etc/prometheus/prometheus.yml"
      - "--storage.tsdb.path=/prometheus"
      - "--web.console.libraries=/etc/prometheus/console_libraries"
      - "--web.console.templates=/etc/prometheus/consoles"
      - "--web.enable-lifecycle"

  grafana:
    image: grafana/grafana:latest
    ports:
      - "3001:3000"
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=admin123
    volumes:
      - grafana_data:/var/lib/grafana
      - ./monitoring/grafana-datasources.yml:/etc/grafana/provisioning/datasources/datasources.yml

  alertmanager:
    image: prom/alertmanager:latest
    ports:
      - "9093:9093"
    volumes:
      - ./monitoring/alertmanager.yml:/etc/alertmanager/alertmanager.yml

  node-exporter:
    image: prom/node-exporter:latest
    ports:
      - "9100:9100"
    volumes:
      - /proc:/host/proc:ro
      - /sys:/host/sys:ro
      - /:/rootfs:ro
    command:
      - "--path.procfs=/host/proc"
      - "--path.rootfs=/rootfs"
      - "--path.sysfs=/host/sys"

volumes:
  grafana_data:
```

## Comandos Útiles

```bash
# Verificar métricas de Prometheus
curl http://localhost:9090/metrics

# Recargar configuración de Prometheus
curl -X POST http://localhost:9090/-/reload

# Consultar API de Prometheus
curl 'http://localhost:9090/api/v1/query?query=up'

# Verificar alertas activas
curl http://localhost:9093/api/v1/alerts
```

## Mejores Prácticas

### Naming Conventions

- Usar snake_case para nombres de métricas
- Incluir unidades en el nombre: `_seconds`, `_bytes`, `_total`
- Ser consistente con labels

### Retención de Datos

- Prometheus: 15 días por defecto
- Para retención a largo plazo: usar Thanos o VictoriaMetrics

### Performance

- Evitar cardinalidad alta en labels
- Usar recording rules para consultas costosas
- Monitorear el propio Prometheus
