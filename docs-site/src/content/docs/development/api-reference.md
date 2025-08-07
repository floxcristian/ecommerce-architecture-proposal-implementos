---
title: Referencia de APIs
description: Documentación completa de las APIs del sistema de e-commerce
---

# Referencia de APIs

## 🌐 Visión General

Nuestras APIs siguen los principios REST y están organizadas por dominio de negocio. Todas las APIs requieren autenticación excepto donde se indique lo contrario.

### Base URLs

- **Desarrollo**: `http://localhost:3000/api/v1`
- **Staging**: `https://staging-api.ecommerce.com/api/v1`
- **Producción**: `https://api.ecommerce.com/api/v1`

### Autenticación

```http
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

## 👤 User API

### Registro de Usuario

```http
POST /auth/register
```

**Request Body:**

```json
{
  "email": "user@example.com",
  "password": "securePassword123",
  "firstName": "John",
  "lastName": "Doe"
}
```

**Response (201):**

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "createdAt": "2024-01-15T10:30:00Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  },
  "message": "User registered successfully"
}
```

### Login

```http
POST /auth/login
```

**Request Body:**

```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Response (200):**

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresIn": "24h"
  }
}
```

### Obtener Perfil de Usuario

```http
GET /users/profile
```

**Headers:** Requiere autenticación

**Response (200):**

```json
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "addresses": [
      {
        "id": "addr-123",
        "street": "123 Main St",
        "city": "New York",
        "zipCode": "10001",
        "isDefault": true
      }
    ],
    "createdAt": "2024-01-15T10:30:00Z"
  }
}
```

## 🛍️ Products API

### Listar Productos

```http
GET /products?page=1&limit=20&category=electronics&minPrice=10&maxPrice=1000
```

**Query Parameters:**

- `page` (optional): Número de página (default: 1)
- `limit` (optional): Elementos por página (default: 20, max: 100)
- `category` (optional): Filtrar por categoría
- `minPrice` (optional): Precio mínimo
- `maxPrice` (optional): Precio máximo
- `search` (optional): Búsqueda por texto

**Response (200):**

```json
{
  "success": true,
  "data": [
    {
      "id": "prod-001",
      "name": "Smartphone XYZ",
      "description": "Latest smartphone with advanced features",
      "price": 599.99,
      "currency": "USD",
      "category": {
        "id": "cat-electronics",
        "name": "Electronics"
      },
      "images": [
        "https://cdn.example.com/products/prod-001/main.jpg",
        "https://cdn.example.com/products/prod-001/alt1.jpg"
      ],
      "stock": 150,
      "rating": 4.5,
      "reviewsCount": 324,
      "createdAt": "2024-01-10T08:00:00Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 1250,
    "totalPages": 63
  }
}
```

### Obtener Producto por ID

```http
GET /products/{productId}
```

**Response (200):**

```json
{
  "success": true,
  "data": {
    "id": "prod-001",
    "name": "Smartphone XYZ",
    "description": "Latest smartphone with advanced features",
    "price": 599.99,
    "currency": "USD",
    "category": {
      "id": "cat-electronics",
      "name": "Electronics"
    },
    "specifications": {
      "screen": "6.5 inches",
      "storage": "128GB",
      "camera": "48MP"
    },
    "images": ["https://cdn.example.com/products/prod-001/main.jpg"],
    "stock": 150,
    "rating": 4.5,
    "reviewsCount": 324,
    "reviews": [
      {
        "id": "review-001",
        "userId": "user-123",
        "userName": "Alice Smith",
        "rating": 5,
        "comment": "Great product!",
        "createdAt": "2024-01-12T14:30:00Z"
      }
    ]
  }
}
```

### Buscar Productos

```http
GET /products/search?q=smartphone&filters[category]=electronics&sort=price_asc
```

**Query Parameters:**

- `q`: Término de búsqueda
- `filters[category]`: Filtro por categoría
- `filters[brand]`: Filtro por marca
- `sort`: Ordenamiento (price_asc, price_desc, rating, newest)

## 🛒 Cart API

### Obtener Carrito

```http
GET /cart
```

**Headers:** Requiere autenticación

**Response (200):**

```json
{
  "success": true,
  "data": {
    "id": "cart-123",
    "items": [
      {
        "id": "item-001",
        "product": {
          "id": "prod-001",
          "name": "Smartphone XYZ",
          "price": 599.99,
          "image": "https://cdn.example.com/products/prod-001/main.jpg"
        },
        "quantity": 2,
        "unitPrice": 599.99,
        "totalPrice": 1199.98
      }
    ],
    "subtotal": 1199.98,
    "tax": 119.99,
    "shipping": 9.99,
    "total": 1329.96,
    "itemsCount": 2
  }
}
```

### Agregar Producto al Carrito

```http
POST /cart/items
```

**Request Body:**

```json
{
  "productId": "prod-001",
  "quantity": 2
}
```

**Response (201):**

```json
{
  "success": true,
  "data": {
    "item": {
      "id": "item-002",
      "productId": "prod-001",
      "quantity": 2,
      "unitPrice": 599.99,
      "totalPrice": 1199.98
    },
    "cart": {
      "itemsCount": 3,
      "total": 1929.95
    }
  },
  "message": "Product added to cart"
}
```

### Actualizar Cantidad

```http
PUT /cart/items/{itemId}
```

**Request Body:**

```json
{
  "quantity": 3
}
```

### Eliminar del Carrito

```http
DELETE /cart/items/{itemId}
```

## 📦 Orders API

### Crear Orden

```http
POST /orders
```

**Request Body:**

```json
{
  "shippingAddress": {
    "street": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zipCode": "10001",
    "country": "US"
  },
  "billingAddress": {
    "street": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zipCode": "10001",
    "country": "US"
  },
  "paymentMethod": {
    "type": "credit_card",
    "stripeTokenId": "tok_visa"
  },
  "shippingMethod": "standard"
}
```

**Response (201):**

```json
{
  "success": true,
  "data": {
    "id": "order-001",
    "orderNumber": "ORD-2024-001",
    "status": "pending",
    "items": [
      {
        "productId": "prod-001",
        "productName": "Smartphone XYZ",
        "quantity": 2,
        "unitPrice": 599.99,
        "totalPrice": 1199.98
      }
    ],
    "subtotal": 1199.98,
    "tax": 119.99,
    "shipping": 9.99,
    "total": 1329.96,
    "shippingAddress": {
      "street": "123 Main St",
      "city": "New York",
      "state": "NY",
      "zipCode": "10001"
    },
    "estimatedDelivery": "2024-01-20T00:00:00Z",
    "createdAt": "2024-01-15T15:30:00Z"
  }
}
```

### Listar Órdenes del Usuario

```http
GET /orders?page=1&limit=10&status=pending
```

**Response (200):**

```json
{
  "success": true,
  "data": [
    {
      "id": "order-001",
      "orderNumber": "ORD-2024-001",
      "status": "shipped",
      "total": 1329.96,
      "itemsCount": 2,
      "createdAt": "2024-01-15T15:30:00Z",
      "estimatedDelivery": "2024-01-20T00:00:00Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 5,
    "totalPages": 1
  }
}
```

### Obtener Orden por ID

```http
GET /orders/{orderId}
```

### Cancelar Orden

```http
POST /orders/{orderId}/cancel
```

**Request Body:**

```json
{
  "reason": "Changed mind"
}
```

## 💳 Payments API

### Procesar Pago

```http
POST /payments
```

**Request Body:**

```json
{
  "orderId": "order-001",
  "amount": 1329.96,
  "currency": "USD",
  "paymentMethod": {
    "type": "credit_card",
    "stripeTokenId": "tok_visa"
  }
}
```

**Response (201):**

```json
{
  "success": true,
  "data": {
    "id": "payment-001",
    "status": "succeeded",
    "amount": 1329.96,
    "currency": "USD",
    "stripePaymentIntentId": "pi_1234567890",
    "createdAt": "2024-01-15T15:35:00Z"
  }
}
```

### Webhook de Stripe

```http
POST /payments/webhook/stripe
```

**Headers:**

```
Stripe-Signature: t=1640995200,v1=abc123...
```

## 📋 Categories API

### Listar Categorías

```http
GET /categories
```

**Response (200):**

```json
{
  "success": true,
  "data": [
    {
      "id": "cat-electronics",
      "name": "Electronics",
      "slug": "electronics",
      "description": "Electronic devices and gadgets",
      "image": "https://cdn.example.com/categories/electronics.jpg",
      "parentId": null,
      "children": [
        {
          "id": "cat-smartphones",
          "name": "Smartphones",
          "slug": "smartphones",
          "parentId": "cat-electronics"
        }
      ],
      "productsCount": 1250
    }
  ]
}
```

## 🔍 Search API

### Búsqueda Avanzada

```http
GET /search?q=smartphone&category=electronics&minPrice=100&maxPrice=1000&brand=apple&sort=price_asc&page=1
```

**Response (200):**

```json
{
  "success": true,
  "data": {
    "products": [...],
    "facets": {
      "categories": [
        {
          "id": "cat-electronics",
          "name": "Electronics",
          "count": 45
        }
      ],
      "brands": [
        {
          "name": "Apple",
          "count": 12
        },
        {
          "name": "Samsung",
          "count": 18
        }
      ],
      "priceRanges": [
        {
          "min": 0,
          "max": 100,
          "count": 8
        }
      ]
    },
    "suggestions": [
      "iphone",
      "android phone",
      "mobile phone"
    ]
  },
  "meta": {
    "query": "smartphone",
    "total": 45,
    "page": 1,
    "limit": 20
  }
}
```

## 📊 Admin API

### Dashboard Stats

```http
GET /admin/dashboard/stats
```

**Headers:** Requiere autenticación de admin

**Response (200):**

```json
{
  "success": true,
  "data": {
    "totalUsers": 15420,
    "totalOrders": 3250,
    "totalRevenue": 125000.50,
    "averageOrderValue": 38.46,
    "topProducts": [
      {
        "id": "prod-001",
        "name": "Smartphone XYZ",
        "sales": 450,
        "revenue": 269955
      }
    ],
    "recentOrders": [...],
    "salesChart": {
      "labels": ["Jan", "Feb", "Mar"],
      "data": [10000, 15000, 20000]
    }
  }
}
```

## ❌ Códigos de Error

| Código | Descripción                                |
| ------ | ------------------------------------------ |
| `400`  | Bad Request - Datos inválidos              |
| `401`  | Unauthorized - Token inválido o faltante   |
| `403`  | Forbidden - Sin permisos suficientes       |
| `404`  | Not Found - Recurso no encontrado          |
| `409`  | Conflict - Recurso ya existe               |
| `422`  | Unprocessable Entity - Validación fallida  |
| `429`  | Too Many Requests - Rate limit excedido    |
| `500`  | Internal Server Error - Error del servidor |

### Formato de Error

```json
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
    ],
    "timestamp": "2024-01-15T15:30:00Z",
    "requestId": "req-123456789"
  }
}
```

## 🔄 Rate Limiting

- **Autenticados**: 1000 requests/hora
- **No autenticados**: 100 requests/hora
- **Admin**: 5000 requests/hora

Headers de respuesta:

```http
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 999
X-RateLimit-Reset: 1640995200
```

---

:::tip[Herramientas Recomendadas]

- **Postman Collection**: [Descargar](https://api.ecommerce.com/docs/postman)
- **OpenAPI Spec**: [Ver especificación](https://api.ecommerce.com/docs/openapi)
- **Insomnia**: [Importar workspace](https://api.ecommerce.com/docs/insomnia)
  :::
