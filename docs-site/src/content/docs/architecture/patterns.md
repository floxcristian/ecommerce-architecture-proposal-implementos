---
title: "Patrones de Arquitectura"
description: "Patrones de diseño y arquitectura utilizados en el e-commerce"
---

# Patrones de Arquitectura

## Introducción

Esta sección describe los patrones de arquitectura implementados en el e-commerce para garantizar escalabilidad, mantenibilidad y robustez.

## Patrones de Microservicios

### 1. API Gateway Pattern

El API Gateway actúa como punto de entrada único para todos los requests del cliente.

```typescript
// api-gateway.service.ts
@Injectable()
export class ApiGatewayService {
  constructor(
    private userService: UserService,
    private productService: ProductService,
    private orderService: OrderService
  ) {}

  async routeRequest(path: string, method: string, data: any) {
    switch (path) {
      case "/users":
        return this.userService.handleRequest(method, data);
      case "/products":
        return this.productService.handleRequest(method, data);
      case "/orders":
        return this.orderService.handleRequest(method, data);
      default:
        throw new NotFoundException("Route not found");
    }
  }
}
```

**Beneficios:**

- Punto de entrada centralizado
- Autenticación y autorización uniforme
- Rate limiting y throttling
- Logging y monitoreo centralizado

### 2. Circuit Breaker Pattern

Previene cascadas de fallos entre microservicios.

```typescript
// circuit-breaker.decorator.ts
export function CircuitBreaker(options: CircuitBreakerOptions) {
  return function (
    target: any,
    propertyName: string,
    descriptor: PropertyDescriptor
  ) {
    const method = descriptor.value;
    let failureCount = 0;
    let lastFailureTime = 0;
    let isOpen = false;

    descriptor.value = async function (...args: any[]) {
      if (isOpen && Date.now() - lastFailureTime < options.timeout) {
        throw new Error("Circuit breaker is open");
      }

      try {
        const result = await method.apply(this, args);
        failureCount = 0;
        isOpen = false;
        return result;
      } catch (error) {
        failureCount++;
        lastFailureTime = Date.now();

        if (failureCount >= options.failureThreshold) {
          isOpen = true;
        }
        throw error;
      }
    };
  };
}

// Uso
@Injectable()
export class PaymentService {
  @CircuitBreaker({ failureThreshold: 5, timeout: 60000 })
  async processPayment(paymentData: PaymentDto) {
    // Lógica de procesamiento de pago
  }
}
```

### 3. Saga Pattern

Manejo de transacciones distribuidas.

```typescript
// order-saga.ts
@Injectable()
export class OrderSaga {
  async processOrder(orderData: CreateOrderDto) {
    const saga = new SagaTransaction();

    try {
      // Paso 1: Reservar inventario
      const inventory = await saga.execute(
        () => this.inventoryService.reserve(orderData.items),
        () => this.inventoryService.release(orderData.items)
      );

      // Paso 2: Procesar pago
      const payment = await saga.execute(
        () => this.paymentService.charge(orderData.payment),
        () => this.paymentService.refund(payment.id)
      );

      // Paso 3: Crear orden
      const order = await saga.execute(
        () => this.orderService.create(orderData),
        () => this.orderService.cancel(order.id)
      );

      return order;
    } catch (error) {
      await saga.compensate();
      throw error;
    }
  }
}
```

## Patrones de Base de Datos

### 1. Database per Service

Cada microservicio tiene su propia base de datos.

```yaml
# docker-compose.db.yml
services:
  users-db:
    image: postgres:15
    environment:
      POSTGRES_DB: users
    volumes:
      - users_data:/var/lib/postgresql/data

  products-db:
    image: postgres:15
    environment:
      POSTGRES_DB: products
    volumes:
      - products_data:/var/lib/postgresql/data

  orders-db:
    image: postgres:15
    environment:
      POSTGRES_DB: orders
    volumes:
      - orders_data:/var/lib/postgresql/data
```

### 2. CQRS (Command Query Responsibility Segregation)

Separación de operaciones de lectura y escritura.

```typescript
// product.command.ts
@CommandHandler(CreateProductCommand)
export class CreateProductHandler
  implements ICommandHandler<CreateProductCommand>
{
  constructor(private productRepository: ProductRepository) {}

  async execute(command: CreateProductCommand) {
    const product = new Product(command.data);
    await this.productRepository.save(product);

    // Publicar evento
    this.eventBus.publish(new ProductCreatedEvent(product.id));
  }
}

// product.query.ts
@QueryHandler(GetProductQuery)
export class GetProductHandler implements IQueryHandler<GetProductQuery> {
  constructor(private productReadModel: ProductReadModel) {}

  async execute(query: GetProductQuery) {
    return this.productReadModel.findById(query.id);
  }
}
```

### 3. Event Sourcing

Almacenar eventos en lugar de estado actual.

```typescript
// event-store.ts
@Injectable()
export class EventStore {
  async saveEvent(aggregateId: string, event: DomainEvent) {
    const eventData = {
      aggregateId,
      eventType: event.constructor.name,
      eventData: JSON.stringify(event),
      version: await this.getNextVersion(aggregateId),
      timestamp: new Date(),
    };

    await this.eventRepository.save(eventData);
  }

  async getEvents(aggregateId: string): Promise<DomainEvent[]> {
    const events = await this.eventRepository.findByAggregateId(aggregateId);
    return events.map((e) => this.deserializeEvent(e));
  }
}
```

## Patrones de Comunicación

### 1. Publish-Subscribe

Comunicación asíncrona entre servicios.

```typescript
// event.publisher.ts
@Injectable()
export class EventPublisher {
  constructor(private redis: Redis) {}

  async publish(event: string, data: any) {
    await this.redis.publish(event, JSON.stringify(data));
  }
}

// event.subscriber.ts
@Injectable()
export class EventSubscriber implements OnModuleInit {
  constructor(private redis: Redis) {}

  onModuleInit() {
    this.redis.subscribe("order.created", "inventory.updated");

    this.redis.on("message", (channel, message) => {
      this.handleEvent(channel, JSON.parse(message));
    });
  }

  private handleEvent(event: string, data: any) {
    switch (event) {
      case "order.created":
        this.handleOrderCreated(data);
        break;
      case "inventory.updated":
        this.handleInventoryUpdated(data);
        break;
    }
  }
}
```

### 2. Request-Response

Comunicación síncrona entre servicios.

```typescript
// inter-service.client.ts
@Injectable()
export class InterServiceClient {
  constructor(private httpService: HttpService) {}

  async getUserById(userId: string): Promise<UserDto> {
    const response = await this.httpService
      .get(`http://user-service/users/${userId}`)
      .toPromise();

    return response.data;
  }

  async getProductPrice(productId: string): Promise<number> {
    const response = await this.httpService
      .get(`http://product-service/products/${productId}/price`)
      .toPromise();

    return response.data.price;
  }
}
```

## Patrones de Seguridad

### 1. OAuth 2.0 + JWT

```typescript
// auth.guard.ts
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private jwtService: JwtService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const token = this.extractTokenFromHeader(request);

    if (!token) {
      throw new UnauthorizedException();
    }

    try {
      const payload = this.jwtService.verify(token);
      request.user = payload;
      return true;
    } catch {
      throw new UnauthorizedException();
    }
  }
}
```

### 2. Role-Based Access Control (RBAC)

```typescript
// roles.guard.ts
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest();
    return requiredRoles.some((role) => user.roles?.includes(role));
  }
}

// Uso
@Controller("admin")
@UseGuards(AuthGuard, RolesGuard)
export class AdminController {
  @Get("users")
  @Roles(Role.Admin)
  getUsers() {
    return this.userService.findAll();
  }
}
```

## Patrones de Cache

### 1. Cache-Aside

```typescript
// cache.service.ts
@Injectable()
export class CacheService {
  constructor(private redis: Redis) {}

  async get<T>(key: string): Promise<T | null> {
    const cached = await this.redis.get(key);
    return cached ? JSON.parse(cached) : null;
  }

  async set(key: string, value: any, ttl: number = 3600) {
    await this.redis.setex(key, ttl, JSON.stringify(value));
  }

  async delete(key: string) {
    await this.redis.del(key);
  }
}

// product.service.ts
@Injectable()
export class ProductService {
  constructor(
    private productRepository: ProductRepository,
    private cacheService: CacheService
  ) {}

  async findById(id: string): Promise<Product> {
    const cacheKey = `product:${id}`;

    // Intentar obtener del cache
    let product = await this.cacheService.get<Product>(cacheKey);

    if (!product) {
      // Si no está en cache, obtener de la DB
      product = await this.productRepository.findById(id);

      // Guardar en cache
      if (product) {
        await this.cacheService.set(cacheKey, product, 3600);
      }
    }

    return product;
  }
}
```

### 2. Write-Through Cache

```typescript
@Injectable()
export class ProductService {
  async update(id: string, updateData: UpdateProductDto): Promise<Product> {
    // Actualizar en la base de datos
    const product = await this.productRepository.update(id, updateData);

    // Actualizar en cache
    const cacheKey = `product:${id}`;
    await this.cacheService.set(cacheKey, product, 3600);

    return product;
  }
}
```

## Patrones de Resilencia

### 1. Retry Pattern

```typescript
// retry.decorator.ts
export function Retry(attempts: number = 3, delay: number = 1000) {
  return function (
    target: any,
    propertyName: string,
    descriptor: PropertyDescriptor
  ) {
    const method = descriptor.value;

    descriptor.value = async function (...args: any[]) {
      let lastError;

      for (let i = 0; i < attempts; i++) {
        try {
          return await method.apply(this, args);
        } catch (error) {
          lastError = error;
          if (i < attempts - 1) {
            await new Promise((resolve) =>
              setTimeout(resolve, delay * Math.pow(2, i))
            );
          }
        }
      }

      throw lastError;
    };
  };
}
```

### 2. Bulkhead Pattern

```typescript
// resource-isolation.ts
@Injectable()
export class ResourceIsolationService {
  private readonly criticalPool: ConnectionPool;
  private readonly regularPool: ConnectionPool;

  async executeCriticalOperation(operation: Function) {
    return this.criticalPool.execute(operation);
  }

  async executeRegularOperation(operation: Function) {
    return this.regularPool.execute(operation);
  }
}
```

## Mejores Prácticas

### 1. Domain-Driven Design (DDD)

- Identificar bounded contexts
- Definir agregados claramente
- Usar Value Objects
- Implementar Repository pattern

### 2. Principios SOLID

- Single Responsibility
- Open/Closed
- Liskov Substitution
- Interface Segregation
- Dependency Inversion

### 3. Testing Strategy

```typescript
// unit test
describe("ProductService", () => {
  it("should create product", async () => {
    const mockRepository = createMock<ProductRepository>();
    const service = new ProductService(mockRepository);

    const result = await service.create(productData);

    expect(result).toBeDefined();
    expect(mockRepository.save).toHaveBeenCalled();
  });
});

// integration test
describe("ProductController (e2e)", () => {
  it("/products (POST)", () => {
    return request(app.getHttpServer())
      .post("/products")
      .send(productData)
      .expect(201);
  });
});
```
