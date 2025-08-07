import type { StarlightUserConfig } from "@astrojs/starlight/types";

/**
 * Configuración del sidebar con pestañas para el sitio de documentación.
 * Los grupos de nivel superior se convierten en pestañas.
 */
export const sidebar = [
  // Pestaña de Inicio
  {
    label: "Inicio",
    items: [
      { label: "Introducción", slug: "index" },
      { label: "Resumen Ejecutivo", slug: "executive-summary" },
      { label: "Stack Tecnológico", slug: "tech-stack" },
    ],
  },

  // Pestaña de Arquitectura
  {
    label: "Arquitectura",
    items: [
      { label: "Visión General", slug: "architecture/overview" },
      { label: "Requisitos del Sistema", slug: "architecture/requirements" },
      { label: "Patrones de Arquitectura", slug: "architecture/patterns" },
    ],
  },

  // Pestaña de Decisiones Técnicas
  {
    label: "Decisiones Técnicas",
    items: [
      {
        label: "Infraestructura",
        items: [
          {
            label: "Herramientas de Monitoreo",
            slug: "tech-decisions/monitoring-tools",
          },
          { label: "Reverse Proxy", slug: "tech-decisions/reverse-proxy" },
          {
            label: "CDN (Content Delivery Network)",
            slug: "tech-decisions/cdn",
          },
        ],
      },
      {
        label: "Backend y Datos",
        items: [
          {
            label: "Almacenamiento de Objetos",
            slug: "tech-decisions/object-storage",
          },
          { label: "Colas de Trabajo", slug: "tech-decisions/job-queues" },
          { label: "CI/CD", slug: "tech-decisions/ci-cd" },
        ],
      },
    ],
  },

  // Pestaña de Seguridad
  {
    label: "Seguridad",
    items: [
      {
        label: "Políticas y Configuración",
        items: [
          { label: "Políticas de Seguridad", slug: "security/policies" },
          { label: "Certificados SSL", slug: "security/ssl-certificates" },
        ],
      },
      {
        label: "Autenticación",
        items: [
          { label: "Configuración de Auth", slug: "security/authentication" },
          {
            label: "Guía de Autenticación",
            slug: "security/authentication-guide",
          },
        ],
      },
    ],
  },

  // Pestaña de Análisis Financiero
  {
    label: "Financiero",
    items: [
      { label: "TCO (Costo Total)", slug: "financial/tco-analysis" },
      { label: "ROI por Tecnología", slug: "financial/roi-analysis" },
    ],
  },

  // Pestaña de Implementación
  {
    label: "Implementación",
    items: [
      {
        label: "Configuración y Despliegue",
        items: [
          {
            label: "Plan de Despliegue",
            slug: "implementation/deployment-plan",
          },
          {
            label: "Configuración de Kubernetes",
            slug: "implementation/kubernetes-setup",
          },
          {
            label: "Configuración de Docker",
            slug: "implementation/docker-setup",
          },
          {
            label: "Configuración de Monitoreo",
            slug: "implementation/monitoring-setup",
          },
        ],
      },
      {
        label: "Desarrollo",
        items: [
          { label: "Guía de Desarrollo", slug: "development/guide" },
          { label: "Referencia de APIs", slug: "development/api-reference" },
        ],
      },
      {
        label: "Operaciones",
        items: [{ label: "Métricas y KPIs", slug: "operations/metrics" }],
      },
    ],
  },
] satisfies StarlightUserConfig["sidebar"];
