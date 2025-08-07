---
title: Guía de Desarrollo
description: Guía para desarrolladores del equipo sobre setup, workflows y mejores prácticas
---

# Guía de Desarrollo

## 🚀 Quick Start

### Prerrequisitos

```bash
# Node.js 18+ y npm
node --version # v18.0.0+
npm --version  # 8.0.0+

# Docker y Docker Compose
docker --version         # 20.0.0+
docker-compose --version # 2.0.0+

# Git
git --version # 2.30.0+
```

### Setup Local

```bash
# 1. Clonar el repositorio
git clone https://github.com/tu-org/ecommerce-platform.git
cd ecommerce-platform

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
cp .env.example .env
# Editar .env con tus configuraciones locales

# 4. Iniciar servicios con Docker
docker-compose up -d

# 5. Ejecutar migraciones
npm run db:migrate

# 6. Sembrar datos de prueba
npm run db:seed

# 7. Iniciar la aplicación
npm run dev
```

### Verificación

```bash
# API Health Check
curl http://localhost:3000/health

# Frontend
open http://localhost:3001

# Admin Panel
open http://localhost:3002
```

## 📁 Estructura del Proyecto

```
ecommerce-platform/
├── 📁 services/
│   ├── 📁 api-gateway/          # Gateway principal
│   ├── 📁 user-service/         # Gestión de usuarios
│   ├── 📁 product-service/      # Catálogo de productos
│   ├── 📁 order-service/        # Procesamiento de órdenes
│   ├── 📁 payment-service/      # Pagos y transacciones
│   ├── 📁 notification-service/ # Emails y notificaciones
│   └── 📁 inventory-service/    # Gestión de inventario
├── 📁 frontend/
│   ├── 📁 web-app/             # App React para usuarios
│   ├── 📁 admin-panel/         # Panel de administración
│   └── 📁 mobile-app/          # React Native (futuro)
├── 📁 infrastructure/
│   ├── 📁 docker/              # Dockerfiles y compose
│   ├── 📁 kubernetes/          # Manifests K8s
│   └── 📁 terraform/           # Infrastructure as Code
├── 📁 shared/
│   ├── 📁 types/               # TypeScript types
│   ├── 📁 utils/               # Utilidades compartidas
│   └── 📁 constants/           # Constantes globales
└── 📁 docs/                    # Documentación
```

## 🔧 Comandos Útiles

### Desarrollo

```bash
# Iniciar todos los servicios
npm run dev

# Iniciar servicio específico
npm run dev:user-service
npm run dev:api-gateway

# Builds
npm run build              # Build todos los servicios
npm run build:frontend     # Solo frontend
npm run build:backend      # Solo backend services

# Testing
npm test                   # Todos los tests
npm run test:unit          # Unit tests
npm run test:integration   # Integration tests
npm run test:e2e           # End-to-end tests
```

### Base de Datos

```bash
# Migraciones
npm run db:migrate         # Ejecutar migraciones
npm run db:rollback        # Rollback última migración
npm run db:reset           # Reset completo

# Datos de prueba
npm run db:seed            # Sembrar datos
npm run db:seed:prod       # Datos para producción
```

### Docker

```bash
# Servicios completos
docker-compose up -d       # Iniciar en background
docker-compose down        # Detener servicios
docker-compose logs -f     # Ver logs en tiempo real

# Servicios individuales
docker-compose up postgres redis
docker-compose restart api-gateway
```

## 🌊 Git Workflow

### Branching Strategy

```
main                    # Producción
├── develop            # Desarrollo principal
│   ├── feature/AUTH-123-login-endpoint
│   ├── feature/PROD-456-search-filters
│   └── hotfix/URGENT-789-payment-bug
└── release/v1.2.0     # Preparación para release
```

### Commit Convention

```bash
# Formato: type(scope): description
feat(auth): add JWT token refresh endpoint
fix(payment): resolve Stripe webhook validation
docs(readme): update installation instructions
style(frontend): fix ESLint warnings
refactor(orders): extract order validation logic
test(products): add unit tests for search
```

### Pull Request Process

1. **Crear feature branch** desde `develop`
2. **Implementar cambios** con tests
3. **Ejecutar linting** y tests localmente
4. **Crear PR** hacia `develop`
5. **Code review** por 2 miembros del equipo
6. **Merge** después de approval

## 🧪 Testing

### Estructura de Tests

```
tests/
├── 📁 unit/               # Unit tests
│   ├── user.test.js
│   └── product.test.js
├── 📁 integration/        # Integration tests
│   ├── api.test.js
│   └── database.test.js
└── 📁 e2e/               # End-to-end tests
    ├── checkout.test.js
    └── admin.test.js
```

### Writing Tests

```javascript
// Unit Test Example
describe("UserService", () => {
  it("should create user with valid data", async () => {
    const userData = {
      email: "test@example.com",
      password: "securePassword123",
    };

    const user = await UserService.create(userData);

    expect(user.email).toBe(userData.email);
    expect(user.password).toBeUndefined(); // Password should be hashed
  });
});

// Integration Test Example
describe("POST /api/orders", () => {
  it("should create order with valid payload", async () => {
    const response = await request(app)
      .post("/api/orders")
      .set("Authorization", `Bearer ${authToken}`)
      .send(orderPayload)
      .expect(201);

    expect(response.body.id).toBeDefined();
    expect(response.body.status).toBe("pending");
  });
});
```

## 🎨 Code Standards

### TypeScript/JavaScript

```javascript
// ✅ Buenas prácticas
interface User {
  id: string;
  email: string;
  createdAt: Date;
}

const createUser = async (userData: CreateUserRequest): Promise<User> => {
  // Validar input
  if (!userData.email) {
    throw new ValidationError("Email is required");
  }

  // Lógica de negocio
  const hashedPassword = await bcrypt.hash(userData.password, 10);

  return await userRepository.create({
    ...userData,
    password: hashedPassword,
  });
};

// ❌ Evitar
function createUser(data) {
  return db.users.create(data);
}
```

### API Design

```javascript
// ✅ RESTful endpoints
GET    /api/v1/users           # Listar usuarios
GET    /api/v1/users/:id       # Obtener usuario específico
POST   /api/v1/users           # Crear usuario
PUT    /api/v1/users/:id       # Actualizar usuario completo
PATCH  /api/v1/users/:id       # Actualizar usuario parcial
DELETE /api/v1/users/:id       # Eliminar usuario

// ✅ Response format
{
  "success": true,
  "data": { /* object or array */ },
  "message": "Operation completed successfully",
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 150
  }
}

// ✅ Error format
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input data",
    "details": [
      {
        "field": "email",
        "message": "Email format is invalid"
      }
    ]
  }
}
```

### Database

```sql
-- ✅ Naming conventions
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ✅ Índices para performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_products_category_id ON products(category_id);
```

## 🔒 Seguridad

### Authentication

```javascript
// JWT Token estructura
{
  "sub": "user-uuid",
  "email": "user@example.com",
  "role": "customer",
  "iat": 1640995200,
  "exp": 1640998800
}

// Middleware de autenticación
const authenticate = async (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '');

  if (!token) {
    return res.status(401).json({ error: 'Token required' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};
```

### Validación de Input

```javascript
// Usar Joi para validación
const createUserSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required(),
  firstName: Joi.string().min(2).max(50),
  lastName: Joi.string().min(2).max(50),
});

const validateCreateUser = (req, res, next) => {
  const { error } = createUserSchema.validate(req.body);
  if (error) {
    return res.status(400).json({
      error: "Validation failed",
      details: error.details,
    });
  }
  next();
};
```

## 📊 Logging

### Estructura de Logs

```javascript
const logger = require("./utils/logger");

// Niveles: error, warn, info, debug
logger.info("User created successfully", {
  userId: user.id,
  email: user.email,
  ip: req.ip,
  userAgent: req.get("User-Agent"),
});

logger.error("Payment processing failed", {
  orderId: order.id,
  paymentId: payment.id,
  error: error.message,
  stack: error.stack,
});
```

### Monitoreo

```javascript
// Métricas customizadas
const metrics = require("./utils/metrics");

// Incrementar contador
metrics.increment("orders.created");

// Registrar tiempo de respuesta
const timer = metrics.timer("api.response_time");
// ... lógica del endpoint ...
timer.end();

// Gauge para valores actuales
metrics.gauge("active_connections", connectionPool.active);
```

## 🚀 Deployment

### Environment Variables

```bash
# .env.production
NODE_ENV=production
PORT=3000
DATABASE_URL=postgresql://user:pass@db:5432/ecommerce
REDIS_URL=redis://redis:6379
JWT_SECRET=your-super-secret-jwt-key
STRIPE_SECRET_KEY=sk_live_...
SENDGRID_API_KEY=SG...
```

### CI/CD Pipeline

```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: "18"
      - run: npm ci
      - run: npm run test
      - run: npm run lint

  deploy:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - name: Deploy to GKE
        run: |
          gcloud container clusters get-credentials prod-cluster
          kubectl apply -f k8s/
```

---

:::tip[Recursos Útiles]

- **Slack**: `#dev-team` para dudas técnicas
- **Confluence**: Documentación detallada de APIs
- **Jira**: Tracking de tareas y bugs
- **Postman**: Colección de APIs para testing
  :::

:::warning[Importante]

- **Nunca** commitear secrets o keys en el código
- **Siempre** hacer code review antes de merge
- **Ejecutar** tests antes de crear PR
- **Seguir** naming conventions establecidos
  :::
