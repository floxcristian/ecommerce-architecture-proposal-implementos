---
title: Autenticación y Autorización
description: Estrategias de autenticación y autorización para la arquitectura de e-commerce
---

# Autenticación y Autorización

## Estrategia de Autenticación

### JWT (JSON Web Tokens)

- **Ventajas**: Stateless, escalable, compatible con microservicios
- **Implementación**: Auth0 o servicio personalizado con NestJS
- **Tiempo de vida**: Access tokens (15 min), Refresh tokens (7 días)

### OAuth 2.0 / OpenID Connect

- **Proveedores**: Google, Facebook, GitHub
- **Uso**: Autenticación social para usuarios finales
- **Flujo**: Authorization Code con PKCE

## Autorización Basada en Roles (RBAC)

### Roles del Sistema

- **Super Admin**: Acceso completo al sistema
- **Admin**: Gestión de productos, usuarios, pedidos
- **Vendedor**: Gestión de productos propios
- **Cliente**: Navegación y compras

### Permisos Granulares

```yaml
permisos:
  productos:
    - crear
    - leer
    - actualizar
    - eliminar
  usuarios:
    - leer
    - actualizar_perfil
  pedidos:
    - crear
    - leer_propios
    - actualizar_estado
```

## Seguridad de APIs

### Rate Limiting

- **Límites por usuario**: 100 requests/minuto
- **Límites por IP**: 1000 requests/minuto
- **Implementación**: Redis + middleware personalizado

### Validación de Entrada

- **Sanitización**: Prevención de XSS y SQL injection
- **Validación de esquemas**: JSON Schema validation
- **Filtros**: Whitelist de campos permitidos

## Auditoría y Logs

### Eventos a Auditar

- Inicios de sesión fallidos
- Cambios de permisos
- Accesos a datos sensibles
- Transacciones financieras

### Retención de Logs

- **Logs de seguridad**: 2 años
- **Logs de transacciones**: 7 años
- **Logs de navegación**: 30 días
