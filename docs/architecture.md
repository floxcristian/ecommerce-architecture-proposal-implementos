# Arquitectura de Integración Empresarial con NestJS y Nx Monorepo

## Tabla de Contenidos

1. Visión General y Tecnologías
2. Configuración del Workspace Nx
3. Estructura del Monorepo
4. Configuración Base
5. DTOs e Interfaces Compartidas
6. Entidades y Modelos de Base de Datos
7. Repositorios y Acceso a Datos
8. Servicios de Negocio
9. Controladores y API
10. Sistema de Adaptadores
11. Sistema de Webhooks
12. Sistema de Colas y Workers
13. Interceptors y Guards
14. Decoradores Personalizados
15. Testing y Calidad
16. Documentación API
17. CI/CD y Deployment

## 1. Visión General y Tecnologías

Implementación completa de una plataforma de integración empresarial usando **NestJS con TypeScript** organizada en un **monorepo Nx** para equipos de desarrollo escalables.

### Stack Tecnológico Principal:

- **🏗️ Nx Monorepo:** Organización escalable para equipos grandes
- **🚀 NestJS:** Framework backend robusto con TypeScript
- **🗄️ Mongoose + MongoDB:** Base de datos NoSQL con ODM tipado
- **🔄 BullMQ + Redis:** Sistema de colas para procesamiento asíncrono
- **📡 Swagger/OpenAPI:** Documentación automática de APIs
- **🧪 Jest:** Testing completo (unit, integration, e2e)
- **🐳 Docker + Kubernetes:** Containerización y orquestación
- **⚡ GitHub Actions:** CI/CD automatizado

### Características del Monorepo:

- **Tipado Completo:** Sin uso de `any`, interfaces estrictas en todo el workspace
- **Librerías Compartidas:** DTOs, tipos, utilidades reutilizables entre aplicaciones
- **Dependency Graph:** Gestión inteligente de dependencias entre proyectos
- **Testing Paralelo:** Ejecución optimizada solo para código afectado
- **Builds Incrementales:** Solo rebuilds de proyectos modificados
- **Code Sharing:** Máxima reutilización entre microservicios

## 2. Configuración del Workspace Nx

### 2.1. Setup Inicial del Monorepo

#### Paso 1: Crear el workspace

```powershell
# Instalar Nx CLI globalmente
npm install -g @nx/cli

# Crear workspace
npx create-nx-workspace@latest ecommerce-integration-platform --preset=empty --packageManager=npm

cd ecommerce-integration-platform
```

#### Paso 2: Instalar plugins necesarios

```powershell
# Plugin para NestJS
npm install --save-dev @nx/nest

# Plugin para Node.js
npm install --save-dev @nx/node

# Plugin para Jest
npm install --save-dev @nx/jest

# Plugin para ESLint
npm install --save-dev @nx/eslint

# Plugin para Docker
npm install --save-dev @nx/docker

# Plugin para Angular (si necesitas dashboard)
npm install --save-dev @nx/angular
```

#### Paso 3: Configurar TypeScript base

```json
// tsconfig.base.json
{
  "compileOnSave": false,
  "compilerOptions": {
    "rootDir": ".",
    "sourceMap": true,
    "declaration": false,
    "moduleResolution": "node",
    "emitDecoratorMetadata": true,
    "experimentalDecorators": true,
    "importHelpers": true,
    "target": "es2015",
    "module": "esnext",
    "lib": ["es2020", "dom"],
    "skipLibCheck": true,
    "skipDefaultLibCheck": true,
    "baseUrl": ".",
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "paths": {
      "@ecommerce/shared/types": ["libs/shared/types/src/index.ts"],
      "@ecommerce/shared/dto": ["libs/shared/dto/src/index.ts"],
      "@ecommerce/shared/constants": ["libs/shared/constants/src/index.ts"],
      "@ecommerce/shared/utils": ["libs/shared/utils/src/index.ts"],
      "@ecommerce/adapters/base": ["libs/adapters/base/src/index.ts"],
      "@ecommerce/adapters/vtex": ["libs/adapters/vtex/src/index.ts"],
      "@ecommerce/adapters/shopify": ["libs/adapters/shopify/src/index.ts"],
      "@ecommerce/database": ["libs/database/src/index.ts"],
      "@ecommerce/queues": ["libs/queues/src/index.ts"],
      "@ecommerce/auth": ["libs/auth/src/index.ts"],
      "@ecommerce/monitoring": ["libs/monitoring/src/index.ts"],
      "@ecommerce/testing": ["libs/testing/src/index.ts"]
    }
  },
  "exclude": ["node_modules", "tmp"]
}
```

### 2.2. Configuración Nx

```json
// nx.json
{
  "extends": "nx/presets/npm.json",
  "$schema": "./node_modules/nx/schemas/nx-schema.json",
  "targetDefaults": {
    "build": {
      "dependsOn": ["^build"],
      "inputs": ["production", "^production"]
    },
    "test": {
      "inputs": ["default", "^production", "{workspaceRoot}/jest.preset.js"]
    },
    "e2e": {
      "inputs": ["default", "^production"]
    },
    "docker-build": {
      "dependsOn": ["build"]
    }
  },
  "namedInputs": {
    "default": ["{projectRoot}/**/*", "sharedGlobals"],
    "production": [
      "default",
      "!{projectRoot}/**/?(*.)+(spec|test).[jt]s?(x)?(.snap)",
      "!{projectRoot}/tsconfig.spec.json",
      "!{projectRoot}/jest.config.[jt]s",
      "!{projectRoot}/.eslintrc.json"
    ],
    "sharedGlobals": []
  },
  "generators": {
    "@nx/nest": {
      "application": {
        "linter": "eslint",
        "unitTestRunner": "jest"
      },
      "library": {
        "linter": "eslint",
        "unitTestRunner": "jest"
      }
    }
  },
  "defaultProject": "api"
}
```

### 2.3. Scripts de Automatización

```typescript
// tools/scripts/setup-workspace.ts
import { execSync } from "child_process";

const commands = [
  // Dependencias de NestJS
  "npm install @nestjs/core @nestjs/common @nestjs/platform-express",
  "npm install @nestjs/mongoose @nestjs/config @nestjs/jwt",
  "npm install @nestjs/swagger @nestjs/schedule @nestjs/event-emitter",

  // Base de datos
  "npm install mongoose redis ioredis",
  "npm install @nestjs-modules/ioredis",

  // Colas
  "npm install bullmq",

  // Validación
  "npm install class-validator class-transformer",

  // Testing
  "npm install --save-dev @nestjs/testing supertest",
  "npm install --save-dev @types/jest @types/supertest",

  // Desarrollo
  "npm install --save-dev @types/node @typescript-eslint/eslint-plugin",
  "npm install --save-dev @typescript-eslint/parser eslint-config-prettier",
];

console.log("🚀 Configurando workspace...");

commands.forEach((command, index) => {
  console.log(`📦 [${index + 1}/${commands.length}] ${command}`);
  try {
    execSync(command, { stdio: "inherit" });
  } catch (error) {
    console.error(`❌ Error ejecutando: ${command}`);
    process.exit(1);
  }
});

console.log("✅ Workspace configurado correctamente");
```

```json
// package.json - Scripts principales
{
  "name": "ecommerce-integration-platform",
  "version": "1.0.0",
  "scripts": {
    "setup": "ts-node tools/scripts/setup-workspace.ts",
    "dev:api": "nx serve api",
    "dev:webhook": "nx serve webhook-processor",
    "dev:worker": "nx serve sync-worker",
    "dev:all": "nx run-many --target=serve --projects=api,webhook-processor,sync-worker --parallel",
    "build:all": "nx run-many --target=build --all --parallel",
    "test:all": "nx run-many --target=test --all --parallel",
    "test:affected": "nx affected:test",
    "lint:all": "nx run-many --target=lint --all --parallel",
    "affected:build": "nx affected:build",
    "docker:build:all": "nx run-many --target=docker-build --projects=api,webhook-processor,sync-worker --parallel",
    "graph": "nx graph",
    "clean": "nx reset"
  }
}
```

## 3. Estructura del Monorepo

### 3.1. Arquitectura del Workspace

```
ecommerce-integration-platform/
├── apps/                        # Aplicaciones desplegables
│   ├── api/                     # API principal NestJS
│   │   ├── src/
│   │   │   ├── app/
│   │   │   │   ├── modules/
│   │   │   │   │   ├── products/
│   │   │   │   │   ├── orders/
│   │   │   │   │   ├── sync/
│   │   │   │   │   └── webhooks/
│   │   │   │   ├── app.module.ts
│   │   │   │   └── app.controller.ts
│   │   │   └── main.ts
│   │   ├── project.json
│   │   ├── Dockerfile
│   │   └── tsconfig.json
│   ├── admin-dashboard/         # Dashboard Angular/React
│   │   ├── src/
│   │   ├── project.json
│   │   └── tsconfig.json
│   ├── webhook-processor/       # Microservicio para webhooks
│   │   ├── src/
│   │   ├── project.json
│   │   ├── Dockerfile
│   │   └── tsconfig.json
│   └── sync-worker/            # Worker para sincronización
│       ├── src/
│       ├── project.json
│       ├── Dockerfile
│       └── tsconfig.json
├── libs/                        # Librerías compartidas
│   ├── shared/                  # Código compartido base
│   │   ├── types/               # Tipos TypeScript globales
│   │   │   ├── src/lib/
│   │   │   ├── project.json
│   │   │   └── README.md
│   │   ├── dto/                 # DTOs compartidos
│   │   ├── constants/           # Constantes globales
│   │   ├── config/              # Configuraciones compartidas
│   │   │   ├── src/lib/
│   │   │   │   ├── app.config.ts
│   │   │   │   ├── database.config.ts
│   │   │   │   └── providers.config.ts
│   │   │   ├── project.json
│   │   │   └── README.md
│   │   └── utils/               # Utilidades compartidas
│   ├── adapters/                # Sistema de adaptadores
│   │   ├── base/                # Interfaces y clases base
│   │   ├── vtex/                # Adaptador VTEX
│   │   ├── shopify/             # Adaptador Shopify
│   │   └── mercadolibre/        # Adaptador MercadoLibre
│   ├── database/                # Capa de datos
│   │   ├── schemas/             # Esquemas Mongoose
│   │   ├── seeds/               # Seeds de datos
│   │   └── repositories/        # Repositorios base
│   ├── queues/                  # Sistema de colas
│   │   ├── types/               # Tipos de trabajos
│   │   ├── processors/          # Procesadores de trabajos
│   │   └── services/            # Servicios de colas
│   ├── auth/                    # Autenticación y autorización
│   │   ├── guards/              # Guards de autenticación
│   │   ├── strategies/          # Estrategias JWT, OAuth
│   │   └── decorators/          # Decoradores de auth
│   ├── monitoring/              # Observabilidad
│   │   ├── metrics/             # Métricas de aplicación
│   │   ├── logging/             # Logging centralizado
│   │   └── health/              # Health checks
│   └── testing/                 # Utilidades de testing
│       ├── fixtures/            # Fixtures de datos
│       ├── mocks/               # Mocks compartidos
│       └── utilities/           # Helpers de testing
├── tools/                       # Herramientas de desarrollo
│   ├── scripts/                 # Scripts de automatización
│   │   ├── setup-workspace.ts
│   │   ├── generate-docs.ts
│   │   └── seed-database.ts
│   ├── generators/              # Generadores Nx personalizados
│   │   └── adapter/             # Generator para nuevos adaptadores
│   └── executors/               # Executors personalizados
├── docker/                      # Configuraciones Docker
│   ├── api/
│   ├── webhook-processor/
│   └── sync-worker/
├── k8s/                         # Manifiestos Kubernetes
│   ├── api-deployment.yaml
│   ├── worker-deployment.yaml
│   └── services.yaml
├── .github/workflows/           # CI/CD GitHub Actions
│   ├── ci.yml
│   ├── deploy.yml
│   └── release.yml
├── nx.json                      # Configuración Nx
├── package.json                 # Dependencias del workspace
├── tsconfig.base.json           # TypeScript base
├── jest.config.ts               # Jest configuración global
└── README.md                    # Documentación principal
```

### 3.2. Comandos para Generar Estructura

#### Generar aplicaciones principales

```powershell
# API principal
nx g @nx/nest:application api --directory=apps/api

# Microservicio de webhooks
nx g @nx/nest:application webhook-processor --directory=apps/webhook-processor

# Worker de sincronización
nx g @nx/nest:application sync-worker --directory=apps/sync-worker

# Dashboard (opcional)
nx g @nx/angular:application admin-dashboard --directory=apps/admin-dashboard
```

#### Generar librerías compartidas

```powershell
# Librerías base compartidas (usar @nx/node para tipos y utilidades puras)
nx g @nx/node:library shared-types --directory=libs/shared/types --buildable
nx g @nx/node:library shared-constants --directory=libs/shared/constants --buildable
nx g @nx/node:library shared-utils --directory=libs/shared/utils --buildable

# Librerías NestJS (usar @nx/nest para código que usa decoradores/DI de NestJS)
nx g @nx/nest:lib shared-dto --directory=libs/shared/dto --buildable
nx g @nx/nest:lib shared-config --directory=libs/shared/config --buildable

# Sistema de adaptadores (usar @nx/nest porque usarán servicios NestJS)
nx g @nx/nest:lib adapters-base --directory=libs/adapters/base --buildable
nx g @nx/nest:lib adapters-vtex --directory=libs/adapters/vtex --buildable
nx g @nx/nest:lib adapters-shopify --directory=libs/adapters/shopify --buildable

# Capa de datos (usar @nx/nest para esquemas Mongoose y repositorios)
nx g @nx/nest:lib database --directory=libs/database --buildable

# Otros sistemas NestJS
nx g @nx/nest:lib queues --directory=libs/queues --buildable
nx g @nx/nest:lib auth --directory=libs/auth --buildable
nx g @nx/nest:lib monitoring --directory=libs/monitoring --buildable
nx g @nx/nest:lib testing --directory=libs/testing --buildable
```

#### Generar módulos dentro de las aplicaciones

```powershell
# Módulos en la API principal
nx g @nx/nest:module products --project=api --directory=src/app/modules
nx g @nx/nest:module orders --project=api --directory=src/app/modules
nx g @nx/nest:module sync --project=api --directory=src/app/modules

# Servicios y controladores
nx g @nx/nest:service products --project=api --directory=src/app/modules/products
nx g @nx/nest:controller products --project=api --directory=src/app/modules/products
```

### 3.3. Dependency Graph y Reglas

#### Configuración de reglas de dependencias

```typescript
// tools/eslint-rules/dependency-rules.js
module.exports = {
  rules: {
    "nx/enforce-module-boundaries": [
      "error",
      {
        enforceBuildableLibDependency: true,
        allow: [],
        depConstraints: [
          {
            sourceTag: "scope:api",
            onlyDependOnLibsWithTags: [
              "scope:shared",
              "scope:adapters",
              "scope:database",
              "scope:auth",
              "scope:queues",
              "scope:monitoring",
            ],
          },
          {
            sourceTag: "scope:adapters",
            onlyDependOnLibsWithTags: ["scope:shared"],
          },
          {
            sourceTag: "scope:shared",
            onlyDependOnLibsWithTags: ["scope:shared"],
          },
          {
            sourceTag: "scope:database",
            onlyDependOnLibsWithTags: ["scope:shared"],
          },
        ],
      },
    ],
  },
};
```

### 3.4. Project Configuration Example

```json
// apps/api/project.json
{
  "name": "api",
  "$schema": "../../node_modules/nx/schemas/project-schema.json",
  "sourceRoot": "apps/api/src",
  "projectType": "application",
  "targets": {
    "build": {
      "executor": "@nx/webpack:webpack",
      "outputs": ["{options.outputPath}"],
      "options": {
        "target": "node",
        "compiler": "tsc",
        "outputPath": "dist/apps/api",
        "main": "apps/api/src/main.ts",
        "tsConfig": "apps/api/tsconfig.app.json"
      }
    },
    "serve": {
      "executor": "@nx/js:node",
      "options": {
        "buildTarget": "api:build"
      }
    },
    "test": {
      "executor": "@nx/jest:jest",
      "outputs": ["{workspaceRoot}/coverage/{projectRoot}"]
    },
    "docker-build": {
      "executor": "@nx/docker:build",
      "options": {
        "context": ".",
        "dockerfile": "apps/api/Dockerfile"
      }
    }
  },
  "tags": ["scope:api", "type:application"]
}
```

## 4. Configuración Base

En el monorepo Nx, las configuraciones se organizan en librerías compartidas para poder ser reutilizadas entre todas las aplicaciones (API, webhook-processor, sync-worker, etc.).

### 4.1. Crear Librería de Configuración

Primero generamos una librería compartida NestJS para las configuraciones:

```powershell
# Generar librería de configuración compartida con NestJS
nx g @nx/nest:library libs/shared/config --name=shared-config --buildable
```

### 4.2. Configuración Principal de Aplicación

```typescript
// libs/shared/config/src/lib/app.config.ts
import { registerAs } from "@nestjs/config";
import { IsString, IsNumber, IsOptional } from "class-validator";
import { Transform } from "class-transformer";

export class AppConfig {
  @IsString()
  readonly nodeEnv: string;

  @IsNumber()
  @Transform(({ value }) => parseInt(value, 10))
  readonly port: number;

  @IsString()
  readonly apiPrefix: string;

  @IsString()
  readonly jwtSecret: string;

  @IsNumber()
  @Transform(({ value }) => parseInt(value, 10))
  readonly jwtExpiresIn: number;

  constructor() {
    this.nodeEnv = process.env.NODE_ENV || "development";
    this.port = parseInt(process.env.PORT || "3000", 10);
    this.apiPrefix = process.env.API_PREFIX || "api/v1";
    this.jwtSecret = process.env.JWT_SECRET || "default-secret";
    this.jwtExpiresIn = parseInt(process.env.JWT_EXPIRES_IN || "3600", 10);
  }
}

export const appConfig = registerAs("app", () => new AppConfig());
```

### 4.3. Configuración de Base de Datos

```typescript
// libs/shared/config/src/lib/database.config.ts
import { registerAs } from "@nestjs/config";
import { MongooseModuleOptions } from "@nestjs/mongoose";
import { IsString, IsNumber, IsBoolean, IsOptional } from "class-validator";
import { Transform } from "class-transformer";

export class DatabaseConfig {
  @IsString()
  readonly host: string;

  @IsNumber()
  @Transform(({ value }) => parseInt(value, 10))
  readonly port: number;

  @IsString()
  readonly username: string;

  @IsString()
  readonly password: string;

  @IsString()
  readonly database: string;

  @IsOptional()
  @IsString()
  readonly authSource?: string;

  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === "true")
  readonly ssl?: boolean;

  @IsOptional()
  @IsString()
  readonly replicaSet?: string;

  @IsOptional()
  @IsNumber()
  @Transform(({ value }) => parseInt(value, 10))
  readonly maxPoolSize?: number;

  @IsOptional()
  @IsNumber()
  @Transform(({ value }) => parseInt(value, 10))
  readonly minPoolSize?: number;

  constructor() {
    this.host = process.env.DB_HOST || "localhost";
    this.port = parseInt(process.env.DB_PORT || "27017", 10);
    this.username = process.env.DB_USERNAME || "";
    this.password = process.env.DB_PASSWORD || "";
    this.database = process.env.DB_DATABASE || "integration_db";
    this.authSource = process.env.DB_AUTH_SOURCE || "admin";
    this.ssl = process.env.DB_SSL === "true";
    this.replicaSet = process.env.DB_REPLICA_SET;
    this.maxPoolSize = parseInt(process.env.DB_MAX_POOL_SIZE || "10", 10);
    this.minPoolSize = parseInt(process.env.DB_MIN_POOL_SIZE || "5", 10);
  }

  toMongooseOptions(): MongooseModuleOptions {
    const authString =
      this.username && this.password
        ? `${this.username}:${this.password}@`
        : "";

    const uri = `mongodb://${authString}${this.host}:${this.port}/${this.database}`;

    return {
      uri,
      authSource: this.authSource,
      ssl: this.ssl,
      replicaSet: this.replicaSet,
      maxPoolSize: this.maxPoolSize,
      minPoolSize: this.minPoolSize,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      family: 4, // Use IPv4, skip trying IPv6
    };
  }

  // Para MongoDB Atlas
  toAtlasOptions(): MongooseModuleOptions {
    const uri = `mongodb+srv://${this.username}:${this.password}@${this.host}/${this.database}?retryWrites=true&w=majority`;

    return {
      uri,
      maxPoolSize: this.maxPoolSize,
      minPoolSize: this.minPoolSize,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    };
  }
}

export const databaseConfig = registerAs(
  "database",
  () => new DatabaseConfig()
);
```

### 4.4. Configuración de Proveedores

```typescript
// libs/shared/config/src/lib/providers.config.ts
import { registerAs } from "@nestjs/config";

export interface ProviderConfig {
  readonly name: string;
  readonly apiKey: string;
  readonly apiSecret: string;
  readonly baseUrl: string;
  readonly webhookSecret: string;
  readonly timeout: number;
  readonly retryAttempts: number;
}

export interface ProvidersConfig {
  readonly vtex: ProviderConfig;
  readonly shopify: ProviderConfig;
}

export const providersConfig = registerAs(
  "providers",
  (): ProvidersConfig => ({
    vtex: {
      name: "VTEX",
      apiKey: process.env.VTEX_API_KEY || "",
      apiSecret: process.env.VTEX_API_SECRET || "",
      baseUrl: process.env.VTEX_BASE_URL || "",
      webhookSecret: process.env.VTEX_WEBHOOK_SECRET || "",
      timeout: parseInt(process.env.VTEX_TIMEOUT || "30000", 10),
      retryAttempts: parseInt(process.env.VTEX_RETRY_ATTEMPTS || "3", 10),
    },
    shopify: {
      name: "Shopify",
      apiKey: process.env.SHOPIFY_API_KEY || "",
      apiSecret: process.env.SHOPIFY_API_SECRET || "",
      baseUrl: process.env.SHOPIFY_BASE_URL || "",
      webhookSecret: process.env.SHOPIFY_WEBHOOK_SECRET || "",
      timeout: parseInt(process.env.SHOPIFY_TIMEOUT || "30000", 10),
      retryAttempts: parseInt(process.env.SHOPIFY_RETRY_ATTEMPTS || "3", 10),
    },
  })
);
```

### 4.5. Index de Configuraciones Compartidas

```typescript
// libs/shared/config/src/index.ts
export * from "./lib/app.config";
export * from "./lib/database.config";
export * from "./lib/providers.config";
```

### 4.6. Uso en las Aplicaciones

Ahora cada aplicación puede importar y usar estas configuraciones:

```typescript
// apps/api/src/app/app.module.ts
import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { MongooseModule } from "@nestjs/mongoose";
import {
  appConfig,
  databaseConfig,
  providersConfig,
} from "@ecommerce/shared/config";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig, databaseConfig, providersConfig],
    }),
    MongooseModule.forRootAsync({
      inject: [databaseConfig.KEY],
      useFactory: (config: ReturnType<typeof databaseConfig>) =>
        config.toMongooseOptions(),
    }),
    // ... otros módulos
  ],
})
export class AppModule {}
```

```typescript
// apps/webhook-processor/src/app/app.module.ts
import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { appConfig, providersConfig } from "@ecommerce/shared/config";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig, providersConfig], // Solo las configs que necesita
    }),
    // ... otros módulos específicos del webhook processor
  ],
})
export class AppModule {}
```

## 5. DTOs e Interfaces Compartidas

### 5.1. DTOs Base

```typescript
// src/common/dto/base.dto.ts
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsOptional, IsNumber, Min, Max } from "class-validator";

export class PaginationDto {
  @ApiProperty({ description: "Número de página", minimum: 1, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  readonly page?: number = 1;

  @ApiProperty({
    description: "Elementos por página",
    minimum: 1,
    maximum: 100,
    default: 10,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(100)
  readonly limit?: number = 10;
}

export class BaseResponseDto<T> {
  @ApiProperty({ description: "Indica si la operación fue exitosa" })
  readonly success: boolean;

  @ApiProperty({ description: "Datos de respuesta" })
  readonly data: T;

  @ApiProperty({ description: "Mensaje adicional", required: false })
  readonly message?: string;

  @ApiProperty({ description: "Timestamp de la respuesta" })
  readonly timestamp: string;

  constructor(data: T, message?: string) {
    this.success = true;
    this.data = data;
    this.message = message;
    this.timestamp = new Date().toISOString();
  }
}

export class PaginatedResponseDto<T> extends BaseResponseDto<T[]> {
  @ApiProperty({ description: "Información de paginación" })
  readonly pagination: {
    readonly page: number;
    readonly limit: number;
    readonly total: number;
    readonly totalPages: number;
    readonly hasNext: boolean;
    readonly hasPrev: boolean;
  };

  constructor(
    data: T[],
    page: number,
    limit: number,
    total: number,
    message?: string
  ) {
    super(data, message);
    const totalPages = Math.ceil(total / limit);
    this.pagination = {
      page,
      limit,
      total,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    };
  }
}
```

### 5.2. DTOs de Productos

```typescript
// src/modules/products/dto/create-product.dto.ts
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsString,
  IsNumber,
  IsOptional,
  IsBoolean,
  IsArray,
  ValidateNested,
  IsUUID,
  Length,
  Min,
  IsEnum,
} from "class-validator";

export enum ProductStatus {
  ACTIVE = "active",
  INACTIVE = "inactive",
  DRAFT = "draft",
}

export class CreateProductVariantDto {
  @ApiProperty({ description: "SKU de la variante", maxLength: 100 })
  @IsString()
  @Length(1, 100)
  readonly sku: string;

  @ApiProperty({ description: "Nombre de la variante", maxLength: 300 })
  @IsString()
  @Length(1, 300)
  readonly name: string;

  @ApiProperty({ description: "Precio de la variante", minimum: 0 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  readonly price: number;

  @ApiProperty({ description: "Precio de venta", minimum: 0, required: false })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  readonly salePrice?: number;

  @ApiProperty({ description: "Cantidad en stock", minimum: 0 })
  @IsNumber()
  @Min(0)
  readonly stockQuantity: number;

  @ApiProperty({ description: "Atributos de la variante", required: false })
  @IsOptional()
  readonly attributes?: Record<string, any>;
}

export class CreateProductDto {
  @ApiProperty({
    description: "SKU del producto",
    maxLength: 100,
    uniqueItems: true,
  })
  @IsString()
  @Length(1, 100)
  readonly sku: string;

  @ApiProperty({ description: "Nombre del producto", maxLength: 500 })
  @IsString()
  @Length(1, 500)
  readonly name: string;

  @ApiProperty({ description: "Descripción del producto", required: false })
  @IsOptional()
  @IsString()
  readonly description?: string;

  @ApiProperty({
    description: "Marca del producto",
    maxLength: 200,
    required: false,
  })
  @IsOptional()
  @IsString()
  @Length(1, 200)
  readonly brand?: string;

  @ApiProperty({ description: "ID de categoría", required: false })
  @IsOptional()
  @IsUUID()
  readonly categoryId?: string;

  @ApiProperty({ description: "Precio base", minimum: 0 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  readonly basePrice: number;

  @ApiProperty({ description: "Precio de venta", minimum: 0, required: false })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  readonly salePrice?: number;

  @ApiProperty({ description: "Cantidad en stock", minimum: 0 })
  @IsNumber()
  @Min(0)
  readonly stockQuantity: number;

  @ApiProperty({ description: "Moneda", default: "USD", maxLength: 3 })
  @IsOptional()
  @IsString()
  @Length(3, 3)
  readonly currency?: string = "USD";

  @ApiProperty({ description: "Estado del producto", enum: ProductStatus })
  @IsEnum(ProductStatus)
  readonly status: ProductStatus;

  @ApiProperty({ description: "Producto publicado", default: false })
  @IsOptional()
  @IsBoolean()
  readonly isPublished?: boolean = false;

  @ApiProperty({ description: "Rastrear inventario", default: true })
  @IsOptional()
  @IsBoolean()
  readonly trackInventory?: boolean = true;

  @ApiProperty({ description: "Tags del producto", required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  readonly tags?: string[];

  @ApiProperty({
    description: "Variantes del producto",
    type: [CreateProductVariantDto],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateProductVariantDto)
  readonly variants?: CreateProductVariantDto[];

  @ApiProperty({
    description: "Datos específicos del proveedor",
    required: false,
  })
  @IsOptional()
  readonly providerData?: Record<string, any>;
}
```

```typescript
// src/modules/products/dto/update-product.dto.ts
import { PartialType, OmitType } from "@nestjs/swagger";
import { CreateProductDto } from "./create-product.dto";

export class UpdateProductDto extends PartialType(
  OmitType(CreateProductDto, ["sku"] as const)
) {}

// src/modules/products/dto/sync-products.dto.ts
export class SyncProductsDto {
  @ApiProperty({ description: "ID del proveedor" })
  @IsString()
  readonly providerId: string;

  @ApiProperty({
    description: "Marca de agua para sincronización",
    minimum: 0,
    required: false,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  readonly watermark?: number = 0;

  @ApiProperty({
    description: "Límite de registros",
    minimum: 1,
    maximum: 1000,
    default: 100,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(1000)
  readonly limit?: number = 100;
}
```

### 5.3. Interfaces de Tipos

```typescript
// src/common/types/provider.types.ts
export interface ProviderMetadata {
  readonly providerId: string;
  readonly providerName: string;
  readonly version: string;
  readonly supportedEntities: string[];
  readonly capabilities: ProviderCapabilities;
}

export interface ProviderCapabilities {
  readonly supportsWebhooks: boolean;
  readonly supportsBulkOperations: boolean;
  readonly supportsRealTimeSync: boolean;
  readonly maxBatchSize: number;
  readonly rateLimits: RateLimits;
}

export interface RateLimits {
  readonly requestsPerMinute: number;
  readonly requestsPerHour: number;
  readonly requestsPerDay: number;
}
```

```typescript
// src/common/types/sync.types.ts
export interface SyncResult<T> {
  readonly data: T[];
  readonly nextWatermark: number;
  readonly hasMore: boolean;
  readonly processedCount: number;
  readonly errors: SyncError[];
}

export interface SyncError {
  readonly entityId: string;
  readonly errorCode: string;
  readonly errorMessage: string;
  readonly timestamp: Date;
}

export enum SyncStatus {
  PENDING = "pending",
  RUNNING = "running",
  COMPLETED = "completed",
  FAILED = "failed",
  PAUSED = "paused",
}

export interface WatermarkInfo {
  readonly entityType: string;
  readonly providerId: string;
  readonly currentWatermark: number;
  readonly lastSyncTimestamp: Date;
  readonly status: SyncStatus;
}
```

## 6. Entidades y Modelos de Base de Datos

### 6.1. Esquema de Producto

```typescript
// libs/database/src/lib/schemas/product.schema.ts
import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document, Types } from "mongoose";

export type ProductDocument = Product & Document;

@Schema({
  collection: "products",
  timestamps: true,
  versionKey: false,
})
export class Product {
  @Prop({ required: true, unique: true, maxlength: 100, index: true })
  sku: string;

  @Prop({ required: true, maxlength: 500 })
  name: string;

  @Prop({ type: String, default: null })
  description?: string;

  @Prop({ type: String, maxlength: 200, default: null })
  brand?: string;

  @Prop({ type: String, default: null })
  categoryId?: string;

  @Prop({ required: true, type: Number, min: 0 })
  basePrice: number;

  @Prop({ type: Number, min: 0, default: null })
  salePrice?: number;

  @Prop({ default: "USD", maxlength: 3 })
  currency: string;

  @Prop({ default: 0, min: 0 })
  stockQuantity: number;

  @Prop({ default: true })
  trackInventory: boolean;

  @Prop({
    enum: ["active", "inactive", "draft"],
    default: "draft",
    index: true,
  })
  status: "active" | "inactive" | "draft";

  @Prop({ default: false })
  isPublished: boolean;

  @Prop({ type: String, maxlength: 200, default: null })
  metaTitle?: string;

  @Prop({ type: String, default: null })
  metaDescription?: string;

  @Prop({ type: [String], default: [] })
  tags: string[];

  @Prop({ required: true, index: true })
  entityWatermark: number;

  @Prop({ type: String, maxlength: 100, default: null })
  lastModifiedBy?: string;

  @Prop({ type: Object, default: {} })
  providerData: Record<string, any>;

  @Prop({ type: Date, default: null })
  publishedAt?: Date;

  // Campos automáticos de timestamps
  createdAt?: Date;
  updatedAt?: Date;
}

export const ProductSchema = SchemaFactory.createForClass(Product);

// Índices compuestos
ProductSchema.index({ status: 1, isPublished: 1 });
ProductSchema.index({ entityWatermark: 1, updatedAt: 1 });
ProductSchema.index({ brand: 1, status: 1 });
ProductSchema.index({ tags: 1 });

// Middleware pre-save para manejar publishedAt
ProductSchema.pre("save", function (next) {
  if (this.isPublished && !this.publishedAt) {
    this.publishedAt = new Date();
  } else if (!this.isPublished) {
    this.publishedAt = null;
  }
  next();
});

// Métodos de instancia
ProductSchema.methods.getEffectivePrice = function (): number {
  return this.salePrice && this.salePrice > 0 ? this.salePrice : this.basePrice;
};

ProductSchema.methods.isAvailable = function (): boolean {
  return (
    this.status === "active" &&
    this.isPublished &&
    (!this.trackInventory || this.stockQuantity > 0)
  );
};
```

### 6.2. Esquema de Variante de Producto

```typescript
// libs/database/src/lib/schemas/product-variant.schema.ts
import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document, Types } from "mongoose";

export type ProductVariantDocument = ProductVariant & Document;

@Schema({
  collection: "product_variants",
  timestamps: true,
  versionKey: false,
})
export class ProductVariant {
  @Prop({ required: true, type: Types.ObjectId, ref: "Product", index: true })
  productId: Types.ObjectId;

  @Prop({ required: true, unique: true, maxlength: 100, index: true })
  sku: string;

  @Prop({ required: true, maxlength: 300 })
  name: string;

  @Prop({ type: Object, default: {} })
  attributes: Record<string, any>;

  @Prop({ required: true, type: Number, min: 0 })
  price: number;

  @Prop({ type: Number, min: 0, default: null })
  salePrice?: number;

  @Prop({ default: 0, min: 0 })
  stockQuantity: number;

  @Prop({
    enum: ["active", "inactive", "draft"],
    default: "active",
    index: true,
  })
  status: "active" | "inactive" | "draft";

  createdAt?: Date;
  updatedAt?: Date;
}

export const ProductVariantSchema =
  SchemaFactory.createForClass(ProductVariant);

// Índices
ProductVariantSchema.index({ productId: 1, status: 1 });
ProductVariantSchema.index({ price: 1 });

// Métodos de instancia
ProductVariantSchema.methods.getEffectivePrice = function (): number {
  return this.salePrice && this.salePrice > 0 ? this.salePrice : this.price;
};

ProductVariantSchema.methods.isAvailable = function (): boolean {
  return this.status === "active" && this.stockQuantity > 0;
};
```

### 6.3. Esquema de Eventos de Cambio

```typescript
// libs/database/src/lib/schemas/change-event.schema.ts
import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document } from "mongoose";

export type ChangeEventDocument = ChangeEvent & Document;

export enum ChangeOperation {
  INSERT = "INSERT",
  UPDATE = "UPDATE",
  DELETE = "DELETE",
}

@Schema({
  collection: "change_events",
  timestamps: { createdAt: "changeTimestamp", updatedAt: false },
  versionKey: false,
})
export class ChangeEvent {
  @Prop({ required: true, maxlength: 50, index: true })
  entityType: string;

  @Prop({ required: true, maxlength: 100, index: true })
  entityId: string;

  @Prop({ required: true, index: true })
  entityWatermark: number;

  @Prop({
    required: true,
    enum: Object.values(ChangeOperation),
    index: true,
  })
  operation: ChangeOperation;

  @Prop({ type: Object, required: true })
  changeData: Record<string, any>;

  @Prop({ default: false, index: true })
  processed: boolean;

  @Prop({ type: Object, default: {} })
  providerSpecificData: Record<string, any>;

  changeTimestamp?: Date;
}

export const ChangeEventSchema = SchemaFactory.createForClass(ChangeEvent);

// Índices compuestos
ChangeEventSchema.index({ entityType: 1, entityWatermark: 1 });
ChangeEventSchema.index({ entityType: 1, changeTimestamp: 1 });
ChangeEventSchema.index({ processed: 1, changeTimestamp: 1 });
```

### 6.4. Esquema de Control de Sincronización

```typescript
// libs/database/src/lib/schemas/sync-control.schema.ts
import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document } from "mongoose";

export type SyncControlDocument = SyncControl & Document;

export enum SyncStatus {
  READY = "ready",
  RUNNING = "running",
  COMPLETED = "completed",
  FAILED = "failed",
  PAUSED = "paused",
}

@Schema({
  collection: "sync_control",
  timestamps: true,
  versionKey: false,
})
export class SyncControl {
  @Prop({ required: true, maxlength: 50 })
  providerId: string;

  @Prop({ required: true, maxlength: 50 })
  entityType: string;

  @Prop({ default: 0 })
  lastSyncWatermark: number;

  @Prop({ type: Date, default: null })
  lastSyncTimestamp?: Date;

  @Prop({
    enum: Object.values(SyncStatus),
    default: SyncStatus.READY,
    index: true,
  })
  syncStatus: SyncStatus;

  @Prop({ type: String, default: null })
  lastError?: string;

  @Prop({ default: 0 })
  errorCount: number;

  @Prop({ type: Object, default: {} })
  metadata: Record<string, any>;

  createdAt?: Date;
  updatedAt?: Date;
}

export const SyncControlSchema = SchemaFactory.createForClass(SyncControl);

// Índice único compuesto
SyncControlSchema.index({ providerId: 1, entityType: 1 }, { unique: true });
SyncControlSchema.index({ lastSyncTimestamp: 1 });
SyncControlSchema.index({ syncStatus: 1 });

// Métodos de instancia
SyncControlSchema.methods.isHealthy = function (): boolean {
  return this.syncStatus !== SyncStatus.FAILED && this.errorCount < 5;
};

SyncControlSchema.methods.canSync = function (): boolean {
  return (
    this.syncStatus === SyncStatus.READY ||
    this.syncStatus === SyncStatus.COMPLETED
  );
};
```

## 7. Repositorios y Acceso a Datos

### 7.1. Repositorio Base

```typescript
// libs/database/src/lib/repositories/base.repository.ts
import {
  Model,
  Document,
  FilterQuery,
  UpdateQuery,
  QueryOptions,
} from "mongoose";
import { PaginationDto } from "@ecommerce/shared/dto";

export interface PaginationResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export abstract class BaseRepository<T extends Document> {
  constructor(protected readonly model: Model<T>) {}

  async create(createDto: any): Promise<T> {
    const createdEntity = new this.model(createDto);
    return createdEntity.save();
  }

  async findById(id: string): Promise<T | null> {
    return this.model.findById(id).exec();
  }

  async findOne(filter: FilterQuery<T>): Promise<T | null> {
    return this.model.findOne(filter).exec();
  }

  async findAll(filter: FilterQuery<T> = {}): Promise<T[]> {
    return this.model.find(filter).exec();
  }

  async findWithPagination(
    filter: FilterQuery<T>,
    pagination: PaginationDto,
    options?: {
      sort?: any;
      populate?: string | string[];
      select?: string;
    }
  ): Promise<PaginationResult<T>> {
    const { page = 1, limit = 10 } = pagination;
    const skip = (page - 1) * limit;

    let query = this.model.find(filter).skip(skip).limit(limit);

    if (options?.sort) {
      query = query.sort(options.sort);
    }

    if (options?.populate) {
      query = query.populate(options.populate);
    }

    if (options?.select) {
      query = query.select(options.select);
    }

    const [data, total] = await Promise.all([
      query.exec(),
      this.model.countDocuments(filter).exec(),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      data,
      total,
      page,
      limit,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    };
  }

  async update(id: string, updateDto: UpdateQuery<T>): Promise<T | null> {
    return this.model.findByIdAndUpdate(id, updateDto, { new: true }).exec();
  }

  async updateMany(
    filter: FilterQuery<T>,
    update: UpdateQuery<T>
  ): Promise<{ matchedCount: number; modifiedCount: number }> {
    const result = await this.model.updateMany(filter, update).exec();
    return {
      matchedCount: result.matchedCount,
      modifiedCount: result.modifiedCount,
    };
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.model.findByIdAndDelete(id).exec();
    return !!result;
  }

  async deleteMany(filter: FilterQuery<T>): Promise<number> {
    const result = await this.model.deleteMany(filter).exec();
    return result.deletedCount || 0;
  }

  async count(filter: FilterQuery<T> = {}): Promise<number> {
    return this.model.countDocuments(filter).exec();
  }

  async exists(filter: FilterQuery<T>): Promise<boolean> {
    const count = await this.model.countDocuments(filter).limit(1).exec();
    return count > 0;
  }

  getModel(): Model<T> {
    return this.model;
  }
}
```

### 7.2. Repositorio de Productos

```typescript
// libs/database/src/lib/repositories/product.repository.ts
import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, FilterQuery } from "mongoose";
import { BaseRepository } from "./base.repository";
import { Product, ProductDocument } from "../schemas/product.schema";

export interface ProductFilters {
  readonly status?: string;
  readonly brand?: string;
  readonly categoryId?: string;
  readonly isPublished?: boolean;
  readonly minPrice?: number;
  readonly maxPrice?: number;
  readonly tags?: string[];
  readonly search?: string;
}

@Injectable()
export class ProductRepository extends BaseRepository<ProductDocument> {
  constructor(@InjectModel(Product.name) productModel: Model<ProductDocument>) {
    super(productModel);
  }

  async findBySku(sku: string): Promise<ProductDocument | null> {
    return this.model.findOne({ sku }).exec();
  }

  async findByWatermark(
    watermark: number,
    limit: number = 100,
    filters?: ProductFilters
  ): Promise<ProductDocument[]> {
    const query: FilterQuery<ProductDocument> = {
      entityWatermark: { $gt: watermark },
    };

    // Aplicar filtros adicionales
    if (filters) {
      if (filters.status) query.status = filters.status;
      if (filters.brand) query.brand = filters.brand;
      if (filters.categoryId) query.categoryId = filters.categoryId;
      if (filters.isPublished !== undefined)
        query.isPublished = filters.isPublished;
      if (filters.minPrice) query.basePrice = { $gte: filters.minPrice };
      if (filters.maxPrice) {
        query.basePrice = query.basePrice
          ? { ...query.basePrice, $lte: filters.maxPrice }
          : { $lte: filters.maxPrice };
      }
      if (filters.tags?.length) query.tags = { $in: filters.tags };
      if (filters.search) {
        query.$text = { $search: filters.search };
      }
    }

    return this.model
      .find(query)
      .sort({ entityWatermark: 1 })
      .limit(limit)
      .exec();
  }

  async findWithFilters(filters: ProductFilters): Promise<ProductDocument[]> {
    const query: FilterQuery<ProductDocument> = {};

    if (filters.status) query.status = filters.status;
    if (filters.brand) query.brand = new RegExp(filters.brand, "i");
    if (filters.categoryId) query.categoryId = filters.categoryId;
    if (filters.isPublished !== undefined)
      query.isPublished = filters.isPublished;

    if (filters.minPrice || filters.maxPrice) {
      query.basePrice = {};
      if (filters.minPrice) query.basePrice.$gte = filters.minPrice;
      if (filters.maxPrice) query.basePrice.$lte = filters.maxPrice;
    }

    if (filters.tags?.length) query.tags = { $in: filters.tags };

    if (filters.search) {
      query.$or = [
        { name: new RegExp(filters.search, "i") },
        { description: new RegExp(filters.search, "i") },
        { sku: new RegExp(filters.search, "i") },
      ];
    }

    return this.model.find(query).sort({ updatedAt: -1 }).exec();
  }

  async updateStock(sku: string, quantity: number): Promise<boolean> {
    const result = await this.model
      .updateOne(
        { sku },
        {
          stockQuantity: quantity,
          updatedAt: new Date(),
        }
      )
      .exec();

    return result.modifiedCount > 0;
  }

  async bulkUpdateStock(
    updates: Array<{ sku: string; quantity: number }>
  ): Promise<void> {
    const bulkOps = updates.map((update) => ({
      updateOne: {
        filter: { sku: update.sku },
        update: {
          stockQuantity: update.quantity,
          updatedAt: new Date(),
        },
      },
    }));

    await this.model.bulkWrite(bulkOps);
  }

  async getStockLevels(
    skus: string[]
  ): Promise<Array<{ sku: string; stock: number }>> {
    const products = await this.model
      .find({ sku: { $in: skus } })
      .select("sku stockQuantity")
      .exec();

    return products.map((product) => ({
      sku: product.sku,
      stock: product.stockQuantity,
    }));
  }

  async getMaxWatermark(): Promise<number> {
    const result = await this.model
      .findOne()
      .sort({ entityWatermark: -1 })
      .select("entityWatermark")
      .exec();

    return result?.entityWatermark || 0;
  }

  async findLowStock(threshold: number = 10): Promise<ProductDocument[]> {
    return this.model
      .find({
        trackInventory: true,
        stockQuantity: { $lte: threshold },
        status: "active",
      })
      .exec();
  }

  async findByBrand(brand: string): Promise<ProductDocument[]> {
    return this.model
      .find({ brand: new RegExp(brand, "i") })
      .sort({ name: 1 })
      .exec();
  }

  async findByPriceRange(
    minPrice: number,
    maxPrice: number
  ): Promise<ProductDocument[]> {
    return this.model
      .find({
        basePrice: { $gte: minPrice, $lte: maxPrice },
      })
      .sort({ basePrice: 1 })
      .exec();
  }

  async createTextIndex(): Promise<void> {
    await this.model.createIndexes([
      {
        name: 1,
        description: 1,
        sku: 1,
        tags: 1,
      },
    ]);
  }
}
```

```typescript
// src/modules/products/repositories/product.repository.ts
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, MoreThan, FindManyOptions } from "typeorm";
import { BaseRepository } from "../../../common/repositories/base.repository";
import { Product } from "../../../database/entities/product.entity";

export interface ProductFilters {
  readonly status?: string;
  readonly brand?: string;
  readonly categoryId?: string;
  readonly isPublished?: boolean;
  readonly minPrice?: number;
  readonly maxPrice?: number;
  readonly tags?: string[];
}

@Injectable()
export class ProductRepository extends BaseRepository<Product> {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>
  ) {
    super(productRepository);
  }

  async findBySku(sku: string): Promise<Product | null> {
    return this.productRepository.findOne({
      where: { sku },
      relations: ["variants"],
    });
  }

  async findByWatermark(
    watermark: number,
    limit: number = 100,
    filters?: ProductFilters
  ): Promise<Product[]> {
    const whereConditions: any = {
      entityWatermark: MoreThan(watermark),
    };

    if (filters) {
      if (filters.status) whereConditions.status = filters.status;
      if (filters.brand) whereConditions.brand = filters.brand;
      if (filters.categoryId) whereConditions.categoryId = filters.categoryId;
      if (filters.isPublished !== undefined)
        whereConditions.isPublished = filters.isPublished;
    }

    const queryBuilder = this.productRepository
      .createQueryBuilder("product")
      .where(whereConditions)
      .orderBy("product.entityWatermark", "ASC")
      .limit(limit);

    if (filters?.minPrice) {
      queryBuilder.andWhere("product.basePrice >= :minPrice", {
        minPrice: filters.minPrice,
      });
    }

    if (filters?.maxPrice) {
      queryBuilder.andWhere("product.basePrice <= :maxPrice", {
        maxPrice: filters.maxPrice,
      });
    }

    if (filters?.tags?.length) {
      queryBuilder.andWhere("product.tags && :tags", { tags: filters.tags });
    }

    return queryBuilder.getMany();
  }

  async findWithFilters(filters: ProductFilters): Promise<Product[]> {
    const queryBuilder = this.productRepository.createQueryBuilder("product");

    if (filters.status) {
      queryBuilder.andWhere("product.status = :status", {
        status: filters.status,
      });
    }

    if (filters.brand) {
      queryBuilder.andWhere("product.brand = :brand", { brand: filters.brand });
    }

    if (filters.categoryId) {
      queryBuilder.andWhere("product.categoryId = :categoryId", {
        categoryId: filters.categoryId,
      });
    }

    if (filters.isPublished !== undefined) {
      queryBuilder.andWhere("product.isPublished = :isPublished", {
        isPublished: filters.isPublished,
      });
    }

    if (filters.minPrice) {
      queryBuilder.andWhere("product.basePrice >= :minPrice", {
        minPrice: filters.minPrice,
      });
    }

    if (filters.maxPrice) {
      queryBuilder.andWhere("product.basePrice <= :maxPrice", {
        maxPrice: filters.maxPrice,
      });
    }

    if (filters.tags?.length) {
      queryBuilder.andWhere("product.tags && :tags", { tags: filters.tags });
    }

    return queryBuilder
      .leftJoinAndSelect("product.variants", "variants")
      .orderBy("product.updatedAt", "DESC")
      .getMany();
  }

  async updateStock(sku: string, quantity: number): Promise<boolean> {
    const result = await this.productRepository.update(
      { sku },
      { stockQuantity: quantity, updatedAt: new Date() }
    );
    return result.affected > 0;
  }

  async bulkUpdateStock(
    updates: Array<{ sku: string; quantity: number }>
  ): Promise<void> {
    await this.productRepository.manager.transaction(async (manager) => {
      for (const update of updates) {
        await manager.update(
          Product,
          { sku: update.sku },
          {
            stockQuantity: update.quantity,
            updatedAt: new Date(),
          }
        );
      }
    });
  }

  async getStockLevels(
    skus: string[]
  ): Promise<Array<{ sku: string; stock: number }>> {
    return this.productRepository
      .createQueryBuilder("product")
      .select(["product.sku", "product.stockQuantity"])
      .where("product.sku IN (:...skus)", { skus })
      .getRawMany()
      .then((results) =>
        results.map((row) => ({
          sku: row.product_sku,
          stock: row.product_stockQuantity,
        }))
      );
  }

  async getMaxWatermark(): Promise<number> {
    const result = await this.productRepository
      .createQueryBuilder("product")
      .select("MAX(product.entityWatermark)", "maxWatermark")
      .getRawOne();

    return result?.maxWatermark ? parseInt(result.maxWatermark, 10) : 0;
  }
}
```

### 6.3. Repositorio de Sincronización

```typescript
// src/modules/sync/repositories/sync-control.repository.ts
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { BaseRepository } from "../../../common/repositories/base.repository";
import {
  SyncControl,
  SyncStatus,
} from "../../../database/entities/sync-control.entity";

@Injectable()
export class SyncControlRepository extends BaseRepository<SyncControl> {
  constructor(
    @InjectRepository(SyncControl)
    private readonly syncControlRepository: Repository<SyncControl>
  ) {
    super(syncControlRepository);
  }

  async findByProviderAndEntity(
    providerId: string,
    entityType: string
  ): Promise<SyncControl | null> {
    return this.syncControlRepository.findOne({
      where: { providerId, entityType },
    });
  }

  async createOrUpdate(
    providerId: string,
    entityType: string,
    updates: Partial<SyncControl>
  ): Promise<SyncControl> {
    const existing = await this.findByProviderAndEntity(providerId, entityType);

    if (existing) {
      await this.syncControlRepository.update(
        { providerId, entityType },
        { ...updates, updatedAt: new Date() }
      );
      return this.findByProviderAndEntity(providerId, entityType);
    }

    return this.syncControlRepository.save({
      providerId,
      entityType,
      ...updates,
    });
  }

  async updateWatermark(
    providerId: string,
    entityType: string,
    watermark: number
  ): Promise<void> {
    await this.syncControlRepository.update(
      { providerId, entityType },
      {
        lastSyncWatermark: watermark,
        lastSyncTimestamp: new Date(),
        syncStatus: SyncStatus.COMPLETED,
        errorCount: 0,
        lastError: null,
      }
    );
  }

  async markAsRunning(providerId: string, entityType: string): Promise<void> {
    await this.syncControlRepository.update(
      { providerId, entityType },
      { syncStatus: SyncStatus.RUNNING }
    );
  }

  async markAsFailed(
    providerId: string,
    entityType: string,
    error: string
  ): Promise<void> {
    await this.syncControlRepository
      .createQueryBuilder()
      .update(SyncControl)
      .set({
        syncStatus: SyncStatus.FAILED,
        lastError: error,
        errorCount: () => "error_count + 1",
      })
      .where("providerId = :providerId AND entityType = :entityType", {
        providerId,
        entityType,
      })
      .execute();
  }

  async getHealthyControls(): Promise<SyncControl[]> {
    return this.syncControlRepository
      .createQueryBuilder("sync")
      .where("sync.syncStatus != :failedStatus", {
        failedStatus: SyncStatus.FAILED,
      })
      .andWhere("sync.errorCount < :maxErrors", { maxErrors: 5 })
      .getMany();
  }

  async getProviderSummary(providerId: string): Promise<{
    totalEntities: number;
    healthyEntities: number;
    failedEntities: number;
    lastSyncTimes: Record<string, Date>;
  }> {
    const controls = await this.syncControlRepository.find({
      where: { providerId },
    });

    const summary = {
      totalEntities: controls.length,
      healthyEntities: controls.filter((c) => c.isHealthy()).length,
      failedEntities: controls.filter((c) => c.syncStatus === SyncStatus.FAILED)
        .length,
      lastSyncTimes: {} as Record<string, Date>,
    };

    controls.forEach((control) => {
      if (control.lastSyncTimestamp) {
        summary.lastSyncTimes[control.entityType] = control.lastSyncTimestamp;
      }
    });

    return summary;
  }
}
```

## 8. Servicios de Negocio

### 7.1. Servicio de Productos

```typescript
// src/modules/products/services/product.service.ts
import {
  Injectable,
  NotFoundException,
  ConflictException,
  Logger,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { ProductRepository } from "../repositories/product.repository";
import { ChangeEventService } from "../../sync/services/change-event.service";
import { WatermarkService } from "../../sync/services/watermark.service";
import { Product } from "../../../database/entities/product.entity";
import { CreateProductDto, UpdateProductDto } from "../dto";
import {
  PaginationDto,
  PaginatedResponseDto,
} from "../../../common/dto/base.dto";
import { ChangeOperation } from "../../../database/entities/change-event.entity";

export interface ProductCreatedEvent {
  readonly product: Product;
  readonly providerId?: string;
}

export interface ProductUpdatedEvent {
  readonly product: Product;
  readonly previousData: Partial<Product>;
  readonly changes: string[];
  readonly providerId?: string;
}

export interface ProductDeletedEvent {
  readonly productId: string;
  readonly sku: string;
  readonly providerId?: string;
}

@Injectable()
export class ProductService {
  private readonly logger = new Logger(ProductService.name);

  constructor(
    private readonly productRepository: ProductRepository,
    private readonly changeEventService: ChangeEventService,
    private readonly watermarkService: WatermarkService,
    private readonly eventEmitter: EventEmitter2
  ) {}

  async create(
    createProductDto: CreateProductDto,
    providerId?: string
  ): Promise<Product> {
    this.logger.log(`Creating product with SKU: ${createProductDto.sku}`);

    // Verificar si el SKU ya existe
    const existingProduct = await this.productRepository.findBySku(
      createProductDto.sku
    );
    if (existingProduct) {
      throw new ConflictException(
        `Product with SKU ${createProductDto.sku} already exists`
      );
    }

    try {
      // Obtener siguiente watermark
      const watermark = await this.watermarkService.getNextWatermark(
        "products"
      );

      // Crear producto
      const product = await this.productRepository.create({
        ...createProductDto,
        entityWatermark: watermark,
        lastModifiedBy: providerId,
      });

      // Registrar evento de cambio
      await this.changeEventService.create({
        entityType: "products",
        entityId: product.id,
        entityWatermark: watermark,
        operation: ChangeOperation.INSERT,
        changeData: product,
        providerSpecificData: providerId
          ? { [providerId]: createProductDto }
          : {},
      });

      // Emitir evento
      this.eventEmitter.emit("product.created", {
        product,
        providerId,
      } as ProductCreatedEvent);

      this.logger.log(`Product created successfully: ${product.id}`);
      return product;
    } catch (error) {
      this.logger.error(
        `Error creating product: ${error.message}`,
        error.stack
      );
      throw error;
    }
  }

  async findById(id: string): Promise<Product> {
    const product = await this.productRepository.findById(id);
    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }
    return product;
  }

  async findBySku(sku: string): Promise<Product> {
    const product = await this.productRepository.findBySku(sku);
    if (!product) {
      throw new NotFoundException(`Product with SKU ${sku} not found`);
    }
    return product;
  }

  async findAll(
    pagination: PaginationDto,
    filters?: any
  ): Promise<PaginatedResponseDto<Product>> {
    const [products, total] = await this.productRepository.findWithPagination(
      pagination,
      filters ? { where: filters } : undefined
    );

    return new PaginatedResponseDto(
      products,
      pagination.page,
      pagination.limit,
      total
    );
  }

  async update(
    id: string,
    updateProductDto: UpdateProductDto,
    providerId?: string
  ): Promise<Product> {
    this.logger.log(`Updating product: ${id}`);

    const existingProduct = await this.findById(id);
    const previousData = { ...existingProduct };

    try {
      // Obtener siguiente watermark
      const watermark = await this.watermarkService.getNextWatermark(
        "products"
      );

      // Actualizar producto
      const updatedProduct = await this.productRepository.update(id, {
        ...updateProductDto,
        entityWatermark: watermark,
        lastModifiedBy: providerId,
      });

      if (!updatedProduct) {
        throw new NotFoundException(`Product with ID ${id} not found`);
      }

      // Detectar cambios
      const changes = this.detectChanges(previousData, updatedProduct);

      // Registrar evento de cambio
      await this.changeEventService.create({
        entityType: "products",
        entityId: id,
        entityWatermark: watermark,
        operation: ChangeOperation.UPDATE,
        changeData: {
          before: previousData,
          after: updatedProduct,
          changes,
        },
        providerSpecificData: providerId
          ? { [providerId]: updateProductDto }
          : {},
      });

      // Emitir evento
      this.eventEmitter.emit("product.updated", {
        product: updatedProduct,
        previousData,
        changes,
        providerId,
      } as ProductUpdatedEvent);

      this.logger.log(`Product updated successfully: ${id}`);
      return updatedProduct;
    } catch (error) {
      this.logger.error(
        `Error updating product: ${error.message}`,
        error.stack
      );
      throw error;
    }
  }

  async delete(id: string, providerId?: string): Promise<void> {
    this.logger.log(`Deleting product: ${id}`);

    const product = await this.findById(id);

    try {
      // Obtener siguiente watermark
      const watermark = await this.watermarkService.getNextWatermark(
        "products"
      );

      // Eliminar producto
      const deleted = await this.productRepository.delete(id);
      if (!deleted) {
        throw new NotFoundException(`Product with ID ${id} not found`);
      }

      // Registrar evento de cambio
      await this.changeEventService.create({
        entityType: "products",
        entityId: id,
        entityWatermark: watermark,
        operation: ChangeOperation.DELETE,
        changeData: product,
        providerSpecificData: providerId
          ? { [providerId]: { deleted: true } }
          : {},
      });

      // Emitir evento
      this.eventEmitter.emit("product.deleted", {
        productId: id,
        sku: product.sku,
        providerId,
      } as ProductDeletedEvent);

      this.logger.log(`Product deleted successfully: ${id}`);
    } catch (error) {
      this.logger.error(
        `Error deleting product: ${error.message}`,
        error.stack
      );
      throw error;
    }
  }

  async updateStock(
    sku: string,
    quantity: number,
    providerId?: string
  ): Promise<Product> {
    this.logger.log(`Updating stock for SKU ${sku}: ${quantity}`);

    const product = await this.findBySku(sku);
    const previousStock = product.stockQuantity;

    if (previousStock === quantity) {
      return product; // No hay cambio
    }

    try {
      const watermark = await this.watermarkService.getNextWatermark(
        "products"
      );

      const updatedProduct = await this.productRepository.update(product.id, {
        stockQuantity: quantity,
        entityWatermark: watermark,
        lastModifiedBy: providerId,
      });

      // Registrar evento de cambio específico para stock
      await this.changeEventService.create({
        entityType: "products",
        entityId: product.id,
        entityWatermark: watermark,
        operation: ChangeOperation.UPDATE,
        changeData: {
          type: "stock_update",
          sku,
          previousStock,
          newStock: quantity,
        },
        providerSpecificData: providerId
          ? { [providerId]: { stockUpdate: true } }
          : {},
      });

      // Emitir evento específico para stock
      this.eventEmitter.emit("product.stock.updated", {
        product: updatedProduct,
        previousStock,
        newStock: quantity,
        providerId,
      });

      this.logger.log(`Stock updated successfully for SKU ${sku}`);
      return updatedProduct;
    } catch (error) {
      this.logger.error(`Error updating stock: ${error.message}`, error.stack);
      throw error;
    }
  }

  async bulkUpdateStock(
    updates: Array<{ sku: string; quantity: number }>,
    providerId?: string
  ): Promise<void> {
    this.logger.log(`Bulk updating stock for ${updates.length} products`);

    try {
      await this.productRepository.bulkUpdateStock(updates);

      // Emitir evento de actualización masiva
      this.eventEmitter.emit("product.stock.bulk-updated", {
        updates,
        providerId,
        timestamp: new Date(),
      });

      this.logger.log(`Bulk stock update completed`);
    } catch (error) {
      this.logger.error(
        `Error in bulk stock update: ${error.message}`,
        error.stack
      );
      throw error;
    }
  }

  async getProductsForSync(
    providerId: string,
    watermark: number = 0,
    limit: number = 100
  ): Promise<{
    products: Product[];
    nextWatermark: number;
    hasMore: boolean;
  }> {
    this.logger.log(
      `Getting products for sync - Provider: ${providerId}, Watermark: ${watermark}`
    );

    const products = await this.productRepository.findByWatermark(
      watermark,
      limit
    );
    const nextWatermark =
      products.length > 0
        ? Math.max(...products.map((p) => p.entityWatermark))
        : watermark;

    return {
      products,
      nextWatermark,
      hasMore: products.length === limit,
    };
  }

  private detectChanges(before: Partial<Product>, after: Product): string[] {
    const changes: string[] = [];
    const fieldsToCheck = [
      "name",
      "description",
      "basePrice",
      "salePrice",
      "stockQuantity",
      "status",
      "isPublished",
      "brand",
      "categoryId",
    ];

    fieldsToCheck.forEach((field) => {
      if (before[field] !== after[field]) {
        changes.push(field);
      }
    });

    // Verificar tags (array)
    if (JSON.stringify(before.tags) !== JSON.stringify(after.tags)) {
      changes.push("tags");
    }

    return changes;
  }
}
```

### 7.2. Servicio de Sincronización

```typescript
// src/modules/sync/services/sync.service.ts
import { Injectable, Logger } from "@nestjs/common";
import { Cron, CronExpression } from "@nestjs/schedule";
import { ConfigService } from "@nestjs/config";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { SyncControlRepository } from "../repositories/sync-control.repository";
import { ProductService } from "../../products/services/product.service";
import { AdapterFactoryService } from "../../adapters/services/adapter-factory.service";
import { QueueService } from "../../queues/services/queue.service";
import {
  SyncControl,
  SyncStatus,
} from "../../../database/entities/sync-control.entity";
import { SyncResult, WatermarkInfo } from "../../../common/types/sync.types";

export interface SyncJobConfig {
  readonly providerId: string;
  readonly entityType: string;
  readonly batchSize: number;
  readonly maxRetries: number;
  readonly enabled: boolean;
}

export interface SyncJobResult {
  readonly jobId: string;
  readonly providerId: string;
  readonly entityType: string;
  readonly status: "success" | "failed" | "partial";
  readonly processedCount: number;
  readonly errorCount: number;
  readonly duration: number;
  readonly errors: string[];
}

@Injectable()
export class SyncService {
  private readonly logger = new Logger(SyncService.name);
  private readonly runningJobs = new Map<string, boolean>();

  constructor(
    private readonly syncControlRepository: SyncControlRepository,
    private readonly productService: ProductService,
    private readonly adapterFactory: AdapterFactoryService,
    private readonly queueService: QueueService,
    private readonly configService: ConfigService,
    private readonly eventEmitter: EventEmitter2
  ) {}

  @Cron(CronExpression.EVERY_5_MINUTES)
  async handleScheduledProductSync(): Promise<void> {
    this.logger.log("Starting scheduled product sync");

    const providers = ["vtex", "shopify"]; // Configurar desde config
    const syncJobs: Promise<void>[] = [];

    for (const providerId of providers) {
      syncJobs.push(this.syncProviderProducts(providerId));
    }

    await Promise.allSettled(syncJobs);
    this.logger.log("Scheduled product sync completed");
  }

  async syncProviderProducts(providerId: string): Promise<SyncJobResult> {
    const jobId = `${providerId}-products-${Date.now()}`;
    const startTime = Date.now();

    this.logger.log(`Starting sync job: ${jobId}`);

    // Verificar si ya hay un job corriendo para este proveedor
    if (this.runningJobs.get(`${providerId}-products`)) {
      this.logger.warn(`Sync job already running for provider: ${providerId}`);
      return this.createJobResult(
        jobId,
        providerId,
        "products",
        "failed",
        0,
        1,
        startTime,
        ["Job already running"]
      );
    }

    this.runningJobs.set(`${providerId}-products`, true);

    try {
      // Obtener configuración del proveedor
      const adapter = await this.adapterFactory.getAdapter(providerId);
      const config = this.getSyncConfig(providerId, "products");

      if (!config.enabled) {
        this.logger.log(`Sync disabled for provider: ${providerId}`);
        return this.createJobResult(
          jobId,
          providerId,
          "products",
          "success",
          0,
          0,
          startTime,
          []
        );
      }

      // Obtener o crear control de sincronización
      let syncControl =
        await this.syncControlRepository.findByProviderAndEntity(
          providerId,
          "products"
        );
      if (!syncControl) {
        syncControl = await this.syncControlRepository.createOrUpdate(
          providerId,
          "products",
          {
            lastSyncWatermark: 0,
            syncStatus: SyncStatus.READY,
          }
        );
      }

      if (!syncControl.canSync()) {
        this.logger.warn(
          `Sync not available for ${providerId}-products, status: ${syncControl.syncStatus}`
        );
        return this.createJobResult(
          jobId,
          providerId,
          "products",
          "failed",
          0,
          1,
          startTime,
          ["Sync not available"]
        );
      }

      // Marcar como corriendo
      await this.syncControlRepository.markAsRunning(providerId, "products");

      // Obtener datos para sincronizar
      const { products, nextWatermark, hasMore } =
        await this.productService.getProductsForSync(
          providerId,
          syncControl.lastSyncWatermark,
          config.batchSize
        );

      let processedCount = 0;
      let errorCount = 0;
      const errors: string[] = [];

      // Procesar productos
      for (const product of products) {
        try {
          // Transformar usando el adaptador
          const transformedProduct = await adapter.transformProductForProvider(
            product
          );

          // Enviar a cola para procesamiento asíncrono
          await this.queueService.addJob(`${providerId}-product-sync`, {
            providerId,
            productId: product.id,
            transformedData: transformedProduct,
            watermark: product.entityWatermark,
          });

          processedCount++;
        } catch (error) {
          this.logger.error(
            `Error processing product ${product.id}: ${error.message}`
          );
          errors.push(`Product ${product.id}: ${error.message}`);
          errorCount++;
        }
      }

      // Actualizar watermark si se procesaron productos
      if (processedCount > 0) {
        await this.syncControlRepository.updateWatermark(
          providerId,
          "products",
          nextWatermark
        );
      } else {
        await this.syncControlRepository.createOrUpdate(
          providerId,
          "products",
          {
            syncStatus: SyncStatus.COMPLETED,
            lastSyncTimestamp: new Date(),
          }
        );
      }

      const result = this.createJobResult(
        jobId,
        providerId,
        "products",
        errorCount === 0
          ? "success"
          : errorCount < processedCount
          ? "partial"
          : "failed",
        processedCount,
        errorCount,
        startTime,
        errors
      );

      // Emitir evento de completado
      this.eventEmitter.emit("sync.completed", result);

      this.logger.log(
        `Sync job completed: ${jobId}, processed: ${processedCount}, errors: ${errorCount}`
      );
      return result;
    } catch (error) {
      this.logger.error(`Sync job failed: ${jobId}`, error.stack);

      // Marcar como fallido
      await this.syncControlRepository.markAsFailed(
        providerId,
        "products",
        error.message
      );

      return this.createJobResult(
        jobId,
        providerId,
        "products",
        "failed",
        0,
        1,
        startTime,
        [error.message]
      );
    } finally {
      this.runningJobs.delete(`${providerId}-products`);
    }
  }

  async manualSync(
    providerId: string,
    entityType: string,
    options?: {
      fromWatermark?: number;
      batchSize?: number;
      force?: boolean;
    }
  ): Promise<SyncJobResult> {
    this.logger.log(`Starting manual sync: ${providerId}-${entityType}`);

    const jobKey = `${providerId}-${entityType}`;

    if (!options?.force && this.runningJobs.get(jobKey)) {
      throw new Error(
        `Sync job already running for ${providerId}-${entityType}`
      );
    }

    // Configurar opciones
    const syncOptions = {
      fromWatermark: options?.fromWatermark ?? 0,
      batchSize: options?.batchSize ?? 100,
      force: options?.force ?? false,
    };

    if (syncOptions.force) {
      await this.syncControlRepository.createOrUpdate(providerId, entityType, {
        syncStatus: SyncStatus.READY,
        lastSyncWatermark: syncOptions.fromWatermark,
      });
    }

    // Ejecutar sync según el tipo de entidad
    switch (entityType) {
      case "products":
        return this.syncProviderProducts(providerId);
      default:
        throw new Error(`Unsupported entity type: ${entityType}`);
    }
  }

  async getSyncStatus(providerId?: string): Promise<WatermarkInfo[]> {
    const controls = providerId
      ? await this.syncControlRepository.findAll({ where: { providerId } })
      : await this.syncControlRepository.findAll();

    return controls.map((control) => ({
      entityType: control.entityType,
      providerId: control.providerId,
      currentWatermark: control.lastSyncWatermark,
      lastSyncTimestamp: control.lastSyncTimestamp || new Date(0),
      status: control.syncStatus,
    }));
  }

  async pauseSync(providerId: string, entityType: string): Promise<void> {
    await this.syncControlRepository.createOrUpdate(providerId, entityType, {
      syncStatus: SyncStatus.PAUSED,
    });

    this.logger.log(`Sync paused for ${providerId}-${entityType}`);
  }

  async resumeSync(providerId: string, entityType: string): Promise<void> {
    await this.syncControlRepository.createOrUpdate(providerId, entityType, {
      syncStatus: SyncStatus.READY,
    });

    this.logger.log(`Sync resumed for ${providerId}-${entityType}`);
  }

  private getSyncConfig(providerId: string, entityType: string): SyncJobConfig {
    const defaultConfig: SyncJobConfig = {
      providerId,
      entityType,
      batchSize: 100,
      maxRetries: 3,
      enabled: true,
    };

    // Obtener configuración específica del proveedor desde config
    const providerConfig = this.configService.get(
      `sync.${providerId}.${entityType}`
    );

    return { ...defaultConfig, ...providerConfig };
  }

  private createJobResult(
    jobId: string,
    providerId: string,
    entityType: string,
    status: "success" | "failed" | "partial",
    processedCount: number,
    errorCount: number,
    startTime: number,
    errors: string[]
  ): SyncJobResult {
    return {
      jobId,
      providerId,
      entityType,
      status,
      processedCount,
      errorCount,
      duration: Date.now() - startTime,
      errors,
    };
  }
}
```

### 7.3. Servicio de Watermarks

```typescript
// src/modules/sync/services/watermark.service.ts
import { Injectable, Logger } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { Redis } from "ioredis";
import { InjectRedis } from "@nestjs-modules/ioredis";

@Injectable()
export class WatermarkService {
  private readonly logger = new Logger(WatermarkService.name);
  private readonly sequenceMap = new Map<string, string>([
    ["products", "products_watermark_seq"],
    ["customers", "customers_watermark_seq"],
    ["orders", "orders_watermark_seq"],
    ["inventory", "inventory_watermark_seq"],
  ]);

  constructor(
    @InjectDataSource() private readonly dataSource: DataSource,
    @InjectRedis() private readonly redis: Redis
  ) {}

  async getNextWatermark(entityType: string): Promise<number> {
    const sequenceName = this.sequenceMap.get(entityType);
    if (!sequenceName) {
      throw new Error(`Unknown entity type: ${entityType}`);
    }

    try {
      // Usar caché Redis para reducir carga en DB
      const cacheKey = `watermark:${entityType}:current`;
      const cached = await this.redis.get(cacheKey);

      if (cached) {
        // Incrementar en cache y actualizar DB de forma asíncrona
        const nextValue = await this.redis.incr(cacheKey);

        // Actualizar secuencia en DB (fire and forget)
        this.updateSequenceInBackground(sequenceName, nextValue).catch(
          (error) => {
            this.logger.error(
              `Error updating sequence ${sequenceName}:`,
              error
            );
          }
        );

        return nextValue;
      }

      // Si no está en cache, obtener de DB
      const result = await this.dataSource.query(
        `SELECT nextval('${sequenceName}') as nextval`
      );
      const nextValue = parseInt(result[0].nextval, 10);

      // Cachear el valor
      await this.redis.setex(cacheKey, 3600, nextValue.toString()); // Cache por 1 hora

      return nextValue;
    } catch (error) {
      this.logger.error(
        `Error getting next watermark for ${entityType}:`,
        error
      );
      throw error;
    }
  }

  async getCurrentWatermark(entityType: string): Promise<number> {
    const sequenceName = this.sequenceMap.get(entityType);
    if (!sequenceName) {
      throw new Error(`Unknown entity type: ${entityType}`);
    }

    try {
      // Intentar obtener desde cache primero
      const cacheKey = `watermark:${entityType}:current`;
      const cached = await this.redis.get(cacheKey);

      if (cached) {
        return parseInt(cached, 10);
      }

      // Obtener valor actual de la secuencia
      const result = await this.dataSource.query(
        `SELECT currval('${sequenceName}') as currval`
      );

      const currentValue = parseInt(result[0].currval, 10);

      // Cachear el valor
      await this.redis.setex(cacheKey, 3600, currentValue.toString());

      return currentValue;
    } catch (error) {
      // Si la secuencia no ha sido usada, currval falla
      if (error.message.includes("currval")) {
        return 0;
      }

      this.logger.error(
        `Error getting current watermark for ${entityType}:`,
        error
      );
      throw error;
    }
  }

  async resetWatermark(entityType: string, value: number = 1): Promise<void> {
    const sequenceName = this.sequenceMap.get(entityType);
    if (!sequenceName) {
      throw new Error(`Unknown entity type: ${entityType}`);
    }

    try {
      // Resetear secuencia en DB
      await this.dataSource.query(
        `SELECT setval('${sequenceName}', $1, false)`,
        [value]
      );

      // Limpiar cache
      const cacheKey = `watermark:${entityType}:current`;
      await this.redis.del(cacheKey);

      this.logger.log(`Watermark reset for ${entityType} to ${value}`);
    } catch (error) {
      this.logger.error(`Error resetting watermark for ${entityType}:`, error);
      throw error;
    }
  }

  async getWatermarkStats(): Promise<
    Record<string, { current: number; max: number }>
  > {
    const stats: Record<string, { current: number; max: number }> = {};

    for (const [entityType, sequenceName] of this.sequenceMap.entries()) {
      try {
        const current = await this.getCurrentWatermark(entityType);

        // Obtener el watermark máximo usado en la tabla
        const maxResult = await this.dataSource.query(
          `
   SELECT COALESCE(MAX(entity_watermark), 0) as max_watermark
   FROM change_events
   WHERE entity_type = $1
     `,
          [entityType]
        );

        const max = parseInt(maxResult[0].max_watermark, 10);

        stats[entityType] = { current, max };
      } catch (error) {
        this.logger.error(`Error getting stats for ${entityType}:`, error);
        stats[entityType] = { current: 0, max: 0 };
      }
    }

    return stats;
  }

  private async updateSequenceInBackground(
    sequenceName: string,
    value: number
  ): Promise<void> {
    try {
      await this.dataSource.query(`SELECT setval('${sequenceName}', $1)`, [
        value,
      ]);
    } catch (error) {
      this.logger.error(
        `Background sequence update failed for ${sequenceName}:`,
        error
      );
    }
  }

  async batchGetWatermarks(
    entityType: string,
    count: number
  ): Promise<number[]> {
    const sequenceName = this.sequenceMap.get(entityType);
    if (!sequenceName) {
      throw new Error(`Unknown entity type: ${entityType}`);
    }

    if (count <= 0 || count > 1000) {
      throw new Error("Count must be between 1 and 1000");
    }

    try {
      // Obtener un rango de watermarks de una vez
      const result = await this.dataSource.query(
        `  SELECT generate_series(
   nextval('${sequenceName}'), 
   currval('${sequenceName}') + $1 - 1
     ) as watermark`,
        [count - 1]
      );

      return result.map((row) => parseInt(row.watermark, 10));
    } catch (error) {
      this.logger.error(
        `Error getting batch watermarks for ${entityType}:`,
        error
      );
      throw error;
    }
  }
}
```

## 9. Controladores y API

### 8.1. Controlador de Productos

```typescript
// src/modules/products/controllers/product.controller.ts
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  UseInterceptors,
  HttpStatus,
  HttpCode,
  ParseUUIDPipe,
  ValidationPipe,
  Logger,
} from "@nestjs/common";
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBearerAuth,
  ApiBody,
} from "@nestjs/swagger";
import { ProductService } from "../services/product.service";
import { CreateProductDto, UpdateProductDto, SyncProductsDto } from "../dto";
import {
  PaginationDto,
  BaseResponseDto,
  PaginatedResponseDto,
} from "../../../common/dto/base.dto";
import { Product } from "../../../database/entities/product.entity";
import { JwtAuthGuard } from "../../../common/guards/jwt-auth.guard";
import { ProviderPermissionGuard } from "../../../common/guards/provider-permission.guard";
import { LoggingInterceptor } from "../../../common/interceptors/logging.interceptor";
import { TransformInterceptor } from "../../../common/interceptors/transform.interceptor";
import { CurrentProvider } from "../../../common/decorators/current-provider.decorator";
import { RequirePermission } from "../../../common/decorators/require-permission.decorator";

@ApiTags("Products")
@ApiBearerAuth()
@Controller("products")
@UseGuards(JwtAuthGuard, ProviderPermissionGuard)
@UseInterceptors(LoggingInterceptor, TransformInterceptor)
export class ProductController {
  private readonly logger = new Logger(ProductController.name);

  constructor(private readonly productService: ProductService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @RequirePermission("products:create")
  @ApiOperation({ summary: "Crear un nuevo producto" })
  @ApiBody({ type: CreateProductDto })
  @ApiResponse({
    status: 201,
    description: "Producto creado exitosamente",
    type: Product,
  })
  @ApiResponse({
    status: 400,
    description: "Datos de entrada inválidos",
  })
  @ApiResponse({
    status: 409,
    description: "Producto con este SKU ya existe",
  })
  async create(
    @Body(ValidationPipe) createProductDto: CreateProductDto,
    @CurrentProvider() providerId: string
  ): Promise<BaseResponseDto<Product>> {
    this.logger.log(
      `Creating product: ${createProductDto.sku} by provider: ${providerId}`
    );

    const product = await this.productService.create(
      createProductDto,
      providerId
    );

    return new BaseResponseDto(product, "Producto creado exitosamente");
  }

  @Get()
  @RequirePermission("products:read")
  @ApiOperation({ summary: "Obtener lista de productos con paginación" })
  @ApiQuery({
    name: "page",
    required: false,
    type: Number,
    description: "Número de página",
  })
  @ApiQuery({
    name: "limit",
    required: false,
    type: Number,
    description: "Elementos por página",
  })
  @ApiQuery({
    name: "status",
    required: false,
    type: String,
    description: "Filtrar por estado",
  })
  @ApiQuery({
    name: "brand",
    required: false,
    type: String,
    description: "Filtrar por marca",
  })
  @ApiResponse({
    status: 200,
    description: "Lista de productos obtenida exitosamente",
    type: [Product],
  })
  async findAll(
    @Query(ValidationPipe) pagination: PaginationDto,
    @Query("status") status?: string,
    @Query("brand") brand?: string,
    @Query("categoryId", new ParseUUIDPipe({ optional: true }))
    categoryId?: string,
    @Query("isPublished") isPublished?: boolean
  ): Promise<PaginatedResponseDto<Product>> {
    const filters: any = {};

    if (status) filters.status = status;
    if (brand) filters.brand = brand;
    if (categoryId) filters.categoryId = categoryId;
    if (isPublished !== undefined) filters.isPublished = isPublished === true;

    return this.productService.findAll(pagination, filters);
  }

  @Get(":id")
  @RequirePermission("products:read")
  @ApiOperation({ summary: "Obtener producto por ID" })
  @ApiParam({
    name: "id",
    type: "string",
    format: "uuid",
    description: "ID del producto",
  })
  @ApiResponse({
    status: 200,
    description: "Producto encontrado",
    type: Product,
  })
  @ApiResponse({
    status: 404,
    description: "Producto no encontrado",
  })
  async findOne(
    @Param("id", ParseUUIDPipe) id: string
  ): Promise<BaseResponseDto<Product>> {
    const product = await this.productService.findById(id);
    return new BaseResponseDto(product, "Producto encontrado");
  }

  @Get("sku/:sku")
  @RequirePermission("products:read")
  @ApiOperation({ summary: "Obtener producto por SKU" })
  @ApiParam({ name: "sku", type: "string", description: "SKU del producto" })
  @ApiResponse({
    status: 200,
    description: "Producto encontrado",
    type: Product,
  })
  @ApiResponse({
    status: 404,
    description: "Producto no encontrado",
  })
  async findBySku(
    @Param("sku") sku: string
  ): Promise<BaseResponseDto<Product>> {
    const product = await this.productService.findBySku(sku);
    return new BaseResponseDto(product, "Producto encontrado");
  }

  @Patch(":id")
  @RequirePermission("products:update")
  @ApiOperation({ summary: "Actualizar producto" })
  @ApiParam({
    name: "id",
    type: "string",
    format: "uuid",
    description: "ID del producto",
  })
  @ApiBody({ type: UpdateProductDto })
  @ApiResponse({
    status: 200,
    description: "Producto actualizado exitosamente",
    type: Product,
  })
  @ApiResponse({
    status: 404,
    description: "Producto no encontrado",
  })
  async update(
    @Param("id", ParseUUIDPipe) id: string,
    @Body(ValidationPipe) updateProductDto: UpdateProductDto,
    @CurrentProvider() providerId: string
  ): Promise<BaseResponseDto<Product>> {
    this.logger.log(`Updating product: ${id} by provider: ${providerId}`);

    const product = await this.productService.update(
      id,
      updateProductDto,
      providerId
    );

    return new BaseResponseDto(product, "Producto actualizado exitosamente");
  }

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequirePermission("products:delete")
  @ApiOperation({ summary: "Eliminar producto" })
  @ApiParam({
    name: "id",
    type: "string",
    format: "uuid",
    description: "ID del producto",
  })
  @ApiResponse({
    status: 204,
    description: "Producto eliminado exitosamente",
  })
  @ApiResponse({
    status: 404,
    description: "Producto no encontrado",
  })
  async remove(
    @Param("id", ParseUUIDPipe) id: string,
    @CurrentProvider() providerId: string
  ): Promise<void> {
    this.logger.log(`Deleting product: ${id} by provider: ${providerId}`);

    await this.productService.delete(id, providerId);
  }

  @Patch("sku/:sku/stock")
  @RequirePermission("products:update")
  @ApiOperation({ summary: "Actualizar stock de producto por SKU" })
  @ApiParam({ name: "sku", type: "string", description: "SKU del producto" })
  @ApiBody({
    schema: {
      type: "object",
      properties: {
        quantity: { type: "number", minimum: 0 },
      },
      required: ["quantity"],
    },
  })
  @ApiResponse({
    status: 200,
    description: "Stock actualizado exitosamente",
    type: Product,
  })
  async updateStock(
    @Param("sku") sku: string,
    @Body("quantity") quantity: number,
    @CurrentProvider() providerId: string
  ): Promise<BaseResponseDto<Product>> {
    this.logger.log(
      `Updating stock for SKU: ${sku} to ${quantity} by provider: ${providerId}`
    );

    const product = await this.productService.updateStock(
      sku,
      quantity,
      providerId
    );

    return new BaseResponseDto(product, "Stock actualizado exitosamente");
  }

  @Post("bulk/stock")
  @RequirePermission("products:update")
  @ApiOperation({ summary: "Actualización masiva de stock" })
  @ApiBody({
    schema: {
      type: "object",
      properties: {
        updates: {
          type: "array",
          items: {
            type: "object",
            properties: {
              sku: { type: "string" },
              quantity: { type: "number", minimum: 0 },
            },
            required: ["sku", "quantity"],
          },
        },
      },
      required: ["updates"],
    },
  })
  @ApiResponse({
    status: 200,
    description: "Actualización masiva de stock completada",
  })
  async bulkUpdateStock(
    @Body("updates") updates: Array<{ sku: string; quantity: number }>,
    @CurrentProvider() providerId: string
  ): Promise<BaseResponseDto<null>> {
    this.logger.log(
      `Bulk updating stock for ${updates.length} products by provider: ${providerId}`
    );

    await this.productService.bulkUpdateStock(updates, providerId);

    return new BaseResponseDto(null, "Actualización masiva completada");
  }
}
```

### 8.2. Controlador de Sincronización

```typescript
// src/modules/sync/controllers/sync.controller.ts
import {
  Controller,
  Get,
  Post,
  Query,
  Param,
  Body,
  UseGuards,
  UseInterceptors,
  ValidationPipe,
  ParseIntPipe,
  Logger,
  HttpCode,
  HttpStatus,
} from "@nestjs/common";
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBearerAuth,
  ApiBody,
} from "@nestjs/swagger";
import { SyncService, SyncJobResult } from "../services/sync.service";
import { ProductService } from "../../products/services/product.service";
import { AdapterFactoryService } from "../../adapters/services/adapter-factory.service";
import { BaseResponseDto, PaginationDto } from "../../../common/dto/base.dto";
import { JwtAuthGuard } from "../../../common/guards/jwt-auth.guard";
import { ProviderPermissionGuard } from "../../../common/guards/provider-permission.guard";
import { LoggingInterceptor } from "../../../common/interceptors/logging.interceptor";
import { CurrentProvider } from "../../../common/decorators/current-provider.decorator";
import { RequirePermission } from "../../../common/decorators/require-permission.decorator";
import { WatermarkInfo, SyncResult } from "../../../common/types/sync.types";
import { Product } from "../../../database/entities/product.entity";

export class ManualSyncDto {
  @ApiProperty({ description: "Tipo de entidad a sincronizar" })
  @IsString()
  @IsIn(["products", "customers", "orders"])
  readonly entityType: string;

  @ApiProperty({
    description: "Marca de agua inicial",
    required: false,
    minimum: 0,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  readonly fromWatermark?: number;

  @ApiProperty({
    description: "Tamaño del lote",
    required: false,
    minimum: 1,
    maximum: 1000,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(1000)
  readonly batchSize?: number;

  @ApiProperty({ description: "Forzar sincronización", required: false })
  @IsOptional()
  @IsBoolean()
  readonly force?: boolean;
}

@ApiTags("Synchronization")
@ApiBearerAuth()
@Controller("sync")
@UseGuards(JwtAuthGuard, ProviderPermissionGuard)
@UseInterceptors(LoggingInterceptor)
export class SyncController {
  private readonly logger = new Logger(SyncController.name);

  constructor(
    private readonly syncService: SyncService,
    private readonly productService: ProductService,
    private readonly adapterFactory: AdapterFactoryService
  ) {}

  @Get("status")
  @RequirePermission("sync:read")
  @ApiOperation({ summary: "Obtener estado de sincronización" })
  @ApiQuery({
    name: "providerId",
    required: false,
    description: "Filtrar por proveedor específico",
  })
  @ApiResponse({
    status: 200,
    description: "Estado de sincronización obtenido exitosamente",
  })
  async getSyncStatus(
    @Query("providerId") providerId?: string,
    @CurrentProvider() currentProvider?: string
  ): Promise<BaseResponseDto<WatermarkInfo[]>> {
    // Si no se especifica providerId, usar el proveedor actual
    const targetProvider = providerId || currentProvider;

    const status = await this.syncService.getSyncStatus(targetProvider);

    return new BaseResponseDto(status, "Estado de sincronización obtenido");
  }

  @Get(":entityType/delta")
  @RequirePermission("sync:read")
  @ApiOperation({ summary: "Obtener cambios incrementales por entidad" })
  @ApiParam({ name: "entityType", enum: ["products", "customers", "orders"] })
  @ApiQuery({
    name: "watermark",
    required: false,
    type: Number,
    description: "Marca de agua inicial",
  })
  @ApiQuery({
    name: "limit",
    required: false,
    type: Number,
    description: "Límite de registros",
  })
  @ApiResponse({
    status: 200,
    description: "Cambios incrementales obtenidos exitosamente",
  })
  async getDelta(
    @Param("entityType") entityType: string,
    @Query("watermark", new ParseIntPipe({ optional: true }))
    watermark: number = 0,
    @Query("limit", new ParseIntPipe({ optional: true })) limit: number = 100,
    @CurrentProvider() providerId: string
  ): Promise<BaseResponseDto<SyncResult<any>>> {
    this.logger.log(
      `Getting delta for ${entityType}, provider: ${providerId}, watermark: ${watermark}`
    );

    // Validar entityType
    if (!["products", "customers", "orders"].includes(entityType)) {
      throw new Error(`Unsupported entity type: ${entityType}`);
    }

    // Validar límite
    if (limit > 1000) {
      limit = 1000;
    }

    let result: SyncResult<any>;

    switch (entityType) {
      case "products":
        const { products, nextWatermark, hasMore } =
          await this.productService.getProductsForSync(
            providerId,
            watermark,
            limit
          );

        // Transformar productos usando el adaptador
        const adapter = await this.adapterFactory.getAdapter(providerId);
        const transformedProducts = await Promise.all(
          products.map((product) =>
            adapter.transformProductForProvider(product)
          )
        );

        result = {
          data: transformedProducts,
          nextWatermark,
          hasMore,
          processedCount: products.length,
          errors: [],
        };
        break;

      default:
        throw new Error(`Entity type ${entityType} not implemented yet`);
    }

    return new BaseResponseDto(result, "Cambios incrementales obtenidos");
  }

  @Post("manual")
  @HttpCode(HttpStatus.ACCEPTED)
  @RequirePermission("sync:execute")
  @ApiOperation({ summary: "Ejecutar sincronización manual" })
  @ApiBody({ type: ManualSyncDto })
  @ApiResponse({
    status: 202,
    description: "Sincronización manual iniciada",
  })
  async manualSync(
    @Body(ValidationPipe) manualSyncDto: ManualSyncDto,
    @CurrentProvider() providerId: string
  ): Promise<BaseResponseDto<{ jobId: string }>> {
    this.logger.log(
      `Manual sync requested for ${providerId}-${manualSyncDto.entityType}`
    );

    const result = await this.syncService.manualSync(
      providerId,
      manualSyncDto.entityType,
      {
        fromWatermark: manualSyncDto.fromWatermark,
        batchSize: manualSyncDto.batchSize,
        force: manualSyncDto.force,
      }
    );

    return new BaseResponseDto(
      { jobId: result.jobId },
      "Sincronización manual iniciada"
    );
  }

  @Post(":entityType/pause")
  @HttpCode(HttpStatus.OK)
  @RequirePermission("sync:control")
  @ApiOperation({ summary: "Pausar sincronización para una entidad" })
  @ApiParam({ name: "entityType", enum: ["products", "customers", "orders"] })
  @ApiResponse({
    status: 200,
    description: "Sincronización pausada exitosamente",
  })
  async pauseSync(
    @Param("entityType") entityType: string,
    @CurrentProvider() providerId: string
  ): Promise<BaseResponseDto<null>> {
    this.logger.log(`Pausing sync for ${providerId}-${entityType}`);

    await this.syncService.pauseSync(providerId, entityType);

    return new BaseResponseDto(null, "Sincronización pausada");
  }

  @Post(":entityType/resume")
  @HttpCode(HttpStatus.OK)
  @RequirePermission("sync:control")
  @ApiOperation({ summary: "Reanudar sincronización para una entidad" })
  @ApiParam({ name: "entityType", enum: ["products", "customers", "orders"] })
  @ApiResponse({
    status: 200,
    description: "Sincronización reanudada exitosamente",
  })
  async resumeSync(
    @Param("entityType") entityType: string,
    @CurrentProvider() providerId: string
  ): Promise<BaseResponseDto<null>> {
    this.logger.log(`Resuming sync for ${providerId}-${entityType}`);

    await this.syncService.resumeSync(providerId, entityType);

    return new BaseResponseDto(null, "Sincronización reanudada");
  }

  @Get("jobs/recent")
  @RequirePermission("sync:read")
  @ApiOperation({ summary: "Obtener trabajos de sincronización recientes" })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiResponse({
    status: 200,
    description: "Trabajos recientes obtenidos exitosamente",
  })
  async getRecentJobs(
    @Query(ValidationPipe) pagination: PaginationDto,
    @CurrentProvider() providerId: string
  ): Promise<BaseResponseDto<SyncJobResult[]>> {
    // TODO: Implementar repositorio para trabajos de sincronización
    // Por ahora retornamos lista vacía
    const jobs: SyncJobResult[] = [];

    return new BaseResponseDto(jobs, "Trabajos recientes obtenidos");
  }
}
```

### 8.3. Controlador de Webhooks

```typescript
// src/modules/webhooks/controllers/webhook.controller.ts
import {
  Controller,
  Post,
  Body,
  Headers,
  Param,
  UseGuards,
  UseInterceptors,
  Logger,
  HttpCode,
  HttpStatus,
  RawBodyRequest,
  Req,
} from "@nestjs/common";
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiHeader,
} from "@nestjs/swagger";
import { Request } from "express";
import { WebhookService } from "../services/webhook.service";
import { WebhookValidationGuard } from "../../../common/guards/webhook-validation.guard";
import { LoggingInterceptor } from "../../../common/interceptors/logging.interceptor";
import { BaseResponseDto } from "../../../common/dto/base.dto";

@ApiTags("Webhooks")
@Controller("webhooks")
@UseInterceptors(LoggingInterceptor)
export class WebhookController {
  private readonly logger = new Logger(WebhookController.name);

  constructor(private readonly webhookService: WebhookService) {}

  @Post("vtex/order-created")
  @HttpCode(HttpStatus.OK)
  @UseGuards(WebhookValidationGuard)
  @ApiOperation({ summary: "Webhook para pedidos creados en VTEX" })
  @ApiHeader({
    name: "x-vtex-signature",
    description: "Firma HMAC del webhook",
  })
  @ApiHeader({ name: "x-vtex-event-type", description: "Tipo de evento VTEX" })
  @ApiResponse({
    status: 200,
    description: "Webhook procesado exitosamente",
  })
  @ApiResponse({
    status: 401,
    description: "Firma del webhook inválida",
  })
  async vtexOrderCreated(
    @Req() req: RawBodyRequest<Request>,
    @Headers("x-vtex-signature") signature: string,
    @Headers("x-vtex-event-type") eventType: string,
    @Body() payload: any
  ): Promise<BaseResponseDto<{ received: boolean; orderId: string }>> {
    this.logger.log(`Received VTEX webhook: ${eventType}`);

    const result = await this.webhookService.processVtexWebhook(
      "order-created",
      payload,
      signature,
      req.rawBody
    );

    return new BaseResponseDto(
      { received: true, orderId: result.orderId },
      "Webhook procesado exitosamente"
    );
  }

  @Post("vtex/order-updated")
  @HttpCode(HttpStatus.OK)
  @UseGuards(WebhookValidationGuard)
  @ApiOperation({ summary: "Webhook para pedidos actualizados en VTEX" })
  @ApiHeader({
    name: "x-vtex-signature",
    description: "Firma HMAC del webhook",
  })
  @ApiResponse({
    status: 200,
    description: "Webhook procesado exitosamente",
  })
  async vtexOrderUpdated(
    @Req() req: RawBodyRequest<Request>,
    @Headers("x-vtex-signature") signature: string,
    @Body() payload: any
  ): Promise<BaseResponseDto<{ received: boolean; orderId: string }>> {
    this.logger.log("Received VTEX order updated webhook");

    const result = await this.webhookService.processVtexWebhook(
      "order-updated",
      payload,
      signature,
      req.rawBody
    );

    return new BaseResponseDto(
      { received: true, orderId: result.orderId },
      "Webhook procesado exitosamente"
    );
  }

  @Post("shopify/orders/create")
  @HttpCode(HttpStatus.OK)
  @UseGuards(WebhookValidationGuard)
  @ApiOperation({ summary: "Webhook para pedidos creados en Shopify" })
  @ApiHeader({
    name: "x-shopify-hmac-sha256",
    description: "Firma HMAC del webhook",
  })
  @ApiHeader({ name: "x-shopify-topic", description: "Tópico del webhook" })
  @ApiResponse({
    status: 200,
    description: "Webhook procesado exitosamente",
  })
  async shopifyOrderCreate(
    @Req() req: RawBodyRequest<Request>,
    @Headers("x-shopify-hmac-sha256") signature: string,
    @Headers("x-shopify-topic") topic: string,
    @Body() payload: any
  ): Promise<BaseResponseDto<{ received: boolean; orderId: string }>> {
    this.logger.log(`Received Shopify webhook: ${topic}`);

    const result = await this.webhookService.processShopifyWebhook(
      "orders/create",
      payload,
      signature,
      req.rawBody
    );

    return new BaseResponseDto(
      { received: true, orderId: result.orderId },
      "Webhook procesado exitosamente"
    );
  }

  @Post("shopify/orders/updated")
  @HttpCode(HttpStatus.OK)
  @UseGuards(WebhookValidationGuard)
  @ApiOperation({ summary: "Webhook para pedidos actualizados en Shopify" })
  @ApiHeader({
    name: "x-shopify-hmac-sha256",
    description: "Firma HMAC del webhook",
  })
  @ApiResponse({
    status: 200,
    description: "Webhook procesado exitosamente",
  })
  async shopifyOrderUpdated(
    @Req() req: RawBodyRequest<Request>,
    @Headers("x-shopify-hmac-sha256") signature: string,
    @Body() payload: any
  ): Promise<BaseResponseDto<{ received: boolean; orderId: string }>> {
    this.logger.log("Received Shopify order updated webhook");

    const result = await this.webhookService.processShopifyWebhook(
      "orders/updated",
      payload,
      signature,
      req.rawBody
    );

    return new BaseResponseDto(
      { received: true, orderId: result.orderId },
      "Webhook procesado exitosamente"
    );
  }

  @Post(":providerId/:eventType")
  @HttpCode(HttpStatus.OK)
  @UseGuards(WebhookValidationGuard)
  @ApiOperation({ summary: "Webhook genérico para cualquier proveedor" })
  @ApiParam({ name: "providerId", description: "ID del proveedor" })
  @ApiParam({ name: "eventType", description: "Tipo de evento" })
  @ApiResponse({
    status: 200,
    description: "Webhook procesado exitosamente",
  })
  async genericWebhook(
    @Param("providerId") providerId: string,
    @Param("eventType") eventType: string,
    @Req() req: RawBodyRequest<Request>,
    @Headers() headers: Record<string, string>,
    @Body() payload: any
  ): Promise<BaseResponseDto<{ received: boolean; processedAt: string }>> {
    this.logger.log(`Received webhook from ${providerId}: ${eventType}`);

    const result = await this.webhookService.processGenericWebhook(
      providerId,
      eventType,
      payload,
      headers,
      req.rawBody
    );

    return new BaseResponseDto(
      {
        received: true,
        processedAt: new Date().toISOString(),
      },
      `Webhook ${eventType} procesado exitosamente`
    );
  }
}
```

## 10. Sistema de Adaptadores

### 9.1. Interfaces Base de Adaptadores

```typescript
// src/adapters/base/base-adapter.interface.ts
import { Product } from "../../database/entities/product.entity";

export interface ProductTransformResult<T = any> {
  readonly transformedData: T;
  readonly validationErrors: string[];
  readonly warnings: string[];
}

export interface WebhookProcessResult {
  readonly success: boolean;
  readonly orderId: string;
  readonly processedData: any;
  readonly errors: string[];
}

export interface IBaseAdapter<TProduct = any, TOrder = any> {
  readonly providerId: string;
  readonly providerName: string;
  readonly version: string;

  // Transformaciones de productos
  transformProductForProvider(
    product: Product
  ): Promise<ProductTransformResult<TProduct>>;
  transformProductFromProvider(
    providerProduct: TProduct
  ): Promise<ProductTransformResult<Product>>;

  // Transformaciones de pedidos
  transformOrderFromProvider(providerOrder: TOrder): Promise<any>;

  // Validaciones
  validateProductData(data: TProduct): Promise<string[]>;
  validateOrderData(data: TOrder): Promise<string[]>;

  // Webhook processing
  processWebhook(
    eventType: string,
    payload: any,
    signature: string,
    rawBody: Buffer
  ): Promise<WebhookProcessResult>;

  // Health check
  checkHealth(): Promise<{ healthy: boolean; message?: string }>;
}
```

### 9.2. Adaptador Base Abstracto

```typescript
// src/adapters/base/base-adapter.abstract.ts
import { Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import {
  IBaseAdapter,
  ProductTransformResult,
  WebhookProcessResult,
} from "./base-adapter.interface";
import { Product } from "../../database/entities/product.entity";
import { ProviderConfig } from "../../config/providers.config";

export abstract class BaseAdapter<TProduct = any, TOrder = any>
  implements IBaseAdapter<TProduct, TOrder>
{
  protected readonly logger = new Logger(this.constructor.name);
  protected readonly config: ProviderConfig;

  constructor(
    public readonly providerId: string,
    public readonly providerName: string,
    public readonly version: string,
    protected readonly configService: ConfigService
  ) {
    this.config = this.configService.get(
      `providers.${providerId}`
    ) as ProviderConfig;
    if (!this.config) {
      throw new Error(`Configuration not found for provider: ${providerId}`);
    }
  }

  abstract transformProductForProvider(
    product: Product
  ): Promise<ProductTransformResult<TProduct>>;
  abstract transformProductFromProvider(
    providerProduct: TProduct
  ): Promise<ProductTransformResult<Product>>;
  abstract transformOrderFromProvider(providerOrder: TOrder): Promise<any>;
  abstract validateProductData(data: TProduct): Promise<string[]>;
  abstract validateOrderData(data: TOrder): Promise<string[]>;
  abstract processWebhook(
    eventType: string,
    payload: any,
    signature: string,
    rawBody: Buffer
  ): Promise<WebhookProcessResult>;

  async checkHealth(): Promise<{ healthy: boolean; message?: string }> {
    try {
      // Implementación básica de health check
      // Los adaptadores específicos pueden sobrescribir este método
      return {
        healthy: true,
        message: `${this.providerName} adapter is healthy`,
      };
    } catch (error) {
      this.logger.error(`Health check failed for ${this.providerId}:`, error);
      return { healthy: false, message: error.message };
    }
  }

  protected validateSignature(
    payload: any,
    signature: string,
    secret: string,
    method: "sha256" | "sha256-base64" = "sha256"
  ): boolean {
    const crypto = require("crypto");
    let expectedSignature: string;

    if (method === "sha256-base64") {
      expectedSignature = crypto
        .createHmac("sha256", secret)
        .update(JSON.stringify(payload))
        .digest("base64");
    } else {
      expectedSignature = crypto
        .createHmac("sha256", secret)
        .update(JSON.stringify(payload))
        .digest("hex");
    }

    return (
      signature === expectedSignature ||
      signature === `sha256=${expectedSignature}`
    );
  }

  protected extractFieldSafely<T>(obj: any, path: string, defaultValue: T): T {
    const keys = path.split(".");
    let current = obj;

    for (const key of keys) {
      if (current == null || typeof current !== "object") {
        return defaultValue;
      }
      current = current[key];
    }

    return current !== undefined ? current : defaultValue;
  }

  protected createValidationError(field: string, message: string): string {
    return `${field}: ${message}`;
  }

  protected createTransformResult<T>(
    data: T,
    errors: string[] = [],
    warnings: string[] = []
  ): ProductTransformResult<T> {
    return {
      transformedData: data,
      validationErrors: errors,
      warnings,
    };
  }
}
```

### 9.3. Adaptador VTEX

```typescript
// src/adapters/vtex/vtex.adapter.ts
import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { BaseAdapter } from "../base/base-adapter.abstract";
import {
  ProductTransformResult,
  WebhookProcessResult,
} from "../base/base-adapter.interface";
import { Product } from "../../database/entities/product.entity";
import { VtexProduct, VtexOrder, VtexWebhookPayload } from "./vtex.types";

@Injectable()
export class VtexAdapter extends BaseAdapter<VtexProduct, VtexOrder> {
  constructor(configService: ConfigService) {
    super("vtex", "VTEX", "1.0.0", configService);
  }

  async transformProductForProvider(
    product: Product
  ): Promise<ProductTransformResult<VtexProduct>> {
    try {
      const errors: string[] = [];
      const warnings: string[] = [];

      // Validaciones específicas de VTEX
      if (!product.sku) {
        errors.push(
          this.createValidationError("sku", "SKU is required for VTEX")
        );
      }

      if (!product.name) {
        errors.push(
          this.createValidationError(
            "name",
            "Product name is required for VTEX"
          )
        );
      }

      if (product.basePrice <= 0) {
        errors.push(
          this.createValidationError(
            "basePrice",
            "Price must be greater than 0"
          )
        );
      }

      // Transformar a formato VTEX
      const vtexProduct: VtexProduct = {
        ProductId: product.sku,
        ProductName: product.name,
        Description: product.description || "",
        BrandName: product.brand || "Unknown",
        CategoryId: product.categoryId || null,
        IsActive: product.status === "active",
        MetaTagDescription: product.metaDescription || "",
        Items: [
          {
            ItemId: product.sku,
            Name: product.name,
            IsActive: product.status === "active",
            sellers: [
              {
                sellerId: "1",
                commertialOffer: {
                  Price: product.basePrice,
                  ListPrice: product.salePrice || product.basePrice,
                  AvailableQuantity: product.stockQuantity,
                  IsAvailable: product.isAvailable(),
                },
              },
            ],
          },
        ],
        Specifications: this.buildVtexSpecifications(product),
      };

      // Advertencias para campos opcionales
      if (!product.brand) {
        warnings.push("Brand not specified, using default");
      }

      if (!product.description) {
        warnings.push("Description not provided");
      }

      return this.createTransformResult(vtexProduct, errors, warnings);
    } catch (error) {
      this.logger.error(
        `Error transforming product for VTEX: ${error.message}`
      );
      return this.createTransformResult({} as VtexProduct, [
        `Transformation error: ${error.message}`,
      ]);
    }
  }

  async transformProductFromProvider(
    vtexProduct: VtexProduct
  ): Promise<ProductTransformResult<Partial<Product>>> {
    try {
      const errors: string[] = [];
      const warnings: string[] = [];

      // Validar datos requeridos
      if (!vtexProduct.ProductId) {
        errors.push(
          this.createValidationError("ProductId", "ProductId is required")
        );
      }

      if (!vtexProduct.ProductName) {
        errors.push(
          this.createValidationError("ProductName", "ProductName is required")
        );
      }

      // Extraer datos del primer item y seller
      const firstItem = vtexProduct.Items?.[0];
      const firstSeller = firstItem?.sellers?.[0];
      const commercialOffer = firstSeller?.commertialOffer;

      if (!commercialOffer) {
        errors.push(
          this.createValidationError(
            "Items",
            "Valid commercial offer is required"
          )
        );
      }

      const product: Partial<Product> = {
        sku: vtexProduct.ProductId,
        name: vtexProduct.ProductName,
        description: vtexProduct.Description || undefined,
        brand: vtexProduct.BrandName || undefined,
        categoryId: vtexProduct.CategoryId || undefined,
        basePrice: commercialOffer?.Price || 0,
        salePrice:
          commercialOffer?.ListPrice !== commercialOffer?.Price
            ? commercialOffer?.ListPrice
            : undefined,
        stockQuantity: commercialOffer?.AvailableQuantity || 0,
        status: vtexProduct.IsActive ? "active" : "inactive",
        isPublished: vtexProduct.IsActive,
        metaDescription: vtexProduct.MetaTagDescription || undefined,
        providerData: {
          vtex: vtexProduct,
        },
      };

      return this.createTransformResult(product, errors, warnings);
    } catch (error) {
      this.logger.error(
        `Error transforming product from VTEX: ${error.message}`
      );
      return this.createTransformResult({} as Partial<Product>, [
        `Transformation error: ${error.message}`,
      ]);
    }
  }

  async transformOrderFromProvider(vtexOrder: VtexOrder): Promise<any> {
    try {
      const orderData = {
        id: vtexOrder.orderId,
        externalOrderId: vtexOrder.orderId,
        providerId: "vtex",
        status: this.mapVtexOrderStatus(vtexOrder.status),
        totalAmount: vtexOrder.totals?.total ? vtexOrder.totals.total / 100 : 0, // VTEX en centavos
        currency: vtexOrder.storePreferencesData?.currencyCode || "USD",
        orderDate: new Date(vtexOrder.creationDate),

        customerData: {
          id: vtexOrder.clientProfileData?.userProfileId,
          email: vtexOrder.clientProfileData?.email,
          firstName: vtexOrder.clientProfileData?.firstName,
          lastName: vtexOrder.clientProfileData?.lastName,
          document: vtexOrder.clientProfileData?.document,
        },

        shippingAddress: vtexOrder.shippingData?.address
          ? {
              street: vtexOrder.shippingData.address.street,
              city: vtexOrder.shippingData.address.city,
              state: vtexOrder.shippingData.address.state,
              postalCode: vtexOrder.shippingData.address.postalCode,
              country: vtexOrder.shippingData.address.country,
            }
          : null,

        items:
          vtexOrder.items?.map((item) => ({
            sku: item.refId,
            productName: item.name,
            quantity: item.quantity,
            unitPrice: item.price / 100, // VTEX en centavos
            totalPrice: (item.quantity * item.price) / 100,
          })) || [],

        providerData: {
          vtex: vtexOrder,
        },
      };

      return orderData;
    } catch (error) {
      this.logger.error(`Error transforming order from VTEX: ${error.message}`);
      throw error;
    }
  }

  async validateProductData(data: VtexProduct): Promise<string[]> {
    const errors: string[] = [];

    if (!data.ProductId || data.ProductId.trim() === "") {
      errors.push("ProductId is required");
    }

    if (!data.ProductName || data.ProductName.trim() === "") {
      errors.push("ProductName is required");
    }

    if (!data.Items || data.Items.length === 0) {
      errors.push("At least one item is required");
    } else {
      const firstItem = data.Items[0];
      if (!firstItem.sellers || firstItem.sellers.length === 0) {
        errors.push("At least one seller is required for the first item");
      } else {
        const commercialOffer = firstItem.sellers[0].commertialOffer;
        if (!commercialOffer || commercialOffer.Price <= 0) {
          errors.push("Valid price is required");
        }
      }
    }

    return errors;
  }

  async validateOrderData(data: VtexOrder): Promise<string[]> {
    const errors: string[] = [];

    if (!data.orderId) {
      errors.push("orderId is required");
    }

    if (!data.clientProfileData?.email) {
      errors.push("Customer email is required");
    }

    if (!data.items || data.items.length === 0) {
      errors.push("Order must have at least one item");
    }

    return errors;
  }

  async processWebhook(
    eventType: string,
    payload: VtexWebhookPayload,
    signature: string,
    rawBody: Buffer
  ): Promise<WebhookProcessResult> {
    try {
      // Validar firma del webhook
      const isValidSignature = this.validateSignature(
        payload,
        signature,
        this.config.webhookSecret
      );

      if (!isValidSignature) {
        throw new Error("Invalid webhook signature");
      }

      let result: WebhookProcessResult;

      switch (eventType) {
        case "order-created":
        case "order-updated":
          result = await this.processOrderWebhook(payload as VtexOrder);
          break;

        default:
          throw new Error(`Unsupported webhook event type: ${eventType}`);
      }

      this.logger.log(`VTEX webhook processed successfully: ${eventType}`);
      return result;
    } catch (error) {
      this.logger.error(`Error processing VTEX webhook: ${error.message}`);
      return {
        success: false,
        orderId: "",
        processedData: null,
        errors: [error.message],
      };
    }
  }

  private async processOrderWebhook(
    order: VtexOrder
  ): Promise<WebhookProcessResult> {
    try {
      const transformedOrder = await this.transformOrderFromProvider(order);
      const validationErrors = await this.validateOrderData(order);

      if (validationErrors.length > 0) {
        return {
          success: false,
          orderId: order.orderId,
          processedData: null,
          errors: validationErrors,
        };
      }

      return {
        success: true,
        orderId: order.orderId,
        processedData: transformedOrder,
        errors: [],
      };
    } catch (error) {
      return {
        success: false,
        orderId: order.orderId || "unknown",
        processedData: null,
        errors: [error.message],
      };
    }
  }

  private buildVtexSpecifications(
    product: Product
  ): Array<{ Name: string; Value: string }> {
    const specifications: Array<{ Name: string; Value: string }> = [];

    if (product.brand) {
      specifications.push({ Name: "Brand", Value: product.brand });
    }

    if (product.tags?.length) {
      specifications.push({ Name: "Tags", Value: product.tags.join(", ") });
    }

    // Agregar especificaciones desde providerData si existen
    const vtexData = product.providerData?.vtex;
    if (vtexData?.specifications) {
      specifications.push(...vtexData.specifications);
    }

    return specifications;
  }

  private mapVtexOrderStatus(status: string): string {
    const statusMap: Record<string, string> = {
      "order-completed": "completed",
      handling: "processing",
      "ready-for-handling": "pending",
      "payment-pending": "payment_pending",
      canceled: "cancelled",
    };

    return statusMap[status] || "unknown";
  }
}
```

### 9.4. Tipos VTEX

```typescript
// src/adapters/vtex/vtex.types.ts
export interface VtexProduct {
  readonly ProductId: string;
  readonly ProductName: string;
  readonly Description: string;
  readonly BrandName: string;
  readonly CategoryId: string | null;
  readonly IsActive: boolean;
  readonly MetaTagDescription: string;
  readonly Items: VtexItem[];
  readonly Specifications: VtexSpecification[];
}

export interface VtexItem {
  readonly ItemId: string;
  readonly Name: string;
  readonly IsActive: boolean;
  readonly sellers: VtexSeller[];
}

export interface VtexSeller {
  readonly sellerId: string;
  readonly commertialOffer: VtexCommercialOffer;
}

export interface VtexCommercialOffer {
  readonly Price: number;
  readonly ListPrice: number;
  readonly AvailableQuantity: number;
  readonly IsAvailable: boolean;
}

export interface VtexSpecification {
  readonly Name: string;
  readonly Value: string;
}

export interface VtexOrder {
  readonly orderId: string;
  readonly status: string;
  readonly creationDate: string;
  readonly clientProfileData: VtexClientProfile;
  readonly shippingData: VtexShippingData;
  readonly items: VtexOrderItem[];
  readonly totals: VtexOrderTotals;
  readonly storePreferencesData: VtexStorePreferences;
}

export interface VtexClientProfile {
  readonly userProfileId: string;
  readonly email: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly document: string;
}

export interface VtexShippingData {
  readonly address: VtexAddress;
}

export interface VtexAddress {
  readonly street: string;
  readonly city: string;
  readonly state: string;
  readonly postalCode: string;
  readonly country: string;
}

export interface VtexOrderItem {
  readonly refId: string;
  readonly name: string;
  readonly quantity: number;
  readonly price: number; // En centavos
}

export interface VtexOrderTotals {
  readonly total: number; // En centavos
}

export interface VtexStorePreferences {
  readonly currencyCode: string;
}

export type VtexWebhookPayload = VtexOrder | VtexProduct | Record<string, any>;
```

### 9.5. Adaptador Shopify

```typescript
// src/adapters/shopify/shopify.adapter.ts
import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { BaseAdapter } from "../base/base-adapter.abstract";
import {
  ProductTransformResult,
  WebhookProcessResult,
} from "../base/base-adapter.interface";
import { Product } from "../../database/entities/product.entity";
import {
  ShopifyProduct,
  ShopifyOrder,
  ShopifyWebhookPayload,
} from "./shopify.types";

@Injectable()
export class ShopifyAdapter extends BaseAdapter<ShopifyProduct, ShopifyOrder> {
  constructor(configService: ConfigService) {
    super("shopify", "Shopify", "1.0.0", configService);
  }

  async transformProductForProvider(
    product: Product
  ): Promise<ProductTransformResult<ShopifyProduct>> {
    try {
      const errors: string[] = [];
      const warnings: string[] = [];

      // Validaciones específicas de Shopify
      if (!product.sku) {
        errors.push(
          this.createValidationError("sku", "SKU is required for Shopify")
        );
      }

      if (!product.name) {
        errors.push(
          this.createValidationError(
            "name",
            "Product title is required for Shopify"
          )
        );
      }

      // Transformar a formato Shopify
      const shopifyProduct: ShopifyProduct = {
        id: parseInt(product.id, 10) || 0, // Shopify usa IDs numéricos
        title: product.name,
        body_html: product.description || "",
        vendor: product.brand || "Unknown",
        product_type: this.extractFieldSafely(
          product.providerData,
          "shopify.product_type",
          ""
        ),
        status: this.mapProductStatus(product.status),
        tags: product.tags?.join(",") || "",
        variants: [
          {
            id: parseInt(product.id, 10) || 0,
            sku: product.sku,
            title: "Default Title",
            price: product.basePrice.toFixed(2),
            compare_at_price: product.salePrice?.toFixed(2) || null,
            inventory_quantity: product.stockQuantity,
            inventory_management: "shopify",
            inventory_policy: "deny",
            fulfillment_service: "manual",
            requires_shipping: true,
            taxable: true,
            weight: 0,
            weight_unit: "kg",
          },
        ],
        options: [
          {
            id: 1,
            name: "Title",
            position: 1,
            values: ["Default Title"],
          },
        ],
        images: [],
        created_at: product.createdAt.toISOString(),
        updated_at: product.updatedAt.toISOString(),
      };

      if (!product.brand) {
        warnings.push("Vendor not specified, using default");
      }

      return this.createTransformResult(shopifyProduct, errors, warnings);
    } catch (error) {
      this.logger.error(
        `Error transforming product for Shopify: ${error.message}`
      );
      return this.createTransformResult({} as ShopifyProduct, [
        `Transformation error: ${error.message}`,
      ]);
    }
  }

  async transformProductFromProvider(
    shopifyProduct: ShopifyProduct
  ): Promise<ProductTransformResult<Partial<Product>>> {
    try {
      const errors: string[] = [];
      const warnings: string[] = [];

      if (!shopifyProduct.title) {
        errors.push(
          this.createValidationError("title", "Product title is required")
        );
      }

      // Usar la primera variante para datos principales
      const firstVariant = shopifyProduct.variants?.[0];
      if (!firstVariant) {
        errors.push(
          this.createValidationError(
            "variants",
            "At least one variant is required"
          )
        );
      }

      const product: Partial<Product> = {
        sku: firstVariant?.sku || `shopify-${shopifyProduct.id}`,
        name: shopifyProduct.title,
        description: shopifyProduct.body_html || undefined,
        brand: shopifyProduct.vendor || undefined,
        basePrice: parseFloat(firstVariant?.price || "0"),
        salePrice: firstVariant?.compare_at_price
          ? parseFloat(firstVariant.compare_at_price)
          : undefined,
        stockQuantity: firstVariant?.inventory_quantity || 0,
        status: this.mapShopifyStatus(shopifyProduct.status),
        isPublished: shopifyProduct.status === "active",
        tags: shopifyProduct.tags
          ? shopifyProduct.tags.split(",").map((tag) => tag.trim())
          : [],
        providerData: {
          shopify: shopifyProduct,
        },
      };

      return this.createTransformResult(product, errors, warnings);
    } catch (error) {
      this.logger.error(
        `Error transforming product from Shopify: ${error.message}`
      );
      return this.createTransformResult({} as Partial<Product>, [
        `Transformation error: ${error.message}`,
      ]);
    }
  }

  async transformOrderFromProvider(shopifyOrder: ShopifyOrder): Promise<any> {
    try {
      const orderData = {
        id: shopifyOrder.id.toString(),
        externalOrderId:
          shopifyOrder.order_number?.toString() || shopifyOrder.id.toString(),
        providerId: "shopify",
        status: this.mapShopifyOrderStatus(
          shopifyOrder.financial_status,
          shopifyOrder.fulfillment_status
        ),
        totalAmount: parseFloat(shopifyOrder.total_price),
        currency: shopifyOrder.currency,
        orderDate: new Date(shopifyOrder.created_at),

        customerData: shopifyOrder.customer
          ? {
              id: shopifyOrder.customer.id.toString(),
              email: shopifyOrder.customer.email,
              firstName: shopifyOrder.customer.first_name,
              lastName: shopifyOrder.customer.last_name,
            }
          : null,

        shippingAddress: shopifyOrder.shipping_address
          ? {
              street:
                `${shopifyOrder.shipping_address.address1} ${shopifyOrder.shipping_address.address2}`.trim(),
              city: shopifyOrder.shipping_address.city,
              state: shopifyOrder.shipping_address.province,
              postalCode: shopifyOrder.shipping_address.zip,
              country: shopifyOrder.shipping_address.country,
            }
          : null,

        items:
          shopifyOrder.line_items?.map((item) => ({
            sku: item.sku,
            productName: item.name,
            quantity: item.quantity,
            unitPrice: parseFloat(item.price),
            totalPrice: parseFloat(item.price) * item.quantity,
          })) || [],

        providerData: {
          shopify: shopifyOrder,
        },
      };

      return orderData;
    } catch (error) {
      this.logger.error(
        `Error transforming order from Shopify: ${error.message}`
      );
      throw error;
    }
  }

  async validateProductData(data: ShopifyProduct): Promise<string[]> {
    const errors: string[] = [];

    if (!data.title || data.title.trim() === "") {
      errors.push("Product title is required");
    }

    if (!data.variants || data.variants.length === 0) {
      errors.push("At least one variant is required");
    } else {
      const firstVariant = data.variants[0];
      if (!firstVariant.price || parseFloat(firstVariant.price) <= 0) {
        errors.push("Valid price is required for the first variant");
      }
    }

    return errors;
  }

  async validateOrderData(data: ShopifyOrder): Promise<string[]> {
    const errors: string[] = [];

    if (!data.id) {
      errors.push("Order ID is required");
    }

    if (!data.customer?.email) {
      errors.push("Customer email is required");
    }

    if (!data.line_items || data.line_items.length === 0) {
      errors.push("Order must have at least one line item");
    }

    return errors;
  }

  async processWebhook(
    eventType: string,
    payload: ShopifyWebhookPayload,
    signature: string,
    rawBody: Buffer
  ): Promise<WebhookProcessResult> {
    try {
      // Validar firma del webhook (Shopify usa base64)
      const isValidSignature = this.validateSignature(
        payload,
        signature,
        this.config.webhookSecret,
        "sha256-base64"
      );

      if (!isValidSignature) {
        throw new Error("Invalid webhook signature");
      }

      let result: WebhookProcessResult;

      switch (eventType) {
        case "orders/create":
        case "orders/updated":
          result = await this.processOrderWebhook(payload as ShopifyOrder);
          break;

        default:
          throw new Error(`Unsupported webhook event type: ${eventType}`);
      }

      this.logger.log(`Shopify webhook processed successfully: ${eventType}`);
      return result;
    } catch (error) {
      this.logger.error(`Error processing Shopify webhook: ${error.message}`);
      return {
        success: false,
        orderId: "",
        processedData: null,
        errors: [error.message],
      };
    }
  }

  private async processOrderWebhook(
    order: ShopifyOrder
  ): Promise<WebhookProcessResult> {
    try {
      const transformedOrder = await this.transformOrderFromProvider(order);
      const validationErrors = await this.validateOrderData(order);

      if (validationErrors.length > 0) {
        return {
          success: false,
          orderId: order.id.toString(),
          processedData: null,
          errors: validationErrors,
        };
      }

      return {
        success: true,
        orderId: order.id.toString(),
        processedData: transformedOrder,
        errors: [],
      };
    } catch (error) {
      return {
        success: false,
        orderId: order.id?.toString() || "unknown",
        processedData: null,
        errors: [error.message],
      };
    }
  }

  private mapProductStatus(status: string): "active" | "archived" | "draft" {
    switch (status) {
      case "active":
        return "active";
      case "inactive":
        return "archived";
      default:
        return "draft";
    }
  }

  private mapShopifyStatus(status: string): "active" | "inactive" | "draft" {
    switch (status) {
      case "active":
        return "active";
      case "archived":
        return "inactive";
      default:
        return "draft";
    }
  }

  private mapShopifyOrderStatus(
    financialStatus: string,
    fulfillmentStatus?: string
  ): string {
    if (fulfillmentStatus === "fulfilled") {
      return "completed";
    }

    switch (financialStatus) {
      case "paid":
        return "processing";
      case "pending":
        return "payment_pending";
      case "refunded":
        return "refunded";
      case "voided":
        return "cancelled";
      default:
        return "pending";
    }
  }
}
```

### 9.6. Tipos Shopify

```typescript
// src/adapters/shopify/shopify.types.ts
export interface ShopifyProduct {
  readonly id: number;
  readonly title: string;
  readonly body_html: string;
  readonly vendor: string;
  readonly product_type: string;
  readonly status: "active" | "archived" | "draft";
  readonly tags: string;
  readonly variants: ShopifyVariant[];
  readonly options: ShopifyOption[];
  readonly images: ShopifyImage[];
  readonly created_at: string;
  readonly updated_at: string;
}

export interface ShopifyVariant {
  readonly id: number;
  readonly sku: string;
  readonly title: string;
  readonly price: string;
  readonly compare_at_price: string | null;
  readonly inventory_quantity: number;
  readonly inventory_management: string;
  readonly inventory_policy: string;
  readonly fulfillment_service: string;
  readonly requires_shipping: boolean;
  readonly taxable: boolean;
  readonly weight: number;
  readonly weight_unit: string;
}

export interface ShopifyOption {
  readonly id: number;
  readonly name: string;
  readonly position: number;
  readonly values: string[];
}

export interface ShopifyImage {
  readonly id: number;
  readonly src: string;
  readonly alt: string;
  readonly position: number;
}

export interface ShopifyOrder {
  readonly id: number;
  readonly order_number: number;
  readonly name: string;
  readonly email: string;
  readonly created_at: string;
  readonly updated_at: string;
  readonly total_price: string;
  readonly subtotal_price: string;
  readonly total_tax: string;
  readonly currency: string;
  readonly financial_status: string;
  readonly fulfillment_status?: string;
  readonly customer: ShopifyCustomer;
  readonly shipping_address: ShopifyAddress;
  readonly billing_address: ShopifyAddress;
  readonly line_items: ShopifyLineItem[];
}

export interface ShopifyCustomer {
  readonly id: number;
  readonly email: string;
  readonly first_name: string;
  readonly last_name: string;
  readonly phone: string;
}

export interface ShopifyAddress {
  readonly address1: string;
  readonly address2: string;
  readonly city: string;
  readonly province: string;
  readonly zip: string;
  readonly country: string;
  readonly phone: string;
}

export interface ShopifyLineItem {
  readonly id: number;
  readonly sku: string;
  readonly name: string;
  readonly title: string;
  readonly quantity: number;
  readonly price: string;
  readonly total_discount: string;
  readonly fulfillment_status?: string;
}

export type ShopifyWebhookPayload =
  | ShopifyOrder
  | ShopifyProduct
  | Record<string, any>;
```

### 9.7. Factory de Adaptadores

```typescript
// src/adapters/services/adapter-factory.service.ts
import { Injectable, Logger, NotFoundException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { IBaseAdapter } from "../base/base-adapter.interface";
import { VtexAdapter } from "../vtex/vtex.adapter";
import { ShopifyAdapter } from "../shopify/shopify.adapter";

@Injectable()
export class AdapterFactoryService {
  private readonly logger = new Logger(AdapterFactoryService.name);
  private readonly adapters = new Map<string, IBaseAdapter>();

  constructor(private readonly configService: ConfigService) {
    this.initializeAdapters();
  }

  private initializeAdapters(): void {
    try {
      // Registrar adaptadores disponibles
      this.adapters.set("vtex", new VtexAdapter(this.configService));
      this.adapters.set("shopify", new ShopifyAdapter(this.configService));

      this.logger.log(`Initialized ${this.adapters.size} adapters`);
    } catch (error) {
      this.logger.error("Error initializing adapters:", error);
      throw error;
    }
  }

  async getAdapter(providerId: string): Promise<IBaseAdapter> {
    const adapter = this.adapters.get(providerId.toLowerCase());

    if (!adapter) {
      throw new NotFoundException(
        `Adapter not found for provider: ${providerId}`
      );
    }

    return adapter;
  }

  getAvailableProviders(): string[] {
    return Array.from(this.adapters.keys());
  }

  async validateProvider(providerId: string): Promise<boolean> {
    try {
      const adapter = await this.getAdapter(providerId);
      const healthCheck = await adapter.checkHealth();
      return healthCheck.healthy;
    } catch (error) {
      this.logger.error(`Provider validation failed for ${providerId}:`, error);
      return false;
    }
  }

  async getProviderMetadata(providerId: string): Promise<{
    providerId: string;
    providerName: string;
    version: string;
    healthy: boolean;
  }> {
    const adapter = await this.getAdapter(providerId);
    const healthCheck = await adapter.checkHealth();

    return {
      providerId: adapter.providerId,
      providerName: adapter.providerName,
      version: adapter.version,
      healthy: healthCheck.healthy,
    };
  }

  async getAllProvidersMetadata(): Promise<
    Array<{
      providerId: string;
      providerName: string;
      version: string;
      healthy: boolean;
    }>
  > {
    const metadata = [];

    for (const [providerId] of this.adapters) {
      try {
        const providerMetadata = await this.getProviderMetadata(providerId);
        metadata.push(providerMetadata);
      } catch (error) {
        this.logger.error(`Error getting metadata for ${providerId}:`, error);
        metadata.push({
          providerId,
          providerName: "Unknown",
          version: "Unknown",
          healthy: false,
        });
      }
    }

    return metadata;
  }

  registerAdapter(providerId: string, adapter: IBaseAdapter): void {
    this.adapters.set(providerId.toLowerCase(), adapter);
    this.logger.log(`Registered new adapter: ${providerId}`);
  }

  unregisterAdapter(providerId: string): boolean {
    const deleted = this.adapters.delete(providerId.toLowerCase());
    if (deleted) {
      this.logger.log(`Unregistered adapter: ${providerId}`);
    }
    return deleted;
  }
}
```

### 9.8. Módulo de Adaptadores

```typescript
// src/adapters/adapters.module.ts
import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { AdapterFactoryService } from "./services/adapter-factory.service";
import { VtexAdapter } from "./vtex/vtex.adapter";
import { ShopifyAdapter } from "./shopify/shopify.adapter";

@Module({
  imports: [ConfigModule],
  providers: [AdapterFactoryService, VtexAdapter, ShopifyAdapter],
  exports: [AdapterFactoryService],
})
export class AdaptersModule {}
```

## 11. Sistema de Webhooks

### 10.1. Servicio de Webhooks

```typescript
// src/modules/webhooks/services/webhook.service.ts
import { Injectable, Logger, BadRequestException } from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { ConfigService } from "@nestjs/config";
import { AdapterFactoryService } from "../../adapters/services/adapter-factory.service";
import { OrderService } from "../../orders/services/order.service";
import { QueueService } from "../../queues/services/queue.service";

export interface WebhookProcessResult {
  readonly success: boolean;
  readonly orderId: string;
  readonly message: string;
  readonly processedAt: Date;
}

@Injectable()
export class WebhookService {
  private readonly logger = new Logger(WebhookService.name);

  constructor(
    private readonly adapterFactory: AdapterFactoryService,
    private readonly orderService: OrderService,
    private readonly queueService: QueueService,
    private readonly eventEmitter: EventEmitter2,
    private readonly configService: ConfigService
  ) {}

  async processVtexWebhook(
    eventType: string,
    payload: any,
    signature: string,
    rawBody: Buffer
  ): Promise<WebhookProcessResult> {
    const startTime = Date.now();
    this.logger.log(`Processing VTEX webhook: ${eventType}`);

    try {
      const adapter = await this.adapterFactory.getAdapter("vtex");

      // Procesar webhook usando el adaptador
      const result = await adapter.processWebhook(
        eventType,
        payload,
        signature,
        rawBody
      );

      if (!result.success) {
        throw new BadRequestException(
          `Webhook processing failed: ${result.errors.join(", ")}`
        );
      }

      // Procesar según el tipo de evento
      let processResult: WebhookProcessResult;

      switch (eventType) {
        case "order-created":
          processResult = await this.handleOrderCreated(
            result.processedData,
            "vtex"
          );
          break;
        case "order-updated":
          processResult = await this.handleOrderUpdated(
            result.processedData,
            "vtex"
          );
          break;
        default:
          throw new BadRequestException(
            `Unsupported VTEX event type: ${eventType}`
          );
      }

      // Emitir evento de webhook procesado
      this.eventEmitter.emit("webhook.processed", {
        provider: "vtex",
        eventType,
        orderId: processResult.orderId,
        processingTime: Date.now() - startTime,
        success: true,
      });

      return processResult;
    } catch (error) {
      this.logger.error(
        `VTEX webhook processing failed: ${error.message}`,
        error.stack
      );

      // Emitir evento de error
      this.eventEmitter.emit("webhook.failed", {
        provider: "vtex",
        eventType,
        error: error.message,
        processingTime: Date.now() - startTime,
      });

      throw error;
    }
  }

  async processShopifyWebhook(
    eventType: string,
    payload: any,
    signature: string,
    rawBody: Buffer
  ): Promise<WebhookProcessResult> {
    const startTime = Date.now();
    this.logger.log(`Processing Shopify webhook: ${eventType}`);

    try {
      const adapter = await this.adapterFactory.getAdapter("shopify");

      // Procesar webhook usando el adaptador
      const result = await adapter.processWebhook(
        eventType,
        payload,
        signature,
        rawBody
      );

      if (!result.success) {
        throw new BadRequestException(
          `Webhook processing failed: ${result.errors.join(", ")}`
        );
      }

      // Procesar según el tipo de evento
      let processResult: WebhookProcessResult;

      switch (eventType) {
        case "orders/create":
          processResult = await this.handleOrderCreated(
            result.processedData,
            "shopify"
          );
          break;
        case "orders/updated":
          processResult = await this.handleOrderUpdated(
            result.processedData,
            "shopify"
          );
          break;
        default:
          throw new BadRequestException(
            `Unsupported Shopify event type: ${eventType}`
          );
      }

      // Emitir evento de webhook procesado
      this.eventEmitter.emit("webhook.processed", {
        provider: "shopify",
        eventType,
        orderId: processResult.orderId,
        processingTime: Date.now() - startTime,
        success: true,
      });

      return processResult;
    } catch (error) {
      this.logger.error(
        `Shopify webhook processing failed: ${error.message}`,
        error.stack
      );

      // Emitir evento de error
      this.eventEmitter.emit("webhook.failed", {
        provider: "shopify",
        eventType,
        error: error.message,
        processingTime: Date.now() - startTime,
      });

      throw error;
    }
  }

  async processGenericWebhook(
    providerId: string,
    eventType: string,
    payload: any,
    headers: Record<string, string>,
    rawBody: Buffer
  ): Promise<WebhookProcessResult> {
    const startTime = Date.now();
    this.logger.log(`Processing generic webhook: ${providerId}/${eventType}`);

    try {
      const adapter = await this.adapterFactory.getAdapter(providerId);

      // Extraer signature del header apropiado
      const signature = this.extractSignatureFromHeaders(providerId, headers);

      // Procesar webhook usando el adaptador
      const result = await adapter.processWebhook(
        eventType,
        payload,
        signature,
        rawBody
      );

      if (!result.success) {
        throw new BadRequestException(
          `Webhook processing failed: ${result.errors.join(", ")}`
        );
      }

      // Determinar el tipo de procesamiento basado en el evento
      let processResult: WebhookProcessResult;

      if (eventType.includes("order")) {
        if (eventType.includes("created") || eventType.includes("create")) {
          processResult = await this.handleOrderCreated(
            result.processedData,
            providerId
          );
        } else if (
          eventType.includes("updated") ||
          eventType.includes("update")
        ) {
          processResult = await this.handleOrderUpdated(
            result.processedData,
            providerId
          );
        } else {
          processResult = await this.handleGenericOrderEvent(
            result.processedData,
            providerId,
            eventType
          );
        }
      } else {
        // Manejar otros tipos de eventos
        processResult = await this.handleGenericEvent(
          result.processedData,
          providerId,
          eventType
        );
      }

      // Emitir evento de webhook procesado
      this.eventEmitter.emit("webhook.processed", {
        provider: providerId,
        eventType,
        processingTime: Date.now() - startTime,
        success: true,
      });

      return processResult;
    } catch (error) {
      this.logger.error(
        `Generic webhook processing failed: ${error.message}`,
        error.stack
      );

      // Emitir evento de error
      this.eventEmitter.emit("webhook.failed", {
        provider: providerId,
        eventType,
        error: error.message,
        processingTime: Date.now() - startTime,
      });

      throw error;
    }
  }

  private async handleOrderCreated(
    orderData: any,
    providerId: string
  ): Promise<WebhookProcessResult> {
    try {
      // Crear pedido en base de datos
      const order = await this.orderService.createFromWebhook(
        orderData,
        providerId
      );

      // Enviar a cola para procesamiento adicional
      await this.queueService.addJob("order-processing", {
        orderId: order.id,
        providerId,
        eventType: "created",
        timestamp: new Date(),
      });

      // Notificar al ERP (opcional, enviar a cola)
      await this.queueService.addJob("erp-notification", {
        type: "order-created",
        orderId: order.id,
        providerId,
        orderData: orderData,
      });

      return {
        success: true,
        orderId: order.id,
        message: "Order created successfully",
        processedAt: new Date(),
      };
    } catch (error) {
      this.logger.error(
        `Error handling order created: ${error.message}`,
        error.stack
      );
      throw error;
    }
  }

  private async handleOrderUpdated(
    orderData: any,
    providerId: string
  ): Promise<WebhookProcessResult> {
    try {
      // Actualizar pedido existente
      const order = await this.orderService.updateFromWebhook(
        orderData,
        providerId
      );

      // Enviar a cola para procesamiento adicional
      await this.queueService.addJob("order-processing", {
        orderId: order.id,
        providerId,
        eventType: "updated",
        timestamp: new Date(),
      });

      // Notificar cambios al ERP
      await this.queueService.addJob("erp-notification", {
        type: "order-updated",
        orderId: order.id,
        providerId,
        orderData: orderData,
      });

      return {
        success: true,
        orderId: order.id,
        message: "Order updated successfully",
        processedAt: new Date(),
      };
    } catch (error) {
      this.logger.error(
        `Error handling order updated: ${error.message}`,
        error.stack
      );
      throw error;
    }
  }

  private async handleGenericOrderEvent(
    orderData: any,
    providerId: string,
    eventType: string
  ): Promise<WebhookProcessResult> {
    try {
      // Procesar evento genérico de pedido
      await this.queueService.addJob("generic-order-event", {
        providerId,
        eventType,
        orderData,
        timestamp: new Date(),
      });

      return {
        success: true,
        orderId: orderData.id || "unknown",
        message: `Generic order event ${eventType} processed`,
        processedAt: new Date(),
      };
    } catch (error) {
      this.logger.error(
        `Error handling generic order event: ${error.message}`,
        error.stack
      );
      throw error;
    }
  }

  private async handleGenericEvent(
    eventData: any,
    providerId: string,
    eventType: string
  ): Promise<WebhookProcessResult> {
    try {
      // Procesar evento genérico
      await this.queueService.addJob("generic-webhook-event", {
        providerId,
        eventType,
        eventData,
        timestamp: new Date(),
      });

      return {
        success: true,
        orderId: eventData.id || "unknown",
        message: `Generic event ${eventType} processed`,
        processedAt: new Date(),
      };
    } catch (error) {
      this.logger.error(
        `Error handling generic event: ${error.message}`,
        error.stack
      );
      throw error;
    }
  }

  private extractSignatureFromHeaders(
    providerId: string,
    headers: Record<string, string>
  ): string {
    const providerSignatureHeaders: Record<string, string> = {
      vtex: "x-vtex-signature",
      shopify: "x-shopify-hmac-sha256",
    };

    const signatureHeader = providerSignatureHeaders[providerId.toLowerCase()];
    if (!signatureHeader) {
      throw new BadRequestException(
        `Unknown provider signature header for: ${providerId}`
      );
    }

    const signature =
      headers[signatureHeader] || headers[signatureHeader.toLowerCase()];
    if (!signature) {
      throw new BadRequestException(
        `Missing signature header: ${signatureHeader}`
      );
    }

    return signature;
  }
}
```

## 12. Sistema de Colas y Workers

### 11.1. Servicio de Colas

```typescript
// src/modules/queues/services/queue.service.ts
import {
  Injectable,
  Logger,
  OnModuleInit,
  OnModuleDestroy,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { Queue, Worker, Job, QueueOptions, WorkerOptions } from "bullmq";
import { Redis } from "ioredis";
import { InjectRedis } from "@nestjs-modules/ioredis";

export interface JobData {
  readonly id?: string;
  readonly type: string;
  readonly payload: any;
  readonly providerId?: string;
  readonly timestamp: Date;
  readonly retryCount?: number;
  readonly priority?: number;
}

export interface JobResult {
  readonly success: boolean;
  readonly result?: any;
  readonly error?: string;
  readonly processingTime: number;
}

export interface QueueMetrics {
  readonly queueName: string;
  readonly waiting: number;
  readonly active: number;
  readonly completed: number;
  readonly failed: number;
  readonly delayed: number;
}

@Injectable()
export class QueueService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(QueueService.name);
  private readonly queues = new Map<string, Queue>();
  private readonly workers = new Map<string, Worker>();
  private readonly jobHandlers = new Map<string, (job: Job) => Promise<any>>();

  constructor(
    @InjectRedis() private readonly redis: Redis,
    private readonly configService: ConfigService,
    private readonly eventEmitter: EventEmitter2
  ) {}

  async onModuleInit(): Promise<void> {
    await this.initializeQueues();
    await this.initializeWorkers();
    this.logger.log("Queue service initialized");
  }

  async onModuleDestroy(): Promise<void> {
    // Cerrar workers
    for (const [name, worker] of this.workers) {
      this.logger.log(`Closing worker: ${name}`);
      await worker.close();
    }

    // Cerrar queues
    for (const [name, queue] of this.queues) {
      this.logger.log(`Closing queue: ${name}`);
      await queue.close();
    }

    this.logger.log("Queue service destroyed");
  }

  private async initializeQueues(): Promise<void> {
    const queueNames = [
      "product-sync",
      "order-processing",
      "webhook-delivery",
      "erp-notification",
      "stock-update",
      "generic-webhook-event",
      "generic-order-event",
    ];

    const queueOptions: QueueOptions = {
      connection: {
        host: this.redis.options.host,
        port: this.redis.options.port,
        password: this.redis.options.password,
        db: this.redis.options.db,
      },
      defaultJobOptions: {
        removeOnComplete: 100, // Mantener solo los últimos 100 jobs completados
        removeOnFail: 50, // Mantener solo los últimos 50 jobs fallidos
        attempts: 3, // Máximo 3 intentos
        backoff: {
          type: "exponential",
          delay: 5000, // Delay inicial de 5 segundos
        },
      },
    };

    for (const queueName of queueNames) {
      try {
        const queue = new Queue(queueName, queueOptions);
        this.queues.set(queueName, queue);
        this.logger.log(`Queue initialized: ${queueName}`);
      } catch (error) {
        this.logger.error(`Error initializing queue ${queueName}:`, error);
      }
    }
  }

  private async initializeWorkers(): Promise<void> {
    const workerOptions: WorkerOptions = {
      connection: {
        host: this.redis.options.host,
        port: this.redis.options.port,
        password: this.redis.options.password,
        db: this.redis.options.db,
      },
      concurrency: this.configService.get("queue.concurrency", 5),
    };

    // Registrar handlers para cada tipo de job
    this.registerJobHandlers();

    for (const [queueName] of this.queues) {
      try {
        const worker = new Worker(
          queueName,
          async (job: Job) => this.processJob(job),
          workerOptions
        );

        // Event listeners para el worker
        worker.on("completed", (job: Job, result: any) => {
          this.logger.log(`Job completed: ${job.name} (${job.id})`);
          this.eventEmitter.emit("job.completed", {
            queueName,
            jobId: job.id,
            jobName: job.name,
            result,
            processingTime: Date.now() - job.processedOn,
          });
        });

        worker.on("failed", (job: Job, err: Error) => {
          this.logger.error(
            `Job failed: ${job.name} (${job.id}) - ${err.message}`
          );
          this.eventEmitter.emit("job.failed", {
            queueName,
            jobId: job.id,
            jobName: job.name,
            error: err.message,
            attemptsMade: job.attemptsMade,
          });
        });

        worker.on("progress", (job: Job, progress: number | object) => {
          this.logger.debug(
            `Job progress: ${job.name} (${job.id}) - ${progress}`
          );
        });

        this.workers.set(queueName, worker);
        this.logger.log(`Worker initialized: ${queueName}`);
      } catch (error) {
        this.logger.error(`Error initializing worker ${queueName}:`, error);
      }
    }
  }

  private registerJobHandlers(): void {
    // Handler para sincronización de productos
    this.jobHandlers.set("product-sync", async (job: Job) => {
      const { providerId, productId, transformedData } = job.data;

      // Aquí iría la lógica para enviar el producto al proveedor
      this.logger.log(
        `Processing product sync for ${providerId}: ${productId}`
      );

      // Simular procesamiento
      await new Promise((resolve) => setTimeout(resolve, 1000));

      return { success: true, productId, providerId };
    });

    // Handler para procesamiento de pedidos
    this.jobHandlers.set("order-processing", async (job: Job) => {
      const { orderId, providerId, eventType } = job.data;

      this.logger.log(
        `Processing order ${eventType}: ${orderId} from ${providerId}`
      );

      // Lógica de procesamiento de pedidos
      // - Validar datos
      // - Actualizar inventario
      // - Generar facturas
      // - Enviar confirmaciones

      return { success: true, orderId, eventType };
    });

    // Handler para entrega de webhooks
    this.jobHandlers.set("webhook-delivery", async (job: Job) => {
      const { webhookUrl, payload, signature, providerId } = job.data;

      this.logger.log(`Delivering webhook to ${providerId}: ${webhookUrl}`);

      try {
        const response = await fetch(webhookUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Webhook-Signature": signature,
          },
          body: JSON.stringify(payload),
          timeout: 30000,
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        return {
          success: true,
          statusCode: response.status,
          responseTime: Date.now() - job.processedOn,
        };
      } catch (error) {
        throw new Error(`Webhook delivery failed: ${error.message}`);
      }
    });

    // Handler para notificaciones al ERP
    this.jobHandlers.set("erp-notification", async (job: Job) => {
      const { type, orderId, providerId, orderData } = job.data;

      this.logger.log(`Sending ERP notification: ${type} for order ${orderId}`);

      // Lógica para notificar al ERP
      // - Transformar datos al formato ERP
      // - Enviar via API/File/Queue
      // - Manejar respuesta

      return { success: true, type, orderId };
    });

    // Handler para actualización de stock
    this.jobHandlers.set("stock-update", async (job: Job) => {
      const { updates, providerId } = job.data;

      this.logger.log(
        `Processing stock update for ${providerId}: ${updates.length} items`
      );

      // Lógica para actualización de stock
      // - Validar SKUs
      // - Actualizar en batch
      // - Sincronizar con proveedores

      return { success: true, updatedCount: updates.length };
    });

    // Handler genérico para eventos de webhook
    this.jobHandlers.set("generic-webhook-event", async (job: Job) => {
      const { providerId, eventType, eventData } = job.data;

      this.logger.log(
        `Processing generic webhook event: ${providerId}/${eventType}`
      );

      // Procesar evento genérico
      return { success: true, providerId, eventType };
    });

    // Handler genérico para eventos de pedidos
    this.jobHandlers.set("generic-order-event", async (job: Job) => {
      const { providerId, eventType, orderData } = job.data;

      this.logger.log(
        `Processing generic order event: ${providerId}/${eventType}`
      );

      // Procesar evento de pedido genérico
      return { success: true, providerId, eventType, orderId: orderData.id };
    });
  }

  private async processJob(job: Job): Promise<any> {
    const handler = this.jobHandlers.get(job.name);

    if (!handler) {
      throw new Error(`No handler found for job type: ${job.name}`);
    }

    const startTime = Date.now();

    try {
      const result = await handler(job);
      const processingTime = Date.now() - startTime;

      this.logger.log(
        `Job processed successfully: ${job.name} (${processingTime}ms)`
      );

      return {
        success: true,
        result,
        processingTime,
      };
    } catch (error) {
      const processingTime = Date.now() - startTime;

      this.logger.error(
        `Job processing failed: ${job.name} (${processingTime}ms) - ${error.message}`
      );

      throw error;
    }
  }

  async addJob(
    queueName: string,
    data: JobData,
    options?: {
      delay?: number;
      priority?: number;
      attempts?: number;
      removeOnComplete?: number;
      removeOnFail?: number;
    }
  ): Promise<Job> {
    const queue = this.queues.get(queueName);

    if (!queue) {
      throw new Error(`Queue not found: ${queueName}`);
    }

    const jobData = {
      ...data,
      id:
        data.id ||
        `${queueName}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: data.timestamp || new Date(),
    };

    const job = await queue.add(data.type, jobData, options);

    this.logger.log(`Job added to queue ${queueName}: ${job.id}`);

    return job;
  }

  async getQueueMetrics(queueName: string): Promise<QueueMetrics> {
    const queue = this.queues.get(queueName);

    if (!queue) {
      throw new Error(`Queue not found: ${queueName}`);
    }

    const waiting = await queue.getWaiting();
    const active = await queue.getActive();
    const completed = await queue.getCompleted();
    const failed = await queue.getFailed();
    const delayed = await queue.getDelayed();

    return {
      queueName,
      waiting: waiting.length,
      active: active.length,
      completed: completed.length,
      failed: failed.length,
      delayed: delayed.length,
    };
  }

  async getAllQueueMetrics(): Promise<QueueMetrics[]> {
    const metrics: QueueMetrics[] = [];

    for (const [queueName] of this.queues) {
      try {
        const queueMetrics = await this.getQueueMetrics(queueName);
        metrics.push(queueMetrics);
      } catch (error) {
        this.logger.error(
          `Error getting metrics for queue ${queueName}:`,
          error
        );
        metrics.push({
          queueName,
          waiting: 0,
          active: 0,
          completed: 0,
          failed: 0,
          delayed: 0,
        });
      }
    }

    return metrics;
  }

  async pauseQueue(queueName: string): Promise<void> {
    const queue = this.queues.get(queueName);

    if (!queue) {
      throw new Error(`Queue not found: ${queueName}`);
    }

    await queue.pause();
    this.logger.log(`Queue paused: ${queueName}`);
  }

  async resumeQueue(queueName: string): Promise<void> {
    const queue = this.queues.get(queueName);

    if (!queue) {
      throw new Error(`Queue not found: ${queueName}`);
    }

    await queue.resume();
    this.logger.log(`Queue resumed: ${queueName}`);
  }

  async getJobById(queueName: string, jobId: string): Promise<Job | null> {
    const queue = this.queues.get(queueName);

    if (!queue) {
      throw new Error(`Queue not found: ${queueName}`);
    }

    return queue.getJob(jobId);
  }

  async retryFailedJobs(
    queueName: string,
    limit: number = 10
  ): Promise<number> {
    const queue = this.queues.get(queueName);

    if (!queue) {
      throw new Error(`Queue not found: ${queueName}`);
    }

    const failedJobs = await queue.getFailed(0, limit - 1);
    let retriedCount = 0;

    for (const job of failedJobs) {
      try {
        await job.retry();
        retriedCount++;
        this.logger.log(`Job retried: ${job.id}`);
      } catch (error) {
        this.logger.error(`Error retrying job ${job.id}:`, error);
      }
    }

    this.logger.log(
      `Retried ${retriedCount} failed jobs in queue ${queueName}`
    );
    return retriedCount;
  }

  async cleanQueue(
    queueName: string,
    grace: number = 5000,
    limit: number = 100,
    type: "completed" | "failed" | "active" | "waiting" = "completed"
  ): Promise<number> {
    const queue = this.queues.get(queueName);

    if (!queue) {
      throw new Error(`Queue not found: ${queueName}`);
    }

    const cleaned = await queue.clean(grace, limit, type);
    this.logger.log(
      `Cleaned ${cleaned.length} ${type} jobs from queue ${queueName}`
    );

    return cleaned.length;
  }

  getAvailableQueues(): string[] {
    return Array.from(this.queues.keys());
  }

  async getJobCounts(queueName: string): Promise<{
    waiting: number;
    active: number;
    completed: number;
    failed: number;
    delayed: number;
    paused: number;
  }> {
    const queue = this.queues.get(queueName);

    if (!queue) {
      throw new Error(`Queue not found: ${queueName}`);
    }

    return queue.getJobCounts();
  }
}
```

### 11.2. Módulo de Colas

```typescript
// src/modules/queues/queues.module.ts
import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { EventEmitterModule } from "@nestjs/event-emitter";
import { QueueService } from "./services/queue.service";
import { QueueController } from "./controllers/queue.controller";

@Module({
  imports: [ConfigModule, EventEmitterModule],
  providers: [QueueService],
  controllers: [QueueController],
  exports: [QueueService],
})
export class QueuesModule {}
```

### 11.3. Controlador de Colas

```typescript
// src/modules/queues/controllers/queue.controller.ts
import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  Query,
  UseGuards,
  UseInterceptors,
  HttpCode,
  HttpStatus,
  ParseIntPipe,
  ValidationPipe,
} from "@nestjs/common";
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBearerAuth,
} from "@nestjs/swagger";
import { QueueService, QueueMetrics, JobData } from "../services/queue.service";
import { BaseResponseDto } from "../../../common/dto/base.dto";
import { JwtAuthGuard } from "../../../common/guards/jwt-auth.guard";
import { AdminGuard } from "../../../common/guards/admin.guard";
import { LoggingInterceptor } from "../../../common/interceptors/logging.interceptor";
import { RequirePermission } from "../../../common/decorators/require-permission.decorator";

class AddJobDto {
  @ApiProperty({ description: "Nombre de la cola" })
  @IsString()
  readonly queueName: string;

  @ApiProperty({ description: "Tipo de trabajo" })
  @IsString()
  readonly type: string;

  @ApiProperty({ description: "Datos del trabajo" })
  readonly payload: any;

  @ApiProperty({ description: "ID del proveedor", required: false })
  @IsOptional()
  @IsString()
  readonly providerId?: string;

  @ApiProperty({
    description: "Prioridad del trabajo",
    required: false,
    minimum: 1,
    maximum: 10,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(10)
  readonly priority?: number;

  @ApiProperty({
    description: "Retraso en milisegundos",
    required: false,
    minimum: 0,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  readonly delay?: number;
}

@ApiTags("Queue Management")
@ApiBearerAuth()
@Controller("queues")
@UseGuards(JwtAuthGuard, AdminGuard)
@UseInterceptors(LoggingInterceptor)
export class QueueController {
  constructor(private readonly queueService: QueueService) {}

  @Get()
  @RequirePermission("queues:read")
  @ApiOperation({ summary: "Obtener lista de colas disponibles" })
  @ApiResponse({
    status: 200,
    description: "Lista de colas obtenida exitosamente",
  })
  async getQueues(): Promise<BaseResponseDto<string[]>> {
    const queues = this.queueService.getAvailableQueues();
    return new BaseResponseDto(queues, "Colas obtenidas exitosamente");
  }

  @Get("metrics")
  @RequirePermission("queues:read")
  @ApiOperation({ summary: "Obtener métricas de todas las colas" })
  @ApiResponse({
    status: 200,
    description: "Métricas obtenidas exitosamente",
  })
  async getAllMetrics(): Promise<BaseResponseDto<QueueMetrics[]>> {
    const metrics = await this.queueService.getAllQueueMetrics();
    return new BaseResponseDto(metrics, "Métricas obtenidas exitosamente");
  }

  @Get(":queueName/metrics")
  @RequirePermission("queues:read")
  @ApiOperation({ summary: "Obtener métricas de una cola específica" })
  @ApiParam({ name: "queueName", description: "Nombre de la cola" })
  @ApiResponse({
    status: 200,
    description: "Métricas de la cola obtenidas exitosamente",
  })
  async getQueueMetrics(
    @Param("queueName") queueName: string
  ): Promise<BaseResponseDto<QueueMetrics>> {
    const metrics = await this.queueService.getQueueMetrics(queueName);
    return new BaseResponseDto(metrics, "Métricas de la cola obtenidas");
  }

  @Get(":queueName/counts")
  @RequirePermission("queues:read")
  @ApiOperation({
    summary: "Obtener conteos detallados de trabajos en una cola",
  })
  @ApiParam({ name: "queueName", description: "Nombre de la cola" })
  @ApiResponse({
    status: 200,
    description: "Conteos obtenidos exitosamente",
  })
  async getJobCounts(
    @Param("queueName") queueName: string
  ): Promise<BaseResponseDto<any>> {
    const counts = await this.queueService.getJobCounts(queueName);
    return new BaseResponseDto(counts, "Conteos obtenidos exitosamente");
  }

  @Post("jobs")
  @HttpCode(HttpStatus.ACCEPTED)
  @RequirePermission("queues:write")
  @ApiOperation({ summary: "Agregar un trabajo a una cola" })
  @ApiResponse({
    status: 202,
    description: "Trabajo agregado exitosamente",
  })
  async addJob(
    @Body(ValidationPipe) addJobDto: AddJobDto
  ): Promise<BaseResponseDto<{ jobId: string }>> {
    const jobData: JobData = {
      type: addJobDto.type,
      payload: addJobDto.payload,
      providerId: addJobDto.providerId,
      timestamp: new Date(),
      priority: addJobDto.priority,
    };

    const job = await this.queueService.addJob(addJobDto.queueName, jobData, {
      priority: addJobDto.priority,
      delay: addJobDto.delay,
    });

    return new BaseResponseDto(
      { jobId: job.id },
      "Trabajo agregado exitosamente"
    );
  }

  @Post(":queueName/pause")
  @HttpCode(HttpStatus.OK)
  @RequirePermission("queues:control")
  @ApiOperation({ summary: "Pausar una cola" })
  @ApiParam({ name: "queueName", description: "Nombre de la cola" })
  @ApiResponse({
    status: 200,
    description: "Cola pausada exitosamente",
  })
  async pauseQueue(
    @Param("queueName") queueName: string
  ): Promise<BaseResponseDto<null>> {
    await this.queueService.pauseQueue(queueName);
    return new BaseResponseDto(null, "Cola pausada exitosamente");
  }

  @Post(":queueName/resume")
  @HttpCode(HttpStatus.OK)
  @RequirePermission("queues:control")
  @ApiOperation({ summary: "Reanudar una cola" })
  @ApiParam({ name: "queueName", description: "Nombre de la cola" })
  @ApiResponse({
    status: 200,
    description: "Cola reanudada exitosamente",
  })
  async resumeQueue(
    @Param("queueName") queueName: string
  ): Promise<BaseResponseDto<null>> {
    await this.queueService.resumeQueue(queueName);
    return new BaseResponseDto(null, "Cola reanudada exitosamente");
  }

  @Post(":queueName/retry-failed")
  @HttpCode(HttpStatus.OK)
  @RequirePermission("queues:control")
  @ApiOperation({ summary: "Reintentar trabajos fallidos" })
  @ApiParam({ name: "queueName", description: "Nombre de la cola" })
  @ApiQuery({
    name: "limit",
    required: false,
    type: Number,
    description: "Límite de trabajos a reintentar",
  })
  @ApiResponse({
    status: 200,
    description: "Trabajos reintentados exitosamente",
  })
  async retryFailedJobs(
    @Param("queueName") queueName: string,
    @Query("limit", new ParseIntPipe({ optional: true })) limit: number = 10
  ): Promise<BaseResponseDto<{ retriedCount: number }>> {
    const retriedCount = await this.queueService.retryFailedJobs(
      queueName,
      limit
    );
    return new BaseResponseDto(
      { retriedCount },
      `${retriedCount} trabajos reintentados`
    );
  }

  @Post(":queueName/clean")
  @HttpCode(HttpStatus.OK)
  @RequirePermission("queues:control")
  @ApiOperation({ summary: "Limpiar trabajos de una cola" })
  @ApiParam({ name: "queueName", description: "Nombre de la cola" })
  @ApiQuery({
    name: "type",
    required: false,
    enum: ["completed", "failed", "active", "waiting"],
  })
  @ApiQuery({
    name: "grace",
    required: false,
    type: Number,
    description: "Tiempo de gracia en ms",
  })
  @ApiQuery({
    name: "limit",
    required: false,
    type: Number,
    description: "Límite de trabajos a limpiar",
  })
  @ApiResponse({
    status: 200,
    description: "Cola limpiada exitosamente",
  })
  async cleanQueue(
    @Param("queueName") queueName: string,
    @Query("type")
    type: "completed" | "failed" | "active" | "waiting" = "completed",
    @Query("grace", new ParseIntPipe({ optional: true })) grace: number = 5000,
    @Query("limit", new ParseIntPipe({ optional: true })) limit: number = 100
  ): Promise<BaseResponseDto<{ cleanedCount: number }>> {
    const cleanedCount = await this.queueService.cleanQueue(
      queueName,
      grace,
      limit,
      type
    );
    return new BaseResponseDto(
      { cleanedCount },
      `${cleanedCount} trabajos limpiados`
    );
  }

  @Get(":queueName/jobs/:jobId")
  @RequirePermission("queues:read")
  @ApiOperation({ summary: "Obtener información de un trabajo específico" })
  @ApiParam({ name: "queueName", description: "Nombre de la cola" })
  @ApiParam({ name: "jobId", description: "ID del trabajo" })
  @ApiResponse({
    status: 200,
    description: "Información del trabajo obtenida",
  })
  async getJob(
    @Param("queueName") queueName: string,
    @Param("jobId") jobId: string
  ): Promise<BaseResponseDto<any>> {
    const job = await this.queueService.getJobById(queueName, jobId);

    if (!job) {
      return new BaseResponseDto(null, "Trabajo no encontrado");
    }

    return new BaseResponseDto(
      {
        id: job.id,
        name: job.name,
        data: job.data,
        progress: job.progress,
        attemptsMade: job.attemptsMade,
        processedOn: job.processedOn,
        finishedOn: job.finishedOn,
        failedReason: job.failedReason,
      },
      "Información del trabajo obtenida"
    );
  }
}
```

## 13. Interceptors y Guards

### 12.1. Guards de Autenticación

````typescript
// src/common/guards/jwt-auth.guard.ts
import {
Injectable,
CanActivate,
ExecutionContext,
UnauthorizedException,
Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';

export interface JwtPayload {
  readonly sub: string;
  readonly providerId: string;
  readonly permissions: string[];
  readonly iat: number;
  readonly exp: number;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  private readonly logger = new Logger(JwtAuthGuard.name);

  constructor(
  private readonly jwtService: JwtService,
  private readonly configService: ConfigService,
) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const token = this.extractTokenFromHeader(request);

    if (!token) {
      throw new UnauthorizedException('Token de acceso requerido');
    }

    try {
    const payload = await this.jwtService.verifyAsync<JwtPayload>(token, {
  secret: this.configService.get<string>('app.jwtSecret'),
    });

      // Agregar información del usuario a la request
    request['user'] = payload;
    request['providerId'] = payload.providerId;
    request['permissions'] = payload.permissions;

      return true;

    } catch (error) {
      this.logger.error(`JWT verification failed: ${error.message}`);
      throw new UnauthorizedException('Token inválido');
    }

}

  private extractTokenFromHeader(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
  return type === 'Bearer' ? token : undefined;
}
}
### 12.2. Guard de Permisos de Proveedor
```typescript
// src/common/guards/provider-permission.guard.ts
import {
Injectable,
CanActivate,
ExecutionContext,
ForbiddenException,
Logger,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';

@Injectable()
export class ProviderPermissionGuard implements CanActivate {
  private readonly logger = new Logger(ProviderPermissionGuard.name);

  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredPermission = this.reflector.get<string>(
    'permission',
    context.getHandler(),
    );

    if (!requiredPermission) {
      return true; // No se requiere permiso específico
    }

    const request = context.switchToHttp().getRequest<Request>();
    const userPermissions: string[] = request['permissions'] || [];
    const providerId: string = request['providerId'];

    if (!providerId) {
      throw new ForbiddenException('ID de proveedor requerido');
    }

      // Verificar si el usuario tiene el permiso requerido
    const hasPermission = userPermissions.includes(requiredPermission) ||
                 userPermissions.includes('*'); // Permiso administrativo

    if (!hasPermission) {
      this.logger.warn(
  `Access denied for provider ${providerId}. Required permission: ${requiredPermission}`,
    );
      throw new ForbiddenException(
  `Permiso requerido: ${requiredPermission}`,
    );
    }

      return true;

}
}
### 12.3. Guard de Validación de Webhooks
```typescript
// src/common/guards/webhook-validation.guard.ts
import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';
import \* as crypto from 'crypto';

@Injectable()
export class WebhookValidationGuard implements CanActivate {
  private readonly logger = new Logger(WebhookValidationGuard.name);

  constructor(private readonly configService: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const providerId = this.extractProviderFromPath(request.path);

    if (!providerId) {
      // Si no se puede determinar el proveedor, permitir que pase
      // La validación se hará en el servicio
      return true;
    }

    const isValid = this.validateWebhookSignature(request, providerId);

    if (!isValid) {
      this.logger.warn(`Invalid webhook signature for provider: ${providerId}`);
      throw new UnauthorizedException('Firma de webhook inválida');
    }

      return true;

}

  private extractProviderFromPath(path: string): string | null {
// Extrae el proveedor de rutas como /webhooks/vtex/order-created
    const pathParts = path.split('/');
    const webhooksIndex = pathParts.findIndex(part => part === 'webhooks');

    if (webhooksIndex !== -1 && pathParts[webhooksIndex + 1]) {
      return pathParts[webhooksIndex + 1];
    }

      return null;

}

  private validateWebhookSignature(request: Request, providerId: string): boolean {
    try {
    const secret = this.configService.get(`providers.${providerId}.webhookSecret`);

    if (!secret) {
  this.logger.warn(`No webhook secret configured for provider: ${providerId}`);
  return false;
    }

    let signature: string;
    let expectedSignature: string;

    switch (providerId.toLowerCase()) {
  case 'vtex':
    signature = request.headers['x-vtex-signature'] as string;
    expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(JSON.stringify(request.body))
    .digest('hex');
      return signature === `sha256=${expectedSignature}`;

  case 'shopify':
    signature = request.headers['x-shopify-hmac-sha256'] as string;
    expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(JSON.stringify(request.body))
    .digest('base64');
      return signature === expectedSignature;

  default:
      this.logger.warn(`Unknown provider for webhook validation: ${providerId}`);
      return false;
    }

    } catch (error) {
      this.logger.error(`Error validating webhook signature: ${error.message}`);
      return false;
    }

}
}
### 12.4. Guard de Admin
```typescript
// src/common/guards/admin.guard.ts
import {
Injectable,
CanActivate,
ExecutionContext,
ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const isAdminRoute = this.reflector.get<boolean>(
'adminOnly',
context.getHandler(),
) || this.reflector.get<boolean>(
'adminOnly',
context.getClass(),
);

    if (!isAdminRoute) {
      return true; // No requiere permisos de admin
    }

    const request = context.switchToHttp().getRequest<Request>();
    const userPermissions: string[] = request['permissions'] || [];

    const isAdmin = userPermissions.includes('admin') ||
           userPermissions.includes('*');

    if (!isAdmin) {
      throw new ForbiddenException('Se requieren permisos de administrador');
    }

      return true;

}
}
### 12.5. Interceptor de Logging
```typescript
// src/common/interceptors/logging.interceptor.ts
import {
Injectable,
NestInterceptor,
ExecutionContext,
CallHandler,
Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { Request, Response } from 'express';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(LoggingInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest<Request>();
    const response = context.switchToHttp().getResponse<Response>();

    const { method, url, headers, body, query } = request;
    const userAgent = headers['user-agent'] || '';
    const providerId = request['providerId'] || 'unknown';

    const startTime = Date.now();

      // Log de request
      this.logger.log(
    `Incoming Request: ${method} ${url} - Provider: ${providerId} - UA: ${userAgent}`,
    );

      // Log de parámetros (sin datos sensibles)
    if (Object.keys(query).length > 0) {
      this.logger.debug(`Query params: ${JSON.stringify(query)}`);
    }

      // Log de body (filtrar datos sensibles)
    if (body && Object.keys(body).length > 0) {
    const sanitizedBody = this.sanitizeBody(body);
      this.logger.debug(`Request body: ${JSON.stringify(sanitizedBody)}`);
    }

      return next.handle().pipe(
    tap((data) => {
  const duration = Date.now() - startTime;
  this.logger.log(
    `Response: ${method} ${url} - ${response.statusCode} - ${duration}ms - Provider: ${providerId}`,
  );

  // Log de respuesta (solo en debug)
  if (data) {
      this.logger.debug(`Response data: ${JSON.stringify(this.sanitizeResponse(data))}`);
  }
    }),
    catchError((error) => {
  const duration = Date.now() - startTime;
  this.logger.error(
    `Error Response: ${method} ${url} - ${error.status || 500} - ${duration}ms - Provider: ${providerId}`,
    error.stack,
  );
  throw error;
    }),
    );

}

  private sanitizeBody(body: any): any {
    if (!body || typeof body !== 'object') {
  return body;
}

    const sensitiveFields = [
    'password', 'token', 'secret', 'key', 'authorization',
    'signature', 'credit_card', 'ssn', 'email',
    ];

    const sanitized = { ...body };

    const sanitizeObject = (obj: any): any => {
    if (!obj || typeof obj !== 'object') {
  return obj;
    }

    const result = Array.isArray(obj) ? [] : {};

    for (const [key, value] of Object.entries(obj)) {
  const lowerKey = key.toLowerCase();
  const isSensitive = sensitiveFields.some(field =>
    lowerKey.includes(field)
  );

  if (isSensitive) {
    result[key] = '[REDACTED]';
  } else if (typeof value === 'object' && value !== null) {
    result[key] = sanitizeObject(value);
  } else {
    result[key] = value;
  }
    }

      return result;
    };

      return sanitizeObject(sanitized);

}

  private sanitizeResponse(data: any): any {
// Limitar el tamaño de la respuesta en logs
    if (typeof data === 'object' && data !== null) {
    const str = JSON.stringify(data);
    if (str.length > 1000) {
  return `[Response too large: ${str.length} characters]`;
}
}
  return data;
}
}
### 12.6. Interceptor de Transformación
```typescript
// src/common/interceptors/transform.interceptor.ts
import {
Injectable,
NestInterceptor,
ExecutionContext,
CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { BaseResponseDto } from '../dto/base.dto';

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T, BaseResponseDto<T>> {
  intercept(
context: ExecutionContext,
next: CallHandler,
): Observable<BaseResponseDto<T>> {
  return next.handle().pipe(
map((data) => {
// Si ya es una BaseResponseDto, devolverla tal como está
    if (data && typeof data === 'object' && 'success' in data && 'timestamp' in data) {
  return data;
}

  // Si no, envolverla en BaseResponseDto
  return new BaseResponseDto(data);
    }),
    );
}
```

## 14. Decoradores Personalizados

### 14.1. Decorador de Proveedor Actual
```typescript
// src/common/decorators/current-provider.decorator.ts
import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Request } from 'express';

export const CurrentProvider = createParamDecorator(
(data: unknown, ctx: ExecutionContext): string => {
    const request = ctx.switchToHttp().getRequest<Request>();
  return request['providerId'] || '';
},
);
### 13.2. Decorador de Permisos Requeridos
```typescript
// src/common/decorators/require-permission.decorator.ts
import { SetMetadata } from '@nestjs/common';

export const RequirePermission = (permission: string) =>
SetMetadata('permission', permission);
### 13.3. Decorador de Solo Admin
```typescript
// src/common/decorators/admin-only.decorator.ts
import { SetMetadata } from '@nestjs/common';

export const AdminOnly = () => SetMetadata('adminOnly', true);
### 13.4. Decorador de Validación de Proveedor
```typescript
// src/common/decorators/validate-provider.decorator.ts
import {
registerDecorator,
ValidationOptions,
ValidatorConstraint,
ValidatorConstraintInterface,
ValidationArguments,
} from 'class-validator';
import { Injectable } from '@nestjs/common';
import { AdapterFactoryService } from '../../adapters/services/adapter-factory.service';

  @ValidatorConstraint({ async: false })
@Injectable()
export class IsValidProviderConstraint implements ValidatorConstraintInterface {
  constructor(private readonly adapterFactory: AdapterFactoryService) {}

  validate(providerId: any, args: ValidationArguments): boolean {
    if (typeof providerId !== 'string') {
  return false;
}

    const availableProviders = this.adapterFactory.getAvailableProviders();
      return availableProviders.includes(providerId.toLowerCase());

}

  defaultMessage(args: ValidationArguments): string {
    const availableProviders = this.adapterFactory.getAvailableProviders();
      return `Provider must be one of: ${availableProviders.join(', ')}`;
  }
}

export function IsValidProvider(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
registerDecorator({
target: object.constructor,
propertyName: propertyName,
options: validationOptions,
constraints: [],
validator: IsValidProviderConstraint,
});
};
}
Este documento completo proporciona una implementación robusta y completa de la arquitectura de integración usando NestJS con todas las mejores prácticas.

## 15. Testing y Calidad

### 14.1. Testing Unitario - Servicio de Productos

```typescript
// src/modules/products/services/product.service.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { ProductService } from './product.service';
import { ProductRepository } from '../repositories/product.repository';
import { ChangeEventService } from '../../sync/services/change-event.service';
import { WatermarkService } from '../../sync/services/watermark.service';
import { Product } from '../../../database/entities/product.entity';
import { CreateProductDto } from '../dto/create-product.dto';
import { ProductStatus } from '../dto/create-product.dto';

describe('ProductService', () => {
    let service: ProductService;
    let productRepository: jest.Mocked<ProductRepository>;
    let changeEventService: jest.Mocked<ChangeEventService>;
    let watermarkService: jest.Mocked<WatermarkService>;
    let eventEmitter: jest.Mocked<EventEmitter2>;

    const mockProduct: Product = {
  id: '123e4567-e89b-12d3-a456-426614174000',
  sku: 'TEST-SKU-001',
  name: 'Test Product',
  description: 'Test Description',
  brand: 'Test Brand',
  categoryId: null,
  basePrice: 99.99,
  salePrice: null,
  currency: 'USD',
  stockQuantity: 10,
  trackInventory: true,
  status: 'active' as const,
  isPublished: true,
  metaTitle: null,
  metaDescription: null,
  tags: ['test'],
  entityWatermark: 1001,
  lastModifiedBy: 'test-provider',
  providerData: {},
  createdAt: new Date('2023-01-01T00:00:00Z'),
  updatedAt: new Date('2023-01-01T00:00:00Z'),
  publishedAt: new Date('2023-01-01T00:00:00Z'),
  variants: [],
  changeEvents: [],
  getEffectivePrice: jest.fn().mockReturnValue(99.99),
  isAvailable: jest.fn().mockReturnValue(true),
  setPublishedAt: jest.fn(),
};

    beforeEach(async () => {
    const mockProductRepository = {
  create: jest.fn(),
  findById: jest.fn(),
  findBySku: jest.fn(),
  findWithPagination: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  findByWatermark: jest.fn(),
  updateStock: jest.fn(),
  bulkUpdateStock: jest.fn(),
};

    const mockChangeEventService = {
    create: jest.fn(),
    };

    const mockWatermarkService = {
    getNextWatermark: jest.fn(),
    };

    const mockEventEmitter = {
    emit: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
    providers: [
  ProductService,
  {
    provide: ProductRepository,
    useValue: mockProductRepository,
  },
  {
    provide: ChangeEventService,
    useValue: mockChangeEventService,
  },
  {
    provide: WatermarkService,
    useValue: mockWatermarkService,
  },
  {
    provide: EventEmitter2,
    useValue: mockEventEmitter,
  },
    ],
    }).compile();

    service = module.get<ProductService>(ProductService);
    productRepository = module.get(ProductRepository);
    changeEventService = module.get(ChangeEventService);
    watermarkService = module.get(WatermarkService);
    eventEmitter = module.get(EventEmitter2);

});

    afterEach(() => {
    jest.clearAllMocks();
});

    describe('create', () => {
    const createProductDto: CreateProductDto = {
  sku: 'TEST-SKU-001',
  name: 'Test Product',
  description: 'Test Description',
  brand: 'Test Brand',
  basePrice: 99.99,
  stockQuantity: 10,
  status: ProductStatus.ACTIVE,
  isPublished: true,
};

    it('should create a product successfully', async () => {
      // Arrange
    productRepository.findBySku.mockResolvedValue(null);
    watermarkService.getNextWatermark.mockResolvedValue(1001);
    productRepository.create.mockResolvedValue(mockProduct);
    changeEventService.create.mockResolvedValue(undefined);

      // Act
    const result = await service.create(createProductDto, 'test-provider');

      // Assert
    expect(productRepository.findBySku).toHaveBeenCalledWith('TEST-SKU-001');
    expect(watermarkService.getNextWatermark).toHaveBeenCalledWith('products');
    expect(productRepository.create).toHaveBeenCalledWith({
  ...createProductDto,
  entityWatermark: 1001,
  lastModifiedBy: 'test-provider',
    });
    expect(changeEventService.create).toHaveBeenCalled();
    expect(eventEmitter.emit).toHaveBeenCalledWith('product.created', {
  product: mockProduct,
  providerId: 'test-provider',
    });
    expect(result).toEqual(mockProduct);
    });

    it('should throw ConflictException if SKU already exists', async () => {
      // Arrange
    productRepository.findBySku.mockResolvedValue(mockProduct);

      // Act & Assert
    await expect(service.create(createProductDto, 'test-provider'))
  .rejects
  .toThrow(ConflictException);

    expect(productRepository.findBySku).toHaveBeenCalledWith('TEST-SKU-001');
    expect(productRepository.create).not.toHaveBeenCalled();
    });

    it('should handle errors during creation', async () => {
      // Arrange
    productRepository.findBySku.mockResolvedValue(null);
    watermarkService.getNextWatermark.mockResolvedValue(1001);
    productRepository.create.mockRejectedValue(new Error('Database error'));

      // Act & Assert
    await expect(service.create(createProductDto, 'test-provider'))
  .rejects
  .toThrow('Database error');
    });

});

    describe('findById', () => {
    it('should return a product if found', async () => {
// Arrange
    productRepository.findById.mockResolvedValue(mockProduct);

      // Act
    const result = await service.findById('123e4567-e89b-12d3-a456-426614174000');

      // Assert
    expect(productRepository.findById).toHaveBeenCalledWith('123e4567-e89b-12d3-a456-426614174000');
    expect(result).toEqual(mockProduct);
    });

    it('should throw NotFoundException if product not found', async () => {
      // Arrange
    productRepository.findById.mockResolvedValue(null);

      // Act & Assert
    await expect(service.findById('non-existent-id'))
  .rejects
  .toThrow(NotFoundException);
    });

});

    describe('updateStock', () => {
    it('should update stock successfully', async () => {
// Arrange
    const updatedProduct = { ...mockProduct, stockQuantity: 20, entityWatermark: 1002 };
  productRepository.findBySku.mockResolvedValue(mockProduct);
  watermarkService.getNextWatermark.mockResolvedValue(1002);
  productRepository.update.mockResolvedValue(updatedProduct);
  changeEventService.create.mockResolvedValue(undefined);

      // Act
    const result = await service.updateStock('TEST-SKU-001', 20, 'test-provider');

      // Assert
    expect(productRepository.findBySku).toHaveBeenCalledWith('TEST-SKU-001');
    expect(watermarkService.getNextWatermark).toHaveBeenCalledWith('products');
    expect(productRepository.update).toHaveBeenCalledWith(mockProduct.id, {
  stockQuantity: 20,
  entityWatermark: 1002,
  lastModifiedBy: 'test-provider',
    });
    expect(changeEventService.create).toHaveBeenCalled();
    expect(eventEmitter.emit).toHaveBeenCalledWith('product.stock.updated', {
  product: updatedProduct,
  previousStock: 10,
  newStock: 20,
  providerId: 'test-provider',
    });
    expect(result).toEqual(updatedProduct);
    });

    it('should return the same product if stock quantity is unchanged', async () => {
      // Arrange
    productRepository.findBySku.mockResolvedValue(mockProduct);

      // Act
    const result = await service.updateStock('TEST-SKU-001', 10, 'test-provider');

      // Assert
    expect(productRepository.findBySku).toHaveBeenCalledWith('TEST-SKU-001');
    expect(watermarkService.getNextWatermark).not.toHaveBeenCalled();
    expect(productRepository.update).not.toHaveBeenCalled();
    expect(result).toEqual(mockProduct);
    });

});

  describe('getProductsForSync', () => {
  it('should return products for synchronization', async () => {
// Arrange
    const products = [mockProduct];
  productRepository.findByWatermark.mockResolvedValue(products);

      // Act
    const result = await service.getProductsForSync('test-provider', 1000, 100);

      // Assert
    expect(productRepository.findByWatermark).toHaveBeenCalledWith(1000, 100);
    expect(result).toEqual({
  products,
  nextWatermark: 1001,
  hasMore: false,
    });
    });

    it('should indicate hasMore when batch size is reached', async () => {
      // Arrange
    const products = Array(100).fill(mockProduct);
    productRepository.findByWatermark.mockResolvedValue(products);

      // Act
    const result = await service.getProductsForSync('test-provider', 1000, 100);

      // Assert
    expect(result.hasMore).toBe(true);
    });

});
});
### 14.2. Testing de Integración - Controlador de Productos
```typescript
// src/modules/products/controllers/product.controller.integration.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { EventEmitterModule } from '@nestjs/event-emitter';
import \* as request from 'supertest';
import { ProductController } from './product.controller';
import { ProductService } from '../services/product.service';
import { ProductRepository } from '../repositories/product.repository';
import { Product } from '../../../database/entities/product.entity';
import { ProductVariant } from '../../../database/entities/product-variant.entity';
import { ChangeEvent } from '../../../database/entities/change-event.entity';
import { SyncControl } from '../../../database/entities/sync-control.entity';
import { CreateProductDto, ProductStatus } from '../dto/create-product.dto';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { ProviderPermissionGuard } from '../../../common/guards/provider-permission.guard';

describe('ProductController (Integration)', () => {
let app: INestApplication;
let productService: ProductService;

    const mockJwtGuard = {
canActivate: jest.fn(() => true),
};

    const mockProviderGuard = {
canActivate: jest.fn(() => true),
};

beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
imports: [
ConfigModule.forRoot({
isGlobal: true,
envFilePath: '.env.test',
}),
TypeOrmModule.forRoot({
type: 'sqlite',
database: ':memory:',
entities: [Product, ProductVariant, ChangeEvent, SyncControl],
synchronize: true,
logging: false,
}),
TypeOrmModule.forFeature([Product, ProductVariant, ChangeEvent, SyncControl]),
EventEmitterModule.forRoot(),
],
controllers: [ProductController],
providers: [
ProductService,
ProductRepository,
{
provide: 'ChangeEventService',
useValue: {
create: jest.fn(),
},
},
{
provide: 'WatermarkService',
useValue: {
  getNextWatermark: jest.fn().mockResolvedValue(1001),
},
},
],
})
.overrideGuard(JwtAuthGuard)
.useValue(mockJwtGuard)
.overrideGuard(ProviderPermissionGuard)
.useValue(mockProviderGuard)
.compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    }));

    await app.init();
    productService = moduleFixture.get<ProductService>(ProductService);

});

afterAll(async () => {
await app.close();
});

beforeEach(async () => {
// Limpiar la base de datos antes de cada test
    const productRepository = app.get<ProductRepository>(ProductRepository);
    const products = await productRepository.findAll();
    for (const product of products) {
await productRepository.delete(product.id);
}
});

describe('POST /products', () => {
    const validProductDto: CreateProductDto = {
sku: 'TEST-SKU-001',
name: 'Test Product',
description: 'Test Description',
brand: 'Test Brand',
basePrice: 99.99,
stockQuantity: 10,
status: ProductStatus.ACTIVE,
isPublished: true,
};

    it('should create a product successfully', async () => {
    const response = await request(app.getHttpServer())
  .post('/products')
  .send(validProductDto)
  .expect(201);

    expect(response.body).toMatchObject({
  success: true,
  message: 'Producto creado exitosamente',
  data: expect.objectContaining({
    sku: 'TEST-SKU-001',
    name: 'Test Product',
    basePrice: 99.99,
    status: 'active',
  }),
    });
    });

    it('should return 400 for invalid data', async () => {
    const invalidDto = {
  ...validProductDto,
  basePrice: -10, // Precio inválido
  sku: '', // SKU vacío
    };

    const response = await request(app.getHttpServer())
  .post('/products')
  .send(invalidDto)
  .expect(400);

    expect(response.body).toMatchObject({
  statusCode: 400,
  message: expect.arrayContaining([
    expect.stringContaining('basePrice'),
    expect.stringContaining('sku'),
  ]),
    });
    });

    it('should return 409 for duplicate SKU', async () => {
      // Crear primer producto
    await request(app.getHttpServer())
  .post('/products')
  .send(validProductDto)
  .expect(201);

      // Intentar crear producto con mismo SKU
    const response = await request(app.getHttpServer())
  .post('/products')
  .send(validProductDto)
  .expect(409);

    expect(response.body).toMatchObject({
  statusCode: 409,
  message: expect.stringContaining('already exists'),
    });
    });

});

describe('GET /products', () => {
beforeEach(async () => {
// Crear productos de prueba
    const products = [
{ ...validProductDto, sku: 'TEST-001', name: 'Product 1' },
{ ...validProductDto, sku: 'TEST-002', name: 'Product 2' },
{ ...validProductDto, sku: 'TEST-003', name: 'Product 3' },
];

    for (const product of products) {
  await productService.create(product, 'test-provider');
    }
    });

    it('should return paginated products', async () => {
    const response = await request(app.getHttpServer())
  .get('/products')
  .query({ page: 1, limit: 2 })
  .expect(200);

    expect(response.body).toMatchObject({
  success: true,
  data: expect.arrayContaining([
    expect.objectContaining({ sku: expect.any(String) }),
  ]),
  pagination: {
    page: 1,
    limit: 2,
    total: 3,
    totalPages: 2,
    hasNext: true,
    hasPrev: false,
  },
    });

    expect(response.body.data).toHaveLength(2);
    });

    it('should filter products by status', async () => {
    const response = await request(app.getHttpServer())
  .get('/products')
  .query({ status: 'active' })
  .expect(200);

    expect(response.body.data.every(p => p.status === 'active')).toBe(true);
    });

});

describe('GET /products/:id', () => {
let createdProduct: any;

    beforeEach(async () => {
    createdProduct = await productService.create(validProductDto, 'test-provider');
    });

    it('should return a product by ID', async () => {
    const response = await request(app.getHttpServer())
  .get(`/products/${createdProduct.id}`)
  .expect(200);

    expect(response.body).toMatchObject({
  success: true,
  data: expect.objectContaining({
    id: createdProduct.id,
    sku: 'TEST-SKU-001',
  }),
    });
    });

    it('should return 404 for non-existent product', async () => {
    const response = await request(app.getHttpServer())
  .get('/products/123e4567-e89b-12d3-a456-426614174000')
  .expect(404);

    expect(response.body).toMatchObject({
  statusCode: 404,
  message: expect.stringContaining('not found'),
    });
    });

});

describe('PATCH /products/:id', () => {
let createdProduct: any;

    beforeEach(async () => {
    createdProduct = await productService.create(validProductDto, 'test-provider');
    });

    it('should update a product successfully', async () => {
    const updateDto = {
  name: 'Updated Product Name',
  basePrice: 199.99,
    };

    const response = await request(app.getHttpServer())
  .patch(`/products/${createdProduct.id}`)
  .send(updateDto)
  .expect(200);

    expect(response.body).toMatchObject({
  success: true,
  message: 'Producto actualizado exitosamente',
  data: expect.objectContaining({
    id: createdProduct.id,
    name: 'Updated Product Name',
    basePrice: 199.99,
  }),
    });
    });

    it('should return 404 for non-existent product', async () => {
    const updateDto = { name: 'Updated Name' };

    const response = await request(app.getHttpServer())
  .patch('/products/123e4567-e89b-12d3-a456-426614174000')
  .send(updateDto)
  .expect(404);

    expect(response.body).toMatchObject({
  statusCode: 404,
  message: expect.stringContaining('not found'),
    });
    });

});

describe('PATCH /products/sku/:sku/stock', () => {
beforeEach(async () => {
await productService.create(validProductDto, 'test-provider');
});

    it('should update stock successfully', async () => {
    const response = await request(app.getHttpServer())
  .patch('/products/sku/TEST-SKU-001/stock')
  .send({ quantity: 50 })
  .expect(200);

    expect(response.body).toMatchObject({
  success: true,
  message: 'Stock actualizado exitosamente',
  data: expect.objectContaining({
    sku: 'TEST-SKU-001',
    stockQuantity: 50,
  }),
    });
    });

    it('should return 400 for invalid quantity', async () => {
    const response = await request(app.getHttpServer())
  .patch('/products/sku/TEST-SKU-001/stock')
  .send({ quantity: -5 })
  .expect(400);

    expect(response.body).toMatchObject({
  statusCode: 400,
    });
    });

});
});
### 14.3. Testing E2E - Flujo Completo de Sincronización
```typescript
// test/sync-flow.e2e-spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { BullModule } from '@nestjs/bullmq';
import \* as request from 'supertest';
import { AppModule } from '../src/app.module';
import { ProductService } from '../src/modules/products/services/product.service';
import { SyncService } from '../src/modules/sync/services/sync.service';
import { WebhookService } from '../src/modules/webhooks/services/webhook.service';
import { QueueService } from '../src/modules/queues/services/queue.service';
import { AdapterFactoryService } from '../src/adapters/services/adapter-factory.service';

  describe('Sync Flow (E2E)', () => {
    let app: INestApplication;
    let productService: ProductService;
    let syncService: SyncService;
    let webhookService: WebhookService;
    let queueService: QueueService;
    let adapterFactory: AdapterFactoryService;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
imports: [AppModule],
}).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    productService = moduleFixture.get<ProductService>(ProductService);
    syncService = moduleFixture.get<SyncService>(SyncService);
    webhookService = moduleFixture.get<WebhookService>(WebhookService);
    queueService = moduleFixture.get<QueueService>(QueueService);
    adapterFactory = moduleFixture.get<AdapterFactoryService>(AdapterFactoryService);

});

  afterAll(async () => {
    await app.close();
});

  describe('Product Creation and Sync Flow', () => {
  it('should complete full product creation and sync flow', async () => {
// 1. Crear un producto
    const productDto = {
  sku: 'E2E-TEST-001',
  name: 'E2E Test Product',
  description: 'End-to-end test product',
  basePrice: 299.99,
  stockQuantity: 100,
  status: 'active',
  isPublished: true,
};

    const createdProduct = await productService.create(productDto, 'vtex');

    expect(createdProduct).toBeDefined();
    expect(createdProduct.sku).toBe('E2E-TEST-001');

      // 2. Verificar que se puede obtener para sincronización
    const syncResult = await productService.getProductsForSync('vtex', 0, 10);

    expect(syncResult.products).toHaveLength(1);
    expect(syncResult.products[0].sku).toBe('E2E-TEST-001');
    expect(syncResult.nextWatermark).toBeGreaterThan(0);

      // 3. Transformar usando adaptador VTEX
    const vtexAdapter = await adapterFactory.getAdapter('vtex');
    const transformResult = await vtexAdapter.transformProductForProvider(createdProduct);

    expect(transformResult.validationErrors).toHaveLength(0);
    expect(transformResult.transformedData).toMatchObject({
  ProductId: 'E2E-TEST-001',
  ProductName: 'E2E Test Product',
  IsActive: true,
    });

      // 4. Simular webhook de pedido desde VTEX
    const vtexOrderPayload = {
  orderId: 'VTEX-ORDER-001',
  status: 'order-completed',
  creationDate: new Date().toISOString(),
  clientProfileData: {
    userProfileId: 'user-123',
    email: 'test@example.com',
    firstName: 'Test',
    lastName: 'User',
    document: '12345678901',
  },
  items: [{
    refId: 'E2E-TEST-001',
    name: 'E2E Test Product',
    quantity: 2,
    price: 29999, // VTEX en centavos
  }],
  totals: {
    total: 59998, // VTEX en centavos
  },
  storePreferencesData: {
    currencyCode: 'USD',
  },
    };

      // 5. Procesar webhook
    const mockSignature = 'sha256=mock-signature';
    const mockRawBody = Buffer.from(JSON.stringify(vtexOrderPayload));

      // Mock de validación de firma para testing
    jest.spyOn(webhookService as any, 'validateSignature').mockReturnValue(true);

    const webhookResult = await webhookService.processVtexWebhook(
  'order-created',
  vtexOrderPayload,
  mockSignature,
  mockRawBody,
    );

    expect(webhookResult.success).toBe(true);
    expect(webhookResult.orderId).toBe('VTEX-ORDER-001');

      // 6. Verificar métricas de colas
    const queueMetrics = await queueService.getAllQueueMetrics();

    expect(queueMetrics).toBeDefined();
    expect(queueMetrics.length).toBeGreaterThan(0);

    const orderProcessingQueue = queueMetrics.find(q => q.queueName === 'order-processing');
    expect(orderProcessingQueue).toBeDefined();

      // 7. Verificar estado de sincronización
    const syncStatus = await syncService.getSyncStatus('vtex');

    expect(syncStatus).toBeDefined();
    expect(syncStatus.length).toBeGreaterThan(0);

    const productsSyncStatus = syncStatus.find(s => s.entityType === 'products');
    expect(productsSyncStatus).toBeDefined();
    expect(productsSyncStatus.providerId).toBe('vtex');
    });

});

    describe('Error Handling Flow', () => {
    it('should handle sync errors gracefully', async () => {
// 1. Intentar sincronización con proveedor inválido
    await expect(syncService.manualSync('invalid-provider', 'products'))
.rejects
.toThrow();

      // 2. Verificar que el estado de sync no se ve afectado
    const syncStatus = await syncService.getSyncStatus();
    const invalidProviderStatus = syncStatus.find(s => s.providerId === 'invalid-provider');

    expect(invalidProviderStatus).toBeUndefined();
    });

    it('should handle webhook validation errors', async () => {
    const invalidPayload = {
  invalid: 'payload',
    };

    const mockSignature = 'invalid-signature';
    const mockRawBody = Buffer.from(JSON.stringify(invalidPayload));

    await expect(webhookService.processVtexWebhook(
  'order-created',
  invalidPayload,
  mockSignature,
  mockRawBody,
    )).rejects.toThrow();
    });

});

    describe('Performance and Scalability', () => {
    it('should handle batch product creation efficiently', async () => {
    const startTime = Date.now();
    const batchSize = 100;
    const products = [];

      // Crear productos en lote
    for (let i = 1; i <= batchSize; i++) {
  const productDto = {
    sku: `BATCH-${i.toString().padStart(3, '0')}`,
    name: `Batch Product ${i}`,
    basePrice: 99.99,
    stockQuantity: 10,
    status: 'active' as const,
  };

  products.push(productService.create(productDto, 'vtex'));
    }

    const createdProducts = await Promise.all(products);
    const endTime = Date.now();
    const duration = endTime - startTime;

    expect(createdProducts).toHaveLength(batchSize);
    expect(duration).toBeLessThan(10000); // Menos de 10 segundos

      // Verificar sincronización en lote
    const syncResult = await productService.getProductsForSync('vtex', 0, batchSize + 10);

    expect(syncResult.products.length).toBeGreaterThanOrEqual(batchSize);
    });

    it('should handle concurrent webhook processing', async () => {
    const concurrentWebhooks = 10;
    const webhookPromises = [];

    for (let i = 1; i <= concurrentWebhooks; i++) {
  const payload = {
    orderId: `CONCURRENT-ORDER-${i}`,
    status: 'order-completed',
    creationDate: new Date().toISOString(),
    clientProfileData: {
    userProfileId: `user-${i}`,
    email: `test${i}@example.com`,
    firstName: 'Test',
    lastName: 'User',
    document: '12345678901',
    },
    items: [{
    refId: 'BATCH-001',
    name: 'Batch Product 1',
    quantity: 1,
    price: 9999,
    }],
    totals: { total: 9999 },
    storePreferencesData: { currencyCode: 'USD' },
  };

  const mockSignature = `sha256=mock-signature-${i}`;
  const mockRawBody = Buffer.from(JSON.stringify(payload));

  webhookPromises.push(
    webhookService.processVtexWebhook(
    'order-created',
    payload,
    mockSignature,
    mockRawBody,
    )
  );
    }

    const results = await Promise.allSettled(webhookPromises);
    const successfulWebhooks = results.filter(r => r.status === 'fulfilled').length;

    expect(successfulWebhooks).toBe(concurrentWebhooks);
    });

});
});

### 14.4. Configuración de Testing
```typescript
// jest.config.js
module.exports = {
moduleFileExtensions: ['js', 'json', 'ts'],
rootDir: '.',
testEnvironment: 'node',
testRegex: '._\\.spec\\.ts$',
  transform: {
    '^.+\\.(t|j)s$': 'ts-jest',
},
collectCoverageFrom: [
'src/\*\*/_.(t|j)s',
'!src/**/\*.spec.ts',
'!src/**/_.interface.ts',
'!src/\*\*/_.dto.ts',
'!src/**/\*.entity.ts',
'!src/**/index.ts',
'!src/main.ts',
],
coverageDirectory: './coverage',
coverageReporters: ['text', 'lcov', 'html'],
coverageThreshold: {
global: {
branches: 70,
functions: 70,
lines: 70,
statements: 70,
},
},
testPathIgnorePatterns: ['/node_modules/', '/dist/'],
setupFilesAfterEnv: ['<rootDir>/test/setup.ts'],
globalSetup: '<rootDir>/test/global-setup.ts',
globalTeardown: '<rootDir>/test/global-teardown.ts',
projects: [
{
displayName: 'unit',
testMatch: ['<rootDir>/src/**/*.spec.ts'],
},
{
displayName: 'integration',
testMatch: ['<rootDir>/src/**/*.integration.spec.ts'],
},
{
displayName: 'e2e',
testMatch: ['<rootDir>/test/**/*.e2e-spec.ts'],
},
],
};
```typescript
// test/setup.ts
    import { ConfigService } from '@nestjs/config';

// Mock global de ConfigService para tests
    jest.mock('@nestjs/config');

    const mockConfigService = {
  get: jest.fn((key: string, defaultValue?: any) => {
    const config = {
'app.port': 3000,
'app.jwtSecret': 'test-secret',
'database.host': 'localhost',
'database.port': 5432,
'providers.vtex.apiKey': 'test-vtex-key',
'providers.vtex.webhookSecret': 'test-vtex-secret',
'providers.shopify.apiKey': 'test-shopify-key',
'providers.shopify.webhookSecret': 'test-shopify-secret',
'queue.concurrency': 1,
};
  return config[key] || defaultValue;
}),
};

(ConfigService as jest.Mock).mockImplementation(() => mockConfigService);

// Mock de Redis para tests
    jest.mock('ioredis', () => {
  return jest.fn().mockImplementation(() => ({
    get: jest.fn(),
    set: jest.fn(),
    setex: jest.fn(),
    del: jest.fn(),
    incr: jest.fn(),
    keys: jest.fn(),
    ping: jest.fn().mockResolvedValue('PONG'),
    quit: jest.fn(),
}));
});

// Mock de EventEmitter2
    jest.mock('@nestjs/event-emitter', () => ({
    EventEmitterModule: {
    forRoot: jest.fn().mockReturnValue({}),
},
    EventEmitter2: jest.fn().mockImplementation(() => ({
    emit: jest.fn(),
    on: jest.fn(),
    off: jest.fn(),
})),
}));

// Configuración global para todos los tests
    beforeAll(() => {
    process.env.NODE_ENV = 'test';
    process.env.JWT_SECRET = 'test-secret';
    process.env.DB_HOST = 'localhost';
    process.env.DB_PORT = '5432';
    process.env.DB_USERNAME = 'test';
    process.env.DB_PASSWORD = 'test';
    process.env.DB_DATABASE = 'test_db';
});

// Limpiar mocks después de cada test
    afterEach(() => {
    jest.clearAllMocks();
});
```typescript
// test/global-setup.ts
export default async (): Promise<void> => {
console.log('Setting up test environment...');

// Configurar base de datos de test si es necesario
process.env.NODE_ENV = 'test';
process.env.DB_DATABASE = 'integration_test_db';

// Otras configuraciones globales de test
};
```typescript
// test/global-teardown.ts
    export default async (): Promise<void> => {
  console.log('Tearing down test environment...');

// Limpiar recursos globales si es necesario
};
````

## 16. Documentación API

### 15.1. Configuración de Swagger

````typescript
// src/main.ts
import { NestFactory } from '@nestjs/core';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';

  async function bootstrap() {
    const app = await NestFactory.create(AppModule, {
logger: ['error', 'warn', 'log', 'debug', 'verbose'],
});

    const configService = app.get(ConfigService);

// Configuración global
app.enableCors({
origin: true,
methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
credentials: true,
});

app.setGlobalPrefix(configService.get('app.apiPrefix', 'api/v1'));

// Versionado de API
app.enableVersioning({
type: VersioningType.URI,
defaultVersion: '1',
});

// Pipes globales
app.useGlobalPipes(
new ValidationPipe({
whitelist: true,
forbidNonWhitelisted: true,
transform: true,
validateCustomDecorators: true,
transformOptions: {
enableImplicitConversion: true,
},
}),
);

// Interceptors globales
app.useGlobalInterceptors(
new LoggingInterceptor(),
new TransformInterceptor(),
);

// Configuración de Swagger
    const swaggerConfig = new DocumentBuilder()
.setTitle('Integration Platform API')
.setDescription(`

## Plataforma de Integración Empresarial

Esta API proporciona servicios de integración entre sistemas ERP y múltiples proveedores de e-commerce.

### Características principales:

- **Sincronización Bidireccional**: Flujo de datos entre ERP y proveedores
- **Múltiples Proveedores**: Soporte para VTEX, Shopify, y más
- **Webhooks**: Notificaciones en tiempo real
- **Adaptadores**: Transformaciones específicas por proveedor
- **Colas de Procesamiento**: Manejo asíncrono y confiable
- **Monitoreo**: Métricas y alertas integradas

### Autenticación

La API utiliza JWT Bearer tokens para autenticación:

\`\`\`
Authorization: Bearer <token>
\`\`\`

### Códigos de Respuesta

- **200 OK**: Operación exitosa
- **201 Created**: Recurso creado exitosamente
- **400 Bad Request**: Datos de entrada inválidos
- **401 Unauthorized**: Token requerido o inválido
- **403 Forbidden**: Permisos insuficientes
- **404 Not Found**: Recurso no encontrado
- **409 Conflict**: Conflicto con recurso existente
- **429 Too Many Requests**: Límite de tasa excedido
- **500 Internal Server Error**: Error interno del servidor

### Paginación

Las respuestas paginadas incluyen información adicional:

\`\`\`json
{
"success": true,
"data": [...],
"pagination": {
"page": 1,
"limit": 10,
"total": 100,
"totalPages": 10,
"hasNext": true,
"hasPrev": false
}
}
\`\`\`

### Watermarks

Para sincronización incremental, utiliza watermarks:

- Cada entidad (productos, pedidos) tiene su propio watermark
- Los watermarks son secuenciales y únicos por entidad
- Utiliza el \`nextWatermark\` de la respuesta para la siguiente consulta

### Rate Limiting

La API implementa límites de tasa por proveedor:

- **Requests por minuto**: Varía según el proveedor
- **Requests por hora**: Límites más altos para operaciones bulk
- Headers de respuesta incluyen información de límites

### Webhooks

Para recibir notificaciones en tiempo real:

1. Registra tu endpoint de webhook
2. Configura el secret para validación de firmas
3. Implementa validación de firmas en tu endpoint
4. Responde con HTTP 200 para confirmar recepción

### Códigos de Error Comunes

| Código                        | Descripción                      |
| ----------------------------- | -------------------------------- |
| \`VALIDATION_ERROR\`          | Datos de entrada inválidos       |
| \`PROVIDER_NOT_FOUND\`        | Proveedor no soportado           |
| \`INSUFFICIENT_PERMISSIONS\`  | Permisos insuficientes           |
| \`WEBHOOK_VALIDATION_FAILED\` | Firma de webhook inválida        |
| \`SYNC_IN_PROGRESS\`          | Sincronización ya en curso       |
| \`ADAPTER_ERROR\`             | Error en transformación de datos |

`)
.setVersion('1.0.0')
.addBearerAuth(
{
type: 'http',
scheme: 'bearer',
bearerFormat: 'JWT',
name: 'JWT',
description: 'Enter JWT token',
in: 'header',
},
'JWT-auth',
)
.addApiKey(
{
type: 'apiKey',
name: 'X-API-Key',
in: 'header',
description: 'API Key for provider authentication',
},
'API-Key',
)
.addServer(
configService.get('app.baseUrl', 'http://localhost:3000'),
'Development Server',
)
.addServer(
configService.get('app.stagingUrl', 'https://staging-api.integration.com'),
'Staging Server',
)
.addServer(
configService.get('app.productionUrl', 'https://api.integration.com'),
'Production Server',
)
.addTag('Products', 'Gestión de productos y catálogo')
.addTag('Synchronization', 'Servicios de sincronización de datos')
.addTag('Webhooks', 'Recepción y procesamiento de webhooks')
.addTag('Queue Management', 'Gestión de colas de procesamiento')
.addTag('Health', 'Monitoreo y estado del sistema')
.addTag('Authentication', 'Autenticación y autorización')
.build();

    const document = SwaggerModule.createDocument(app, swaggerConfig, {
operationIdFactory: (controllerKey: string, methodKey: string) => methodKey,
deepScanRoutes: true,
});

// Personalizar el documento generado
document.components.schemas = {
...document.components.schemas,
Error: {
type: 'object',
properties: {
statusCode: {
type: 'number',
example: 400,
},
message: {
oneOf: [
{ type: 'string' },
{ type: 'array', items: { type: 'string' } },
],
example: 'Validation failed',
},
error: {
type: 'string',
example: 'Bad Request',
},
timestamp: {
type: 'string',
format: 'date-time',
example: '2023-01-01T00:00:00.000Z',
},
path: {
type: 'string',
example: '/api/v1/products',
},
},
},
};

SwaggerModule.setup('api/docs', app, document, {
swaggerOptions: {
persistAuthorization: true,
displayRequestDuration: true,
docExpansion: 'none',
filter: true,
showRequestHeaders: true,
syntaxHighlight: {
activate: true,
theme: 'agate',
},
tryItOutEnabled: true,
},
customCss: `  .swagger-ui .topbar { display: none }
    .swagger-ui .info { margin: 20px 0 }
    .swagger-ui .scheme-container { background: #f7f7f7; padding: 15px }`,
customSiteTitle: 'Integration Platform API Documentation',
customfavIcon: '/favicon.ico',
});

// Swagger JSON endpoint
SwaggerModule.setup('api/docs-json', app, document);

    const port = configService.get('app.port', 3000);
await app.listen(port);

console.log(`🚀 Application is running on: http://localhost:${port}`);
console.log(`📚 API Documentation: http://localhost:${port}/api/docs`);
console.log(`📄 API JSON: http://localhost:${port}/api/docs-json`);
}

bootstrap().catch((error) => {
console.error('Error starting application:', error);
process.exit(1);
});
### 15.2. DTOs Documentados con Swagger
```typescript
// src/modules/products/dto/product-response.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class ProductVariantResponseDto {
  @ApiProperty({
  description: 'ID único de la variante',
  example: '123e4567-e89b-12d3-a456-426614174001',
  format: 'uuid',
})
  readonly id: string;

  @ApiProperty({
  description: 'SKU de la variante',
  example: 'PROD-001-RED-L',
  maxLength: 100,
})
  readonly sku: string;

  @ApiProperty({
  description: 'Nombre de la variante',
  example: 'Camiseta Roja Talla L',
  maxLength: 300,
})
  readonly name: string;

  @ApiProperty({
  description: 'Precio de la variante',
  example: 29.99,
  type: 'number',
  format: 'decimal',
})
  readonly price: number;

  @ApiProperty({
  description: 'Precio de oferta (opcional)',
  example: 24.99,
  type: 'number',
  format: 'decimal',
  required: false,
})
  readonly salePrice?: number;

  @ApiProperty({
  description: 'Cantidad en stock',
  example: 150,
  minimum: 0,
})
  readonly stockQuantity: number;

  @ApiProperty({
  description: 'Estado de la variante',
  enum: ['active', 'inactive', 'draft'],
  example: 'active',
})
  readonly status: string;

  @ApiProperty({
  description: 'Atributos específicos de la variante',
  example: { color: 'red', size: 'L', material: 'cotton' },
  type: 'object',
  additionalProperties: true,
})
  readonly attributes: Record<string, any>;

  @ApiProperty({
  description: 'Fecha de creación',
  example: '2023-01-01T00:00:00.000Z',
  type: 'string',
  format: 'date-time',
})
  readonly createdAt: Date;

  @ApiProperty({
  description: 'Fecha de última actualización',
  example: '2023-01-01T12:00:00.000Z',
  type: 'string',
  format: 'date-time',
})
  readonly updatedAt: Date;
}

export class ProductResponseDto {
  @ApiProperty({
  description: 'ID único del producto',
  example: '123e4567-e89b-12d3-a456-426614174000',
  format: 'uuid',
})
  readonly id: string;

  @ApiProperty({
  description: 'SKU del producto',
  example: 'PROD-001',
  maxLength: 100,
})
  readonly sku: string;

  @ApiProperty({
  description: 'Nombre del producto',
  example: 'Camiseta Premium',
  maxLength: 500,
})
  readonly name: string;

  @ApiProperty({
  description: 'Descripción detallada del producto',
  example: 'Camiseta de algodón 100% orgánico, disponible en múltiples colores y tallas',
  required: false,
})
  readonly description?: string;

  @ApiProperty({
  description: 'Marca del producto',
  example: 'Premium Brand',
  maxLength: 200,
  required: false,
})
  readonly brand?: string;

  @ApiProperty({
  description: 'ID de la categoría',
  example: '123e4567-e89b-12d3-a456-426614174002',
  format: 'uuid',
  required: false,
})
  readonly categoryId?: string;

  @ApiProperty({
  description: 'Precio base del producto',
  example: 29.99,
  type: 'number',
  format: 'decimal',
  minimum: 0,
})
  readonly basePrice: number;

  @ApiProperty({
  description: 'Precio de oferta (opcional)',
  example: 24.99,
  type: 'number',
  format: 'decimal',
  minimum: 0,
  required: false,
})
  readonly salePrice?: number;

  @ApiProperty({
  description: 'Código de moneda ISO 4217',
  example: 'USD',
  maxLength: 3,
  pattern: '^[A-Z]{3}$',
})
  readonly currency: string;

  @ApiProperty({
  description: 'Cantidad en stock',
  example: 100,
  minimum: 0,
})
  readonly stockQuantity: number;

  @ApiProperty({
  description: 'Indica si se debe rastrear el inventario',
  example: true,
})
  readonly trackInventory: boolean;

  @ApiProperty({
  description: 'Estado del producto',
  enum: ['active', 'inactive', 'draft'],
  example: 'active',
})
  readonly status: string;

  @ApiProperty({
  description: 'Indica si el producto está publicado',
  example: true,
})
  readonly isPublished: boolean;

  @ApiProperty({
  description: 'Título meta para SEO',
  example: 'Camiseta Premium - Algodón Orgánico',
  maxLength: 200,
  required: false,
})
  readonly metaTitle?: string;

  @ApiProperty({
  description: 'Descripción meta para SEO',
  example: 'Descubre nuestra camiseta premium de algodón 100% orgánico. Comodidad y estilo en una prenda.',
  required: false,
})
  readonly metaDescription?: string;

  @ApiProperty({
  description: 'Etiquetas del producto',
  example: ['ropa', 'camiseta', 'algodón', 'premium'],
  type: [String],
  required: false,
})
  readonly tags?: string[];

  @ApiProperty({
  description: 'Marca de agua para sincronización',
  example: 1001,
  type: 'integer',
})
  readonly entityWatermark: number;

  @ApiProperty({
  description: 'ID del último usuario/proveedor que modificó el producto',
  example: 'vtex-provider',
  maxLength: 100,
  required: false,
})
  readonly lastModifiedBy?: string;

  @ApiProperty({
  description: 'Datos específicos de cada proveedor',
  example: {
  vtex: { ProductId: 'PROD-001', BrandName: 'Premium Brand' },
  shopify: { id: 123456, vendor: 'Premium Brand' },
},
  type: 'object',
  additionalProperties: true,
})
  readonly providerData: Record<string, any>;

  @ApiProperty({
  description: 'Fecha de creación',
  example: '2023-01-01T00:00:00.000Z',
  type: 'string',
  format: 'date-time',
})
  readonly createdAt: Date;

  @ApiProperty({
  description: 'Fecha de última actualización',
  example: '2023-01-01T12:00:00.000Z',
  type: 'string',
  format: 'date-time',
})
  readonly updatedAt: Date;

  @ApiProperty({
  description: 'Fecha de publicación (si está publicado)',
  example: '2023-01-01T08:00:00.000Z',
  type: 'string',
  format: 'date-time',
  required: false,
})
  readonly publishedAt?: Date;

  @ApiProperty({
  description: 'Variantes del producto',
  type: [ProductVariantResponseDto],
  required: false,
})
  @Type(() => ProductVariantResponseDto)
  readonly variants?: ProductVariantResponseDto[];
}
### 15.3. Respuestas de Error Documentadas
```typescript
// src/common/dto/error-response.dto.ts
import { ApiProperty } from '@nestjs/swagger';

export class ValidationErrorDto {
  @ApiProperty({
description: 'Campo que falló la validación',
example: 'basePrice',
})
  readonly field: string;

  @ApiProperty({
description: 'Mensaje de error de validación',
example: 'basePrice must be greater than 0',
})
  readonly message: string;

  @ApiProperty({
description: 'Valor que falló la validación',
example: -10,
})
  readonly value: any;
}

export class ErrorResponseDto {
  @ApiProperty({
description: 'Código de estado HTTP',
example: 400,
})
  readonly statusCode: number;

  @ApiProperty({
description: 'Mensaje de error',
oneOf: [
{ type: 'string', example: 'Validation failed' },
{
type: 'array',
items: { type: 'string' },
example: ['basePrice must be greater than 0', 'sku should not be empty'],
},
],
})
  readonly message: string | string[];

  @ApiProperty({
description: 'Tipo de error',
example: 'Bad Request',
})
  readonly error: string;

  @ApiProperty({
description: 'Timestamp del error',
example: '2023-01-01T00:00:00.000Z',
type: 'string',
format: 'date-time',
})
  readonly timestamp: string;

  @ApiProperty({
description: 'Ruta de la API donde ocurrió el error',
example: '/api/v1/products',
})
  readonly path: string;

  @ApiProperty({
description: 'Detalles adicionales de validación',
type: [ValidationErrorDto],
required: false,
})
  readonly details?: ValidationErrorDto[];
}

export class ConflictErrorResponseDto extends ErrorResponseDto {
  @ApiProperty({
description: 'Código de estado HTTP',
example: 409,
})
  readonly statusCode: 409;

  @ApiProperty({
description: 'Mensaje de conflicto',
example: 'Product with SKU PROD-001 already exists',
})
  readonly message: string;

  @ApiProperty({
description: 'Tipo de error',
example: 'Conflict',
})
  readonly error: 'Conflict';

  @ApiProperty({
description: 'Recurso que causa el conflicto',
example: { sku: 'PROD-001', id: '123e4567-e89b-12d3-a456-426614174000' },
required: false,
})
  readonly conflictingResource?: any;
}

export class NotFoundErrorResponseDto extends ErrorResponseDto {
  @ApiProperty({
description: 'Código de estado HTTP',
example: 404,
})
  readonly statusCode: 404;

  @ApiProperty({
description: 'Mensaje de recurso no encontrado',
example: 'Product with ID 123e4567-e89b-12d3-a456-426614174000 not found',
})
  readonly message: string;

  @ApiProperty({
description: 'Tipo de error',
example: 'Not Found',
})
  readonly error: 'Not Found';

  @ApiProperty({
description: 'Tipo de recurso no encontrado',
example: 'Product',
required: false,
})
  readonly resourceType?: string;

  @ApiProperty({
description: 'ID del recurso no encontrado',
example: '123e4567-e89b-12d3-a456-426614174000',
required: false,
})
  readonly resourceId?: string;
}

export class UnauthorizedErrorResponseDto extends ErrorResponseDto {
  @ApiProperty({
description: 'Código de estado HTTP',
example: 401,
})
  readonly statusCode: 401;

  @ApiProperty({
description: 'Mensaje de error de autenticación',
example: 'Token de acceso requerido',
})
  readonly message: string;

  @ApiProperty({
description: 'Tipo de error',
example: 'Unauthorized',
})
  readonly error: 'Unauthorized';
}

export class ForbiddenErrorResponseDto extends ErrorResponseDto {
  @ApiProperty({
description: 'Código de estado HTTP',
example: 403,
})
  readonly statusCode: 403;

  @ApiProperty({
description: 'Mensaje de error de autorización',
example: 'Permiso requerido: products:create',
})
  readonly message: string;

  @ApiProperty({
description: 'Tipo de error',
example: 'Forbidden',
})
  readonly error: 'Forbidden';

  @ApiProperty({
description: 'Permiso requerido',
example: 'products:create',
required: false,
})
  readonly requiredPermission?: string;
}

export class TooManyRequestsErrorResponseDto extends ErrorResponseDto {
  @ApiProperty({
description: 'Código de estado HTTP',
example: 429,
})
  readonly statusCode: 429;

  @ApiProperty({
description: 'Mensaje de límite de tasa excedido',
example: 'Too many requests, please try again later',
})
  readonly message: string;

  @ApiProperty({
description: 'Tipo de error',
example: 'Too Many Requests',
})
  readonly error: 'Too Many Requests';

  @ApiProperty({
description: 'Tiempo en segundos hasta que se pueda intentar de nuevo',
example: 60,
required: false,
})
  readonly retryAfter?: number;

  @ApiProperty({
description: 'Límite de requests por ventana de tiempo',
example: 100,
required: false,
})
  readonly limit?: number;

  @ApiProperty({
description: 'Tiempo restante en la ventana actual (segundos)',
example: 45,
required: false,
})
  readonly remaining?: number;
}
### 15.4. Ejemplos de Respuestas
```typescript
// src/common/decorators/api-responses.decorator.ts
import { applyDecorators } from '@nestjs/common';
import { ApiResponse, ApiResponseOptions } from '@nestjs/swagger';
import {
  ErrorResponseDto,
  ConflictErrorResponseDto,
  NotFoundErrorResponseDto,
  UnauthorizedErrorResponseDto,
  ForbiddenErrorResponseDto,
  TooManyRequestsErrorResponseDto,
} from '../dto/error-response.dto';

export function ApiCommonResponses() {
  return applyDecorators(
  ApiResponse({
  status: 400,
  description: 'Datos de entrada inválidos',
  type: ErrorResponseDto,
  example: {
  statusCode: 400,
  message: ['basePrice must be greater than 0', 'sku should not be empty'],
  error: 'Bad Request',
  timestamp: '2023-01-01T00:00:00.000Z',
  path: '/api/v1/products',
},
}),
  ApiResponse({
  status: 401,
  description: 'Token de acceso requerido o inválido',
  type: UnauthorizedErrorResponseDto,
  example: {
  statusCode: 401,
  message: 'Token de acceso requerido',
  error: 'Unauthorized',
  timestamp: '2023-01-01T00:00:00.000Z',
  path: '/api/v1/products',
},
}),
  ApiResponse({
  status: 403,
  description: 'Permisos insuficientes',
  type: ForbiddenErrorResponseDto,
  example: {
  statusCode: 403,
  message: 'Permiso requerido: products:create',
  error: 'Forbidden',
  timestamp: '2023-01-01T00:00:00.000Z',
  path: '/api/v1/products',
  requiredPermission: 'products:create',
},
}),
  ApiResponse({
  status: 429,
  description: 'Límite de tasa excedido',
  type: TooManyRequestsErrorResponseDto,
  example: {
  statusCode: 429,
  message: 'Too many requests, please try again later',
  error: 'Too Many Requests',
  timestamp: '2023-01-01T00:00:00.000Z',
  path: '/api/v1/products',
  retryAfter: 60,
  limit: 100,
  remaining: 0,
},
}),
  ApiResponse({
  status: 500,
  description: 'Error interno del servidor',
  type: ErrorResponseDto,
  example: {
  statusCode: 500,
  message: 'Internal server error',
  error: 'Internal Server Error',
  timestamp: '2023-01-01T00:00:00.000Z',
  path: '/api/v1/products',
},
}),
);
}

export function ApiNotFoundResponse(resourceType: string = 'Resource') {
  return ApiResponse({
status: 404,
description: `${resourceType} no encontrado`,
type: NotFoundErrorResponseDto,
example: {
statusCode: 404,
message: `${resourceType} with ID 123e4567-e89b-12d3-a456-426614174000 not found`,
error: 'Not Found',
timestamp: '2023-01-01T00:00:00.000Z',
path: '/api/v1/products/123e4567-e89b-12d3-a456-426614174000',
resourceType,
resourceId: '123e4567-e89b-12d3-a456-426614174000',
},
});
}

export function ApiConflictResponse(resourceType: string = 'Resource') {
  return ApiResponse({
status: 409,
description: `${resourceType} ya existe`,
type: ConflictErrorResponseDto,
example: {
statusCode: 409,
message: `${resourceType} with SKU PROD-001 already exists`,
error: 'Conflict',
timestamp: '2023-01-01T00:00:00.000Z',
path: '/api/v1/products',
conflictingResource: { sku: 'PROD-001', id: '123e4567-e89b-12d3-a456-426614174000' },
},
});
}

export function ApiCreatedResponse<T>(
description: string,
type?: any,
example?: T,
): MethodDecorator {
  return ApiResponse({
status: 201,
description,
type,
example: example || {
success: true,
message: 'Recurso creado exitosamente',
timestamp: '2023-01-01T00:00:00.000Z',
data: {
id: '123e4567-e89b-12d3-a456-426614174000',
// ... otros campos
},
},
});
}

export function ApiPaginatedResponse<T>(
description: string,
type?: any,
example?: T,
): MethodDecorator {
  return ApiResponse({
status: 200,
description,
type,
example: example || {
success: true,
message: 'Datos obtenidos exitosamente',
timestamp: '2023-01-01T00:00:00.000Z',
data: [
{
id: '123e4567-e89b-12d3-a456-426614174000',
// ... campos del recurso
},
],
pagination: {
page: 1,
limit: 10,
total: 100,
totalPages: 10,
hasNext: true,
hasPrev: false,
},
},
});
}
### 15.5. Aplicación de Decoradores en Controladores
```typescript
// src/modules/products/controllers/product.controller.ts (actualizado con documentación)
import {
Controller,
Get,
Post,
Body,
Patch,
Param,
Delete,
Query,
UseGuards,
UseInterceptors,
HttpStatus,
HttpCode,
ParseUUIDPipe,
ValidationPipe,
Logger,
} from '@nestjs/common';
import {
ApiTags,
ApiOperation,
ApiParam,
ApiQuery,
ApiBearerAuth,
ApiBody,
ApiConsumes,
ApiProduces,
ApiExtraModels,
} from '@nestjs/swagger';
import { ProductService } from '../services/product.service';
import { CreateProductDto, UpdateProductDto } from '../dto';
import { ProductResponseDto } from '../dto/product-response.dto';
import { PaginationDto, BaseResponseDto, PaginatedResponseDto } from '../../../common/dto/base.dto';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { ProviderPermissionGuard } from '../../../common/guards/provider-permission.guard';
import { LoggingInterceptor } from '../../../common/interceptors/logging.interceptor';
import { TransformInterceptor } from '../../../common/interceptors/transform.interceptor';
import { CurrentProvider } from '../../../common/decorators/current-provider.decorator';
import { RequirePermission } from '../../../common/decorators/require-permission.decorator';
import {
ApiCommonResponses,
ApiNotFoundResponse,
ApiConflictResponse,
ApiCreatedResponse,
ApiPaginatedResponse,
} from '../../../common/decorators/api-responses.decorator';

@ApiTags('Products')
  @ApiBearerAuth()
  @ApiExtraModels(ProductResponseDto, CreateProductDto, UpdateProductDto)
@Controller('products')
  @UseGuards(JwtAuthGuard, ProviderPermissionGuard)
  @UseInterceptors(LoggingInterceptor, TransformInterceptor)
  @ApiCommonResponses()
export class ProductController {
  private readonly logger = new Logger(ProductController.name);

  constructor(private readonly productService: ProductService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @RequirePermission('products:create')
  @ApiOperation({
summary: 'Crear un nuevo producto',
description: `
Crea un nuevo producto en el catálogo. El producto se sincronizará automáticamente
con los proveedores configurados mediante webhooks y/o sincronización incremental.

### Validaciones:

- El SKU debe ser único en el sistema
- El precio base debe ser mayor a 0
- El nombre es obligatorio
- El estado debe ser válido (active, inactive, draft)

### Comportamiento:

1. Se validan los datos de entrada
2. Se verifica que el SKU no exista
3. Se asigna un watermark único para sincronización
4. Se registra el evento de cambio
5. Se disparan webhooks a proveedores suscritos
6. Se emite evento interno para procesamiento adicional

### Datos específicos por proveedor:

Puedes incluir datos específicos para cada proveedor en el campo \`providerData\`.
Estos datos se utilizarán durante la transformación y sincronización.
`,
})
  @ApiCreatedResponse(
'Producto creado exitosamente',
ProductResponseDto,
{
success: true,
message: 'Producto creado exitosamente',
timestamp: '2023-01-01T00:00:00.000Z',
data: {
id: '123e4567-e89b-12d3-a456-426614174000',
sku: 'PROD-001',
name: 'Producto de Ejemplo',
description: 'Descripción del producto',
brand: 'Marca Premium',
basePrice: 99.99,
stockQuantity: 100,
status: 'active',
isPublished: true,
entityWatermark: 1001,
createdAt: '2023-01-01T00:00:00.000Z',
updatedAt: '2023-01-01T00:00:00.000Z',
},
},
)
  @ApiConflictResponse('Producto')
  @ApiBody({
type: CreateProductDto,
description: 'Datos del producto a crear',
examples: {
producto_basico: {
summary: 'Producto Básico',
description: 'Ejemplo de producto con campos mínimos requeridos',
value: {
sku: 'BASIC-001',
name: 'Producto Básico',
basePrice: 29.99,
stockQuantity: 50,
status: 'active',
},
},
producto_completo: {
summary: 'Producto Completo',
description: 'Ejemplo de producto con todos los campos opcionales',
value: {
sku: 'PREMIUM-001',
name: 'Producto Premium',
description: 'Descripción detallada del producto premium con características especiales',
brand: 'Premium Brand',
categoryId: '123e4567-e89b-12d3-a456-426614174002',
basePrice: 199.99,
salePrice: 149.99,
stockQuantity: 25,
currency: 'USD',
status: 'active',
isPublished: true,
trackInventory: true,
tags: ['premium', 'oferta', 'destacado'],
variants: [
{
sku: 'PREMIUM-001-RED-L',
name: 'Producto Premium Rojo L',
price: 199.99,
salePrice: 149.99,
stockQuantity: 10,
attributes: {
color: 'rojo',
size: 'L',
material: 'algodón',
},
},
],
providerData: {
vtex: {
CategoryId: 'vtex-category-123',
BrandName: 'Premium Brand',
},
shopify: {
product_type: 'Clothing',
vendor: 'Premium Brand',
},
},
},
},
producto_con_variantes: {
summary: 'Producto con Variantes',
description: 'Ejemplo de producto con múltiples variantes',
value: {
sku: 'TSHIRT-001',
name: 'Camiseta Clásica',
description: 'Camiseta de algodón disponible en múltiples colores y tallas',
brand: 'Fashion Brand',
basePrice: 24.99,
stockQuantity: 0, // Stock manejado por variantes
status: 'active',
isPublished: true,
variants: [
{
sku: 'TSHIRT-001-RED-S',
name: 'Camiseta Clásica Roja S',
price: 24.99,
stockQuantity: 15,
attributes: { color: 'red', size: 'S' },
},
{
sku: 'TSHIRT-001-RED-M',
name: 'Camiseta Clásica Roja M',
price: 24.99,
stockQuantity: 20,
attributes: { color: 'red', size: 'M' },
},
{
sku: 'TSHIRT-001-BLUE-S',
name: 'Camiseta Clásica Azul S',
price: 24.99,
stockQuantity: 12,
attributes: { color: 'blue', size: 'S' },
},
],
},
},
},
})
  @ApiConsumes('application/json')
  @ApiProduces('application/json')
  async create(
  @Body(ValidationPipe) createProductDto: CreateProductDto,
  @CurrentProvider() providerId: string,
): Promise<BaseResponseDto<ProductResponseDto>> {
    const product = await this.productService.create(createProductDto, providerId);
  return new BaseResponseDto(product, 'Producto creado exitosamente');
}

  @Get()
  @RequirePermission('products:read')
  @ApiOperation({
summary: 'Obtener lista paginada de productos',
description: `
Obtiene una lista paginada de productos con filtros opcionales.

### Filtros disponibles:

- **status**: Filtrar por estado (active, inactive, draft)
- **brand**: Filtrar por marca
- **categoryId**: Filtrar por categoría
- **isPublished**: Filtrar por estado de publicación
- **tags**: Filtrar por etiquetas (separadas por coma)

### Paginación:

- **page**: Número de página (por defecto: 1)
- **limit**: Elementos por página (por defecto: 10, máximo: 100)

### Ordenamiento:

Los productos se ordenan por fecha de actualización (más recientes primero).

### Respuesta:

La respuesta incluye los datos paginados y información de paginación completa.
`,
})
  @ApiPaginatedResponse(
'Lista de productos obtenida exitosamente',
ProductResponseDto,
)
  @ApiQuery({
name: 'page',
required: false,
type: Number,
description: 'Número de página',
example: 1,
schema: { minimum: 1 },
})
  @ApiQuery({
name: 'limit',
required: false,
type: Number,
description: 'Elementos por página',
example: 10,
schema: { minimum: 1, maximum: 100 },
})
  @ApiQuery({
name: 'status',
required: false,
enum: ['active', 'inactive', 'draft'],
description: 'Filtrar por estado del producto',
example: 'active',
})
  @ApiQuery({
name: 'brand',
required: false,
type: String,
description: 'Filtrar por marca',
example: 'Premium Brand',
})
  @ApiQuery({
name: 'categoryId',
required: false,
type: String,
format: 'uuid',
description: 'Filtrar por ID de categoría',
example: '123e4567-e89b-12d3-a456-426614174002',
})
  @ApiQuery({
name: 'isPublished',
required: false,
type: Boolean,
description: 'Filtrar por estado de publicación',
example: true,
})
  @ApiQuery({
name: 'tags',
required: false,
type: String,
description: 'Filtrar por etiquetas (separadas por coma)',
example: 'premium,oferta,destacado',
})
  async findAll(
  @Query(ValidationPipe) pagination: PaginationDto,
  @Query('status') status?: string,
  @Query('brand') brand?: string,
  @Query('categoryId', new ParseUUIDPipe({ optional: true })) categoryId?: string,
  @Query('isPublished') isPublished?: boolean,
  @Query('tags') tags?: string,
): Promise<PaginatedResponseDto<ProductResponseDto>> {
    const filters: any = {};

    if (status) filters.status = status;
    if (brand) filters.brand = brand;
    if (categoryId) filters.categoryId = categoryId;
    if (isPublished !== undefined) filters.isPublished = isPublished === true;
    if (tags) filters.tags = tags.split(',').map(tag => tag.trim());

      return this.productService.findAll(pagination, filters);

}

  @Get(':id')
  @RequirePermission('products:read')
  @ApiOperation({
summary: 'Obtener producto por ID',
description: `
Obtiene un producto específico por su ID único.

### Respuesta:

Incluye toda la información del producto, incluyendo:

- Datos básicos del producto
- Variantes (si las tiene)
- Datos específicos de proveedores
- Metadatos de sincronización

### Casos de uso:

- Visualización de detalles de producto
- Verificación de datos antes de actualización
- Obtención de watermark para sincronización
  `,
  })
  @ApiParam({
  name: 'id',
  type: 'string',
  format: 'uuid',
  description: 'ID único del producto',
  example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiCreatedResponse(
  'Producto encontrado',
  ProductResponseDto,
  )
  @ApiNotFoundResponse('Producto')
  async findOne(
  @Param('id', ParseUUIDPipe) id: string,
  ): Promise<BaseResponseDto<ProductResponseDto>> {
  const product = await this.productService.findById(id);
  return new BaseResponseDto(product, 'Producto encontrado');
  }

  @Get('sku/:sku')
  @RequirePermission('products:read')
  @ApiOperation({
  summary: 'Obtener producto por SKU',
  description: `
  Obtiene un producto específico por su SKU (Stock Keeping Unit).

### Ventajas sobre búsqueda por ID:

- El SKU es más legible y memorizable
- Útil para integraciones externas
- Facilita la búsqueda manual

### Casos de uso:

- Búsqueda desde sistemas externos
- Verificación de existencia por SKU
- Integración con códigos de barras
  `,
  })
  @ApiParam({
  name: 'sku',
  type: 'string',
  description: 'SKU único del producto',
  example: 'PROD-001',
  schema: { maxLength: 100 },
  })
  @ApiCreatedResponse(
  'Producto encontrado',
  ProductResponseDto,
  )
  @ApiNotFoundResponse('Producto')
  async findBySku(
  @Param('sku') sku: string,
  ): Promise<BaseResponseDto<ProductResponseDto>> {
  const product = await this.productService.findBySku(sku);
  return new BaseResponseDto(product, 'Producto encontrado');
  }

  @Patch(':id')
  @RequirePermission('products:update')
  @ApiOperation({
  summary: 'Actualizar producto',
  description: `
  Actualiza un producto existente. Solo se actualizan los campos proporcionados.

### Comportamiento:

1. Se validan los datos de entrada
2. Se verifica que el producto exista
3. Se actualizan solo los campos proporcionados
4. Se asigna un nuevo watermark para sincronización
5. Se registra el evento de cambio con los campos modificados
6. Se disparan webhooks con información de cambios
7. Se emite evento interno con diferencias detectadas

### Campos actualizables:

- Información básica (nombre, descripción, marca)
- Precios (base, oferta)
- Stock y configuración de inventario
- Estado y publicación
- Metadatos SEO
- Etiquetas
- Datos específicos de proveedores

### Nota:

El SKU no se puede modificar una vez creado el producto.
`,
})
  @ApiParam({
name: 'id',
type: 'string',
format: 'uuid',
description: 'ID único del producto a actualizar',
example: '123e4567-e89b-12d3-a456-426614174000',
})
  @ApiBody({
type: UpdateProductDto,
description: 'Campos a actualizar del producto',
examples: {
actualizacion_precio: {
summary: 'Actualizar Precio',
description: 'Ejemplo de actualización solo de precios',
value: {
basePrice: 129.99,
salePrice: 99.99,
},
},
actualizacion_stock: {
summary: 'Actualizar Stock',
description: 'Ejemplo de actualización de inventario',
value: {
stockQuantity: 75,
trackInventory: true,
},
},
actualizacion_completa: {
summary: 'Actualización Completa',
description: 'Ejemplo de actualización de múltiples campos',
value: {
name: 'Producto Premium Actualizado',
description: 'Nueva descripción con características mejoradas',
basePrice: 149.99,
salePrice: 119.99,
stockQuantity: 50,
status: 'active',
isPublished: true,
tags: ['premium', 'actualizado', 'mejorado'],
providerData: {
vtex: {
MetaTagDescription: 'Meta descripción actualizada para VTEX',
},
},
},
},
},
})
  @ApiCreatedResponse(
'Producto actualizado exitosamente',
ProductResponseDto,
)
  @ApiNotFoundResponse('Producto')
  async update(
  @Param('id', ParseUUIDPipe) id: string,
  @Body(ValidationPipe) updateProductDto: UpdateProductDto,
  @CurrentProvider() providerId: string,
): Promise<BaseResponseDto<ProductResponseDto>> {
    const product = await this.productService.update(id, updateProductDto, providerId);
  return new BaseResponseDto(product, 'Producto actualizado exitosamente');
}

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequirePermission('products:delete')
  @ApiOperation({
summary: 'Eliminar producto',
description: `
Elimina un producto del catálogo.

### ⚠️ Advertencia:

Esta operación es **irreversible**. El producto y todas sus variantes serán eliminados permanentemente.

### Comportamiento:

1. Se verifica que el producto exista
2. Se eliminan todas las variantes asociadas
3. Se asigna un watermark para sincronizar la eliminación
4. Se registra el evento de eliminación
5. Se disparan webhooks de eliminación a proveedores
6. Se emite evento interno de eliminación

### Consideraciones:

- Los pedidos existentes que referencien este producto no se ven afectados
- Los datos históricos de sincronización se mantienen
- Los proveedores recibirán notificación de eliminación

### Alternativa:

Considera cambiar el estado a 'inactive' en lugar de eliminar si necesitas mantener referencias históricas.
`,
})
  @ApiParam({
name: 'id',
type: 'string',
format: 'uuid',
description: 'ID único del producto a eliminar',
example: '123e4567-e89b-12d3-a456-426614174000',
})
  @ApiResponse({
status: 204,
description: 'Producto eliminado exitosamente',
})
  @ApiNotFoundResponse('Producto')
  async remove(
  @Param('id', ParseUUIDPipe) id: string,
  @CurrentProvider() providerId: string,
): Promise<void> {
await this.productService.delete(id, providerId);
}

  @Patch('sku/:sku/stock')
  @RequirePermission('products:update')
  @ApiOperation({
summary: 'Actualizar stock de producto por SKU',
description: `
Actualiza únicamente la cantidad en stock de un producto específico.

### Ventajas:

- Operación optimizada para actualizaciones frecuentes de stock
- Endpoint específico para sistemas de inventario
- Menor overhead que actualización completa

### Comportamiento:

1. Busca el producto por SKU
2. Actualiza solo el campo de stock
3. Asigna watermark específico para cambio de stock
4. Registra evento específico de actualización de stock
5. Dispara webhook específico de stock (si está configurado)
6. Emite evento interno de cambio de stock

### Casos de uso:

- Integración con sistemas de inventario
- Actualizaciones automáticas de stock
- Sincronización en tiempo real de disponibilidad
  `,
  })
  @ApiParam({
  name: 'sku',
  type: 'string',
  description: 'SKU único del producto',
  example: 'PROD-001',
  schema: { maxLength: 100 },
  })
  @ApiBody({
  schema: {
  type: 'object',
  properties: {
  quantity: {
  type: 'number',
  minimum: 0,
  description: 'Nueva cantidad en stock',
  example: 50,
  },
  },
  required: ['quantity'],
  },
  examples: {
  stock_bajo: {
  summary: 'Stock Bajo',
  description: 'Actualizar a stock bajo',
  value: { quantity: 5 },
  },
  restock: {
  summary: 'Restock',
  description: 'Reposición de inventario',
  value: { quantity: 100 },
  },
  sin_stock: {
  summary: 'Sin Stock',
  description: 'Marcar como agotado',
  value: { quantity: 0 },
  },
  },
  })
  @ApiCreatedResponse(
  'Stock actualizado exitosamente',
  ProductResponseDto,
  )
  @ApiNotFoundResponse('Producto')
  async updateStock(
  @Param('sku') sku: string,
  @Body('quantity') quantity: number,
  @CurrentProvider() providerId: string,
  ): Promise<BaseResponseDto<ProductResponseDto>> {
  const product = await this.productService.updateStock(sku, quantity, providerId);
  return new BaseResponseDto(product, 'Stock actualizado exitosamente');
  }
  }
  15.6 Configuración de Documentación Adicional
  typescript// src/config/swagger.config.ts
  import { DocumentBuilder } from '@nestjs/swagger';

export const createSwaggerConfig = () => {
  return new DocumentBuilder()
.setTitle('Integration Platform API')
.setDescription(`

# Plataforma de Integración Empresarial

## Introducción

Esta API facilita la integración entre sistemas ERP y múltiples proveedores de e-commerce,
proporcionando sincronización bidireccional de datos, transformaciones automáticas y
notificaciones en tiempo real.

## Arquitectura

\`\`\`
ERP ←→ Sincronizador ←→ API Gateway ←→ Servicios ←→ Adaptadores ←→ Proveedores
↓ ↓
Base Datos Sistema Colas
\`\`\`

## Proveedores Soportados

- **VTEX**: Plataforma de e-commerce empresarial
- **Shopify**: Plataforma de e-commerce para PyMEs
- **Salesforce**: CRM y automatización de marketing

## Guías de Implementación

### 1. Autenticación

Obtén un token JWT mediante el endpoint de autenticación:

\`\`\`javascript
    const response = await fetch('/api/v1/auth/login', {
method: 'POST',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify({
providerId: 'vtex',
apiKey: 'your-api-key',
apiSecret: 'your-api-secret'
})
});

    const { token } = await response.json();
\`\`\`

### 2. Crear un Producto

\`\`\`javascript
    const product = await fetch('/api/v1/products', {
method: 'POST',
headers: {
'Content-Type': 'application/json',
'Authorization': \`Bearer \${token}\`
},
body: JSON.stringify({
sku: 'PROD-001',
name: 'Mi Producto',
basePrice: 99.99,
stockQuantity: 100,
status: 'active'
})
});
\`\`\`

### 3. Sincronización Incremental

\`\`\`javascript
// Obtener productos modificados desde el último watermark
    const sync = await fetch(\`/api/v1/sync/products/delta?watermark=\${lastWatermark}&limit=100\`, {
headers: { 'Authorization': \`Bearer \${token}\` }
});

    const { data, nextWatermark } = await sync.json();

// Procesar productos y guardar el nuevo watermark
// lastWatermark = nextWatermark;
\`\`\`

### 4. Configurar Webhooks

\`\`\`javascript
    const webhook = await fetch('/api/v1/webhooks/subscriptions', {
method: 'POST',
headers: {
'Content-Type': 'application/json',
'Authorization': \`Bearer \${token}\`
},
body: JSON.stringify({
webhookUrl: 'https://tu-servidor.com/webhook',
events: ['product.created', 'product.updated', 'order.created'],
secretKey: 'your-webhook-secret'
})
});
\`\`\`

## Mejores Prácticas

### Manejo de Errores

Siempre verifica el status code y maneja errores apropiadamente:

\`\`\`javascript
    const response = await fetch('/api/v1/products', { /_ ... _/ });

    if (!response.ok) {
    const error = await response.json();

    switch (response.status) {
    case 400:
console.error('Datos inválidos:', error.message);
break;
    case 401:
console.error('Token expirado, renovar autenticación');
break;
    case 429:
console.error('Límite excedido, esperar:', error.retryAfter);
break;
    default:
console.error('Error:', error.message);
}
}
\`\`\`

### Paginación Eficiente

Para listas grandes, utiliza paginación:

\`\`\`javascript
let page = 1;
let hasMore = true;

while (hasMore) {
    const response = await fetch(\`/api/v1/products?page=\${page}&limit=100\`);
    const { data, pagination } = await response.json();

// Procesar productos
data.forEach(product => processProduct(product));

hasMore = pagination.hasNext;
page++;
}
\`\`\`

### Sincronización Robusta

Implementa reintentos y manejo de errores:

\`\`\`javascript
  async function syncWithRetry(watermark, maxRetries = 3) {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
    const response = await fetch(\`/api/v1/sync/products/delta?watermark=\${watermark}\`);

    if (response.ok) {
  return await response.json();
    }

    if (response.status === 429) {
  // Rate limit, esperar más tiempo
  await sleep(Math.pow(2, attempt) * 1000);
  continue;
    }

      throw new Error(\`HTTP \${response.status}\`);

    } catch (error) {
    if (attempt === maxRetries) throw error;

      // Backoff exponencial
    await sleep(Math.pow(2, attempt) * 1000);
    }

}
}
\`\`\`

## Códigos de Ejemplo por Lenguaje

### Python

\`\`\`python
import requests
import time

class IntegrationClient:
def **init**(self, base_url, token):
self.base_url = base_url
self.headers = {
'Authorization': f'Bearer {token}',
'Content-Type': 'application/json'
}

    def create_product(self, product_data):
  response = requests.post(
    f'{self.base_url}/products',
    json=product_data,
    headers=self.headers
  )
  response.raise_for_status()
  return response.json()

    def sync_products(self, watermark=0, limit=100):
  response = requests.get(
    f'{self.base_url}/sync/products/delta',
    params={'watermark': watermark, 'limit': limit},
    headers=self.headers
  )
  response.raise_for_status()
  return response.json()

\`\`\`

### PHP

\`\`\`php

<?php

class IntegrationClient {
   private $baseUrl;
   private $token;

   public function __construct($baseUrl, $token) {
     $this->baseUrl = $baseUrl;
     $this->token = $token;
   }

   public function createProduct($productData) {
     $ch = curl_init();

     curl_setopt_array($ch, [
     CURLOPT_URL => $this->baseUrl . '/products',
     CURLOPT_RETURNTRANSFER => true,
     CURLOPT_POST => true,
     CURLOPT_POSTFIELDS => json_encode($productData),
     CURLOPT_HTTPHEADER => [
       'Authorization: Bearer ' . $this->token,
       'Content-Type: application/json'
     ]
     ]);

     $response = curl_exec($ch);
     $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
     curl_close($ch);

     if ($httpCode !== 201) {
     throw new Exception('Error creating product: ' . $response);
     }

     return json_decode($response, true);
   }

   public function syncProducts($watermark = 0, $limit = 100) {
     $url = $this->baseUrl . '/sync/products/delta?' .
      http_build_query(['watermark' => $watermark, 'limit' => $limit]);

     $ch = curl_init();

     curl_setopt_array($ch, [
     CURLOPT_URL => $url,
     CURLOPT_RETURNTRANSFER => true,
     CURLOPT_HTTPHEADER => [
       'Authorization: Bearer ' . $this->token
     ]
     ]);

     $response = curl_exec($ch);
     $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
     curl_close($ch);

     if ($httpCode !== 200) {
     throw new Exception('Error syncing products: ' . $response);
     }

     return json_decode($response, true);
   }
}
\`\`\`

### Java

\`\`\`java
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.net.URI;
import com.fasterxml.jackson.databind.ObjectMapper;

  public class IntegrationClient {
   private final String baseUrl;
   private final String token;
   private final HttpClient httpClient;
   private final ObjectMapper objectMapper;

   public IntegrationClient(String baseUrl, String token) {
     this.baseUrl = baseUrl;
     this.token = token;
     this.httpClient = HttpClient.newHttpClient();
     this.objectMapper = new ObjectMapper();
   }

   public ProductResponse createProduct(CreateProductRequest productData)
     throws Exception {
     String json = objectMapper.writeValueAsString(productData);

     HttpRequest request = HttpRequest.newBuilder()
     .uri(URI.create(baseUrl + "/products"))
     .header("Authorization", "Bearer " + token)
     .header("Content-Type", "application/json")
     .POST(HttpRequest.BodyPublishers.ofString(json))
     .build();

     HttpResponse<String> response = httpClient.send(request,
     HttpResponse.BodyHandlers.ofString());

     if (response.statusCode() != 201) {
     throw new RuntimeException("Error creating product: " +
       response.body());
     }

     return objectMapper.readValue(response.body(), ProductResponse.class);
   }

   public SyncResponse syncProducts(long watermark, int limit)
     throws Exception {
     String url = String.format("%s/sync/products/delta?watermark=%d&limit=%d",
     baseUrl, watermark, limit);

     HttpRequest request = HttpRequest.newBuilder()
     .uri(URI.create(url))
     .header("Authorization", "Bearer " + token)
     .GET()
     .build();

     HttpResponse<String> response = httpClient.send(request,
     HttpResponse.BodyHandlers.ofString());

     if (response.statusCode() != 200) {
     throw new RuntimeException("Error syncing products: " +
       response.body());
     }

     return objectMapper.readValue(response.body(), SyncResponse.class);
   }
}
\`\`\`

## Webhooks

### Validación de Firmas

Para validar webhooks entrantes, verifica la firma HMAC:

\`\`\`javascript
    const crypto = require('crypto');

function validateWebhookSignature(payload, signature, secret) {
   const expectedSignature = crypto
     .createHmac('sha256', secret)
     .update(JSON.stringify(payload))
     .digest('hex');

   return signature === \`sha256=\${expectedSignature}\`;
}

// En tu endpoint de webhook
app.post('/webhook', (req, res) => {
   const signature = req.headers['x-webhook-signature'];
   const isValid = validateWebhookSignature(req.body, signature, 'your-secret');

   if (!isValid) {
     return res.status(401).json({ error: 'Invalid signature' });
   }

   // Procesar webhook
   console.log('Webhook received:', req.body);
   res.status(200).json({ received: true });
});
\`\`\`

## Monitoreo y Debugging

### Logs de Request/Response

Habilita logging detallado para debugging:

\`\`\`javascript
    const client = new IntegrationClient({
   baseUrl: 'https://api.integration.com',
   token: 'your-token',
   debug: true, // Habilita logs detallados
   timeout: 30000 // 30 segundos timeout
});

// Los logs incluirán:
// - Request URL y headers
// - Request body (datos sensibles censurados)
// - Response status y headers
// - Response body
// - Tiempo de respuesta
\`\`\`

### Health Checks

Implementa health checks en tu integración:

\`\`\`javascript
  async function checkIntegrationHealth() {
   try {
     const response = await fetch('/api/v1/health');
     const health = await response.json();

     console.log('Integration health:', health);

     // Verificar estado de proveedores
     for (const [provider, status] of Object.entries(health.providers)) {
     if (!status.healthy) {
       console.warn(\`Provider \${provider} is unhealthy: \${status.message}\`);
     }
     }

     return health.status === 'healthy';

   } catch (error) {
     console.error('Health check failed:', error);
     return false;
   }
}

// Ejecutar cada 5 minutos
  setInterval(checkIntegrationHealth, 5 * 60 * 1000);
\`\`\`

## Límites y Cuotas

### Rate Limits por Proveedor

| Proveedor | Requests/min | Requests/hora | Requests/día |
|-----------|--------------|---------------|--------------|
| VTEX      | 100          | 5,000         | 100,000      |
| Shopify   | 200          | 10,000        | 200,000      |
| Salesforce| 150          | 7,500         | 150,000      |

### Manejo de Rate Limits

\`\`\`javascript
  async function apiCallWithRateLimit(url, options) {
   const response = await fetch(url, options);

   if (response.status === 429) {
     const retryAfter = parseInt(response.headers.get('retry-after') || '60');
     console.log(\`Rate limited, waiting \${retryAfter} seconds\`);

     await new Promise(resolve => setTimeout(resolve, retryAfter * 1000));
     return apiCallWithRateLimit(url, options); // Retry
   }

   return response;
}
\`\`\`

## Casos de Uso Comunes

### 1. Sincronización Inicial (Full Sync)

\`\`\`javascript
  async function fullSync() {
   let watermark = 0;
   let hasMore = true;
   let totalSynced = 0;

   while (hasMore) {
     const response = await client.syncProducts(watermark, 1000);

     // Procesar productos
     for (const product of response.data) {
     await processProduct(product);
     totalSynced++;
     }

     watermark = response.nextWatermark;
     hasMore = response.hasMore;

     console.log(\`Synced \${totalSynced} products so far...\`);

     // Pausa para evitar rate limits
     await sleep(1000);
   }

   console.log(\`Full sync completed: \${totalSynced} products\`);
}
\`\`\`

### 2. Sincronización Incremental Periódica

\`\`\`javascript
class IncrementalSync {
   constructor(client, storageKey = 'lastWatermark') {
     this.client = client;
     this.storageKey = storageKey;
   }

   async syncSince(lastWatermark) {
     const response = await this.client.syncProducts(lastWatermark);

     // Procesar cambios
     for (const product of response.data) {
     await this.processProductChange(product);
     }

     // Guardar nuevo watermark
     await this.saveWatermark(response.nextWatermark);

     return {
     processed: response.data.length,
     nextWatermark: response.nextWatermark,
     hasMore: response.hasMore
     };
   }

   async processProductChange(product) {
     // Lógica específica de tu aplicación
     console.log(\`Processing product change: \${product.sku}\`);
   }

   async saveWatermark(watermark) {
     // Implementar persistencia (DB, file, etc.)
     localStorage.setItem(this.storageKey, watermark.toString());
   }

   async getLastWatermark() {
     const saved = localStorage.getItem(this.storageKey);
     return saved ? parseInt(saved) : 0;
   }
}

// Uso
    const sync = new IncrementalSync(client);

// Ejecutar cada 10 minutos
  setInterval(async () => {
   const lastWatermark = await sync.getLastWatermark();
   const result = await sync.syncSince(lastWatermark);

   console.log(\`Incremental sync: \${result.processed} changes processed\`);
}, 10 * 60 * 1000);
\`\`\`

### 3. Manejo de Webhooks Bidireccionales

\`\`\`javascript
// Webhook entrante desde proveedor
app.post('/webhook/order-created', async (req, res) => {
   try {
     // Validar signature
     if (!validateSignature(req.body, req.headers['x-signature'])) {
     return res.status(401).json({ error: 'Invalid signature' });
     }

     // Procesar pedido
     const order = req.body;
     await processIncomingOrder(order);

     // Responder éxito
     res.status(200).json({
     received: true,
     orderId: order.id,
     processedAt: new Date().toISOString()
     });

   } catch (error) {
     console.error('Webhook processing failed:', error);
     res.status(500).json({ error: 'Processing failed' });
   }
});

  async function processIncomingOrder(order) {
   // 1. Validar datos del pedido
   if (!order.id || !order.items || order.items.length === 0) {
     throw new Error('Invalid order data');
   }

   // 2. Actualizar inventario local
   for (const item of order.items) {
     await updateLocalInventory(item.sku, -item.quantity);
   }

   // 3. Sincronizar con ERP
   await syncOrderToERP(order);

   // 4. Enviar confirmación
   await sendOrderConfirmation(order);
}
\`\`\`

## Troubleshooting

### Problemas Comunes

#### 1. Error 401 - Unauthorized

**Causa**: Token expirado o inválido
**Solución**: Renovar token de autenticación

\`\`\`javascript
  async function refreshTokenIfNeeded(client) {
   try {
     // Hacer request de prueba
     await client.getProducts({ limit: 1 });
   } catch (error) {
     if (error.status === 401) {
     // Token expirado, renovar
     const newToken = await client.refreshToken();
     client.setToken(newToken);
     }
   }
}
\`\`\`

#### 2. Error 429 - Too Many Requests

**Causa**: Límite de tasa excedido
**Solución**: Implementar backoff exponencial

\`\`\`javascript
  async function retryWithBackoff(fn, maxRetries = 3) {
   for (let attempt = 1; attempt <= maxRetries; attempt++) {
     try {
     return await fn();
     } catch (error) {
     if (error.status !== 429 || attempt === maxRetries) {
       throw error;
     }

     const delay = Math.min(1000 * Math.pow(2, attempt), 30000);
     console.log(\`Rate limited, waiting \${delay}ms before retry \${attempt}\`);
     await sleep(delay);
     }
   }
}
\`\`\`

#### 3. Webhooks No Recibidos

**Posibles causas**:
- URL del webhook incorrecta
- Firma de validación fallando
- Endpoint no respondiendo HTTP 200
- Firewall bloqueando requests

**Debugging**:
\`\`\`javascript
// Endpoint de prueba para webhooks
app.post('/webhook/test', (req, res) => {
   console.log('Webhook received:');
   console.log('Headers:', req.headers);
   console.log('Body:', JSON.stringify(req.body, null, 2));

   res.status(200).json({
     received: true,
     timestamp: new Date().toISOString(),
     headers: req.headers,
     bodySize: JSON.stringify(req.body).length
   });
});
\`\`\`

### Herramientas de Debugging

#### 1. Request/Response Logging

\`\`\`javascript
    const originalFetch = fetch;

global.fetch = async (url, options = {}) => {
   const startTime = Date.now();

   console.log(\`📤 Request: \${options.method || 'GET'} \${url}\`);
   console.log('Headers:', options.headers);

   if (options.body) {
     console.log('Body:', options.body);
   }

   try {
     const response = await originalFetch(url, options);
     const duration = Date.now() - startTime;

     console.log(\`📥 Response: \${response.status} (\${duration}ms)\`);
     console.log('Headers:', Object.fromEntries(response.headers.entries()));

     return response;
   } catch (error) {
     console.error(\`❌ Request failed: \${error.message}\`);
     throw error;
   }
};
\`\`\`

#### 2. Webhook Testing Tool

\`\`\`javascript
// Herramienta para testear webhooks localmente
    const express = require('express');
    const ngrok = require('ngrok');

  async function createWebhookTestServer() {
   const app = express();
   app.use(express.json());

   app.post('/webhook/:provider/:event', (req, res) => {
     console.log(\`\\n🔔 Webhook received: \${req.params.provider}/\${req.params.event}\`);
     console.log('Timestamp:', new Date().toISOString());
     console.log('Headers:', JSON.stringify(req.headers, null, 2));
     console.log('Body:', JSON.stringify(req.body, null, 2));

     res.status(200).json({ received: true });
   });

   const server = app.listen(3001);
   const publicUrl = await ngrok.connect(3001);

   console.log(\`🌐 Webhook test server running at: \${publicUrl}\`);
   console.log(\`Use this URL for webhook configuration: \${publicUrl}/webhook/{provider}/{event}\`);

   return { server, publicUrl };
}

// Uso
createWebhookTestServer();
\`\`\`

## Soporte y Recursos

### Enlaces Útiles

- **Documentación Técnica**: [https://docs.integration.com](https://docs.integration.com)
- **Status Page**: [https://status.integration.com](https://status.integration.com)
- **GitHub Examples**: [https://github.com/integration-platform/examples](https://github.com/integration-platform/examples)
- **Community Forum**: [https://community.integration.com](https://community.integration.com)

### Contacto

- **Email Técnico**: [developers@integration.com](mailto:developers@integration.com)
- **Soporte**: [support@integration.com](mailto:support@integration.com)
- **Emergencias**: [emergency@integration.com](mailto:emergency@integration.com)

### SDKs Oficiales

- **Node.js**: \`npm install @integration-platform/node-sdk\`
- **Python**: \`pip install integration-platform-sdk\`
- **PHP**: \`composer require integration-platform/php-sdk\`
- **Java**: Maven/Gradle disponible

---

*Esta documentación se actualiza regularmente. Última actualización: ${new Date().toISOString()}*
`)
   .setVersion('1.0.0')
   .addBearerAuth()
   .addApiKey({
     type: 'apiKey',
     name: 'X-API-Key',
     in: 'header',
   }, 'API-Key')
   .addTag('Products', 'Gestión de productos y catálogo')
   .addTag('Synchronization', 'Servicios de sincronización de datos')
   .addTag('Webhooks', 'Recepción y procesamiento de webhooks')
   .addTag('Queue Management', 'Gestión de colas de procesamiento')
   .addTag('Health', 'Monitoreo y estado del sistema')
   .build();
};
15.7 Scripts de Generación de Documentación
```typescript
// scripts/generate-docs.ts
import { NestFactory } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { writeFileSync } from 'fs';
import { AppModule } from '../src/app.module';

  async function generateDocs() {
  const app = await NestFactory.create(AppModule, { logger: false });

  const config = new DocumentBuilder()
    .setTitle('Integration Platform API')
    .setDescription('Comprehensive API documentation')
    .setVersion('1.0.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);

  // Generar archivo JSON
  writeFileSync('./docs/api-spec.json', JSON.stringify(document, null, 2));

  // Generar archivo YAML
  const yaml = require('js-yaml');
  writeFileSync('./docs/api-spec.yaml', yaml.dump(document));

  // Generar documentación en Markdown
  const markdownDoc = generateMarkdownDocs(document);
  writeFileSync('./docs/API.md', markdownDoc);

  console.log('✅ Documentation generated successfully');
  console.log('📄 JSON: ./docs/api-spec.json');
  console.log('📄 YAML: ./docs/api-spec.yaml');
  console.log('📄 Markdown: ./docs/API.md');

  await app.close();
}

    function generateMarkdownDocs(document: any): string {
  let markdown = `# ${document.info.title}\n\n`;
  markdown += `${document.info.description}\n\n`;
  markdown += `**Version:** ${document.info.version}\n\n`;

  // Generar tabla de contenidos
  markdown += '## Table of Contents\n\n';

  for (const [path, methods] of Object.entries(document.paths)) {
    for (const [method, operation] of Object.entries(methods as any)) {
    if (operation.summary) {
  markdown += `- [${method.toUpperCase()} ${path}](#${method}-${path.replace(/[{}\/]/g, '').replace(/\s+/g, '-').toLowerCase()})\n`;
    }
    }
  }

  markdown += '\n## Endpoints\n\n';

  // Generar documentación de endpoints
  for (const [path, methods] of Object.entries(document.paths)) {
    for (const [method, operation] of Object.entries(methods as any)) {
    if (operation.summary) {
  markdown += `### ${method.toUpperCase()} ${path}\n\n`;
  markdown += `**Summary:** ${operation.summary}\n\n`;

  if (operation.description) {
    markdown += `**Description:**\n${operation.description}\n\n`;
  }

  if (operation.parameters && operation.parameters.length > 0) {
    markdown += '**Parameters:**\n\n';
    markdown += '| Name | Type | Required | Description |\n';
    markdown += '|------|------|----------|-------------|\n';

    for (const param of operation.parameters) {
    markdown += `| ${param.name} | ${param.schema?.type || param.type} | ${param.required ? 'Yes' : 'No'} | ${param.description || '-'} |\n`;
    }
    markdown += '\n';
  }

  if (operation.responses) {
    markdown += '**Responses:**\n\n';

    for (const [statusCode, response] of Object.entries(operation.responses)) {
    markdown += `**${statusCode}** - ${response.description}\n\n`;

    if (response.content?.['application/json']?.example) {
      markdown += '```json\n';
      markdown += JSON.stringify(response.content['application/json'].example, null, 2);
      markdown += '\n```\n\n';
    }
    }
  }

  markdown += '---\n\n';
    }
    }
  }

  return markdown;
}

generateDocs().catch(console.error);
````

### 15.8 Package.json Scripts

```json
{
  "scripts": {
    "build": "nest build",
    "format": "prettier --write \"src/**/*.ts\" \"test/**/*.ts\"",
    "start": "nest start",
    "start:dev": "nest start --watch",
    "start:debug": "nest start --debug --watch",
    "start:prod": "node dist/main",
    "lint": "eslint \"{src,apps,libs,test}/**/*.ts\" --fix",
    "test": "jest",
    "test:watch": "jest --watch",
    "test:cov": "jest --coverage",
    "test:debug": "node --inspect-brk -r tsconfig-paths/register -r ts-node/register node_modules/.bin/jest --runInBand",
    "test:e2e": "jest --config ./test/jest-e2e.json",
    "test:integration": "jest --config ./test/jest-integration.json",
    "docs:generate": "ts-node scripts/generate-docs.ts",
    "docs:serve": "swagger-ui-serve docs/api-spec.json",
    "docs:validate": "swagger-validator docs/api-spec.json",
    "typecheck": "tsc --noEmit",
    "prebuild": "rimraf dist",
    "postbuild": "npm run docs:generate",
    "migrate": "npm run build && npx typeorm migration:run",
    "migrate:create": "npx typeorm migration:create",
    "migrate:revert": "npx typeorm migration:revert",
    "seed": "ts-node scripts/seed.ts",
    "docker:build": "docker build -t integration-platform .",
    "docker:run": "docker run -p 3000:3000 integration-platform",
    "compose:up": "docker-compose up -d",
    "compose:down": "docker-compose down",
    "compose:logs": "docker-compose logs -f",
    "clean": "rimraf dist node_modules",
    "health": "curl http://localhost:3000/health"
  }
}
```

## 17. CI/CD y Deployment

### 16.1. GitHub Actions Workflow

```yaml
# .github/workflows/ci.yml
name: CI

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main, develop]

jobs:
  main:
    runs-on: ubuntu-latest

    services:
      postgres:
        image: postgres:15
        env:
          POSTGRES_PASSWORD: postgres
          POSTGRES_DB: test_db
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
        ports:
          - 5432:5432

      redis:
        image: redis:7
        options: >-
          --health-cmd "redis-cli ping"
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
        ports:
          - 6379:6379

    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 18
          cache: "npm"

      - name: Install dependencies
        run: npm ci

      - name: Run lint
        run: npx nx affected --target=lint --parallel=3

      - name: Run tests
        run: npx nx affected --target=test --parallel=3 --ci --code-coverage
        env:
          DATABASE_URL: postgresql://postgres:postgres@localhost:5432/test_db
          REDIS_URL: redis://localhost:6379

      - name: Build applications
        run: npx nx affected --target=build --parallel=3

      - name: Upload coverage reports
        uses: codecov/codecov-action@v3
        with:
          directory: ./coverage
```

### 16.2. Dockerfile para cada aplicación

```dockerfile
# apps/api/Dockerfile
FROM node:18-alpine AS builder

WORKDIR /app
COPY package*.json ./
COPY nx.json ./
COPY tsconfig.base.json ./

RUN npm ci

COPY . .
RUN npx nx build api --prod

FROM node:18-alpine AS runtime

WORKDIR /app
COPY --from=builder /app/dist/apps/api ./
COPY --from=builder /app/node_modules ./node_modules

EXPOSE 3000
CMD ["node", "main.js"]
```

### 16.3. Kubernetes Deployment

```yaml
# k8s/api-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: ecommerce-api
spec:
  replicas: 3
  selector:
    matchLabels:
      app: ecommerce-api
  template:
    metadata:
      labels:
        app: ecommerce-api
    spec:
      containers:
        - name: api
          image: ecommerce-api:latest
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
              memory: "256Mi"
              cpu: "250m"
            limits:
              memory: "512Mi"
              cpu: "500m"
          livenessProbe:
            httpGet:
              path: /health
              port: 3000
          readinessProbe:
            httpGet:
              path: /health/ready
              port: 3000

---
apiVersion: v1
kind: Service
metadata:
  name: ecommerce-api-service
spec:
  selector:
    app: ecommerce-api
  ports:
    - protocol: TCP
      port: 80
      targetPort: 3000
  type: LoadBalancer
```

## Características Principales del Monorepo

### 17.1. Configuración OpenAPI/Swagger

```typescript
// apps/api/src/main.ts
import { NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { AppModule } from "./app/app.module";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Configuración Swagger
  const config = new DocumentBuilder()
    .setTitle("Ecommerce Integration API")
    .setDescription(
      "API para integración con múltiples proveedores de ecommerce"
    )
    .setVersion("1.0")
    .addBearerAuth()
    .addTag("Products", "Gestión de productos")
    .addTag("Orders", "Gestión de pedidos")
    .addTag("Sync", "Sincronización de datos")
    .addTag("Webhooks", "Webhooks de proveedores")
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup("api/docs", app, document);

  await app.listen(3000);
}
bootstrap();
```

## Características Principales del Monorepo

- **🏗️ Organización Escalable:** Estructura clara para equipos grandes
- **📦 Librerías Compartidas:** Máxima reutilización de código entre proyectos
- **🔄 Dependency Graph:** Gestión inteligente de dependencias
- **⚡ Builds Incrementales:** Solo rebuilds de código modificado
- **🧪 Testing Optimizado:** Ejecución paralela solo para código afectado
- **🐳 Containerización:** Docker y Kubernetes ready
- **🚀 CI/CD Automatizado:** GitHub Actions con testing completo
- **📊 Observabilidad:** Métricas, logging y health checks integrados

## Conclusión

Esta arquitectura con **Nx monorepo** proporciona:

- **Tipado completo** y seguridad de tipos con TypeScript
- **Flexibilidad** para agregar nuevos proveedores mediante adaptadores
- **Escalabilidad** horizontal mediante colas y workers
- **Observabilidad** completa con métricas y trazabilidad
- **Mantenibilidad** a través de principios SOLID y testing exhaustivo
- **Organización enterprise** con Nx monorepo para equipos grandes
- **Automatización** completa con scripts y generadores
- **CI/CD robusto** con testing y deployment automatizado

La implementación permite una integración robusta y mantenible con múltiples proveedores de e-commerce, manteniendo consistencia en los datos y proporcionando herramientas para monitoreo y debugging efectivos, todo organizado en un monorepo escalable para equipos de desarrollo grandes.
│ │ ├── src/
│ │ ├── project.json
│ │ └── tsconfig.json
│ ├── admin-dashboard/ # Dashboard de administración (Angular/React)
│ │ ├── src/
│ │ ├── project.json
│ │ └── tsconfig.json
│ ├── webhook-processor/ # Microservicio para webhooks
│ │ ├── src/
│ │ ├── project.json
│ │ └── tsconfig.json
│ └── sync-worker/ # Worker para sincronización
│ ├── src/
│ ├── project.json
│ └── tsconfig.json
├── libs/
│ ├── shared/
│ │ ├── types/ # Tipos compartidos
│ │ ├── dto/ # DTOs compartidos
│ │ ├── constants/ # Constantes globales
│ │ └── utils/ # Utilidades compartidas
│ ├── adapters/
│ │ ├── base/ # Adaptador base
│ │ ├── vtex/ # Adaptador VTEX
│ │ ├── shopify/ # Adaptador Shopify
│ │ └── mercadolibre/ # Adaptador MercadoLibre
│ ├── database/
│ │ ├── entities/ # Entidades TypeORM
│ │ ├── migrations/ # Migraciones
│ │ ├── seeds/ # Seeds
│ │ └── repositories/ # Repositorios base
│ ├── queues/
│ │ ├── types/ # Tipos de colas
│ │ ├── processors/ # Procesadores de trabajos
│ │ └── services/ # Servicios de colas
│ ├── auth/
│ │ ├── guards/ # Guards de autenticación
│ │ ├── strategies/ # Estrategias de auth
│ │ └── decorators/ # Decoradores de auth
│ ├── monitoring/
│ │ ├── metrics/ # Métricas
│ │ ├── logging/ # Logging centralizado
│ │ └── health/ # Health checks
│ └── testing/
│ ├── fixtures/ # Fixtures de testing
│ ├── mocks/ # Mocks compartidos
│ └── utilities/ # Utilidades de testing
├── tools/
│ ├── scripts/ # Scripts de automatización
│ ├── generators/ # Generadores personalizados
│ └── executors/ # Executors personalizados
├── docker/
│ ├── api/
│ ├── webhook-processor/
│ └── sync-worker/
├── k8s/ # Manifiestos Kubernetes
├── nx.json
├── package.json
├── tsconfig.base.json
├── jest.config.ts
├── .github/workflows/ # CI/CD workflows
└── README.md

````

### 16.2. Configuración Inicial del Workspace

#### Paso 1: Crear el workspace

```powershell
# Instalar Nx CLI globalmente
npm install -g @nx/cli

# Crear workspace
npx create-nx-workspace@latest ecommerce-integration-platform --preset=empty --packageManager=npm

cd ecommerce-integration-platform
````

#### Paso 2: Instalar plugins necesarios

```powershell
# Plugin para NestJS
npm install --save-dev @nx/nest

# Plugin para Node.js
npm install --save-dev @nx/node

# Plugin para Jest
npm install --save-dev @nx/jest

# Plugin para ESLint
npm install --save-dev @nx/eslint

# Plugin para Docker
npm install --save-dev @nx/docker
```

#### Paso 3: Configurar el archivo base de TypeScript

```json
// tsconfig.base.json
{
  "compileOnSave": false,
  "compilerOptions": {
    "rootDir": ".",
    "sourceMap": true,
    "declaration": false,
    "moduleResolution": "node",
    "emitDecoratorMetadata": true,
    "experimentalDecorators": true,
    "importHelpers": true,
    "target": "es2015",
    "module": "esnext",
    "lib": ["es2020", "dom"],
    "skipLibCheck": true,
    "skipDefaultLibCheck": true,
    "baseUrl": ".",
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "paths": {
      "@ecommerce/shared/types": ["libs/shared/types/src/index.ts"],
      "@ecommerce/shared/dto": ["libs/shared/dto/src/index.ts"],
      "@ecommerce/shared/constants": ["libs/shared/constants/src/index.ts"],
      "@ecommerce/shared/utils": ["libs/shared/utils/src/index.ts"],
      "@ecommerce/adapters/base": ["libs/adapters/base/src/index.ts"],
      "@ecommerce/adapters/vtex": ["libs/adapters/vtex/src/index.ts"],
      "@ecommerce/adapters/shopify": ["libs/adapters/shopify/src/index.ts"],
      "@ecommerce/database": ["libs/database/src/index.ts"],
      "@ecommerce/queues": ["libs/queues/src/index.ts"],
      "@ecommerce/auth": ["libs/auth/src/index.ts"],
      "@ecommerce/monitoring": ["libs/monitoring/src/index.ts"],
      "@ecommerce/testing": ["libs/testing/src/index.ts"]
    }
  },
  "exclude": ["node_modules", "tmp"]
}
```

### 16.3. Comandos para Generar Artefactos

#### Generar aplicaciones principales

```powershell
# Generar API principal
nx g @nx/nest:application api --directory=apps/api

# Generar microservicio de webhooks
nx g @nx/nest:application webhook-processor --directory=apps/webhook-processor

# Generar worker de sincronización
nx g @nx/nest:application sync-worker --directory=apps/sync-worker

# Generar dashboard (si es Angular)
nx g @nx/angular:application admin-dashboard --directory=apps/admin-dashboard
```

#### Generar librerías compartidas

```powershell
# Librerías base
nx g @nx/node:library shared-types --directory=libs/shared/types --buildable
nx g @nx/node:library shared-dto --directory=libs/shared/dto --buildable
nx g @nx/node:library shared-constants --directory=libs/shared/constants --buildable
nx g @nx/node:library shared-utils --directory=libs/shared/utils --buildable

# Adaptadores
nx g @nx/node:library adapters-base --directory=libs/adapters/base --buildable
nx g @nx/node:library adapters-vtex --directory=libs/adapters/vtex --buildable
nx g @nx/node:library adapters-shopify --directory=libs/adapters/shopify --buildable

# Base de datos
nx g @nx/node:library database --directory=libs/database --buildable

# Colas
nx g @nx/node:library queues --directory=libs/queues --buildable

# Autenticación
nx g @nx/node:library auth --directory=libs/auth --buildable

# Monitoreo
nx g @nx/node:library monitoring --directory=libs/monitoring --buildable

# Testing
nx g @nx/node:library testing --directory=libs/testing --buildable
```

#### Generar módulos específicos dentro de la API

```powershell
# Dentro de la aplicación API
nx g @nx/nest:module products --project=api --directory=src/modules
nx g @nx/nest:module orders --project=api --directory=src/modules
nx g @nx/nest:module sync --project=api --directory=src/modules
nx g @nx/nest:module webhooks --project=api --directory=src/modules

# Generar servicios
nx g @nx/nest:service products --project=api --directory=src/modules/products
nx g @nx/nest:service orders --project=api --directory=src/modules/orders

# Generar controladores
nx g @nx/nest:controller products --project=api --directory=src/modules/products
nx g @nx/nest:controller orders --project=api --directory=src/modules/orders
```

### 16.4. Configuración de Dependencias entre Proyectos

#### project.json para la API principal

```json
// apps/api/project.json
{
  "name": "api",
  "$schema": "../../node_modules/nx/schemas/project-schema.json",
  "sourceRoot": "apps/api/src",
  "projectType": "application",
  "targets": {
    "build": {
      "executor": "@nx/webpack:webpack",
      "outputs": ["{options.outputPath}"],
      "options": {
        "target": "node",
        "compiler": "tsc",
        "outputPath": "dist/apps/api",
        "main": "apps/api/src/main.ts",
        "tsConfig": "apps/api/tsconfig.app.json",
        "assets": ["apps/api/src/assets"]
      },
      "configurations": {
        "production": {
          "optimization": true,
          "extractLicenses": true,
          "inspect": false,
          "fileReplacements": [
            {
              "replace": "apps/api/src/environments/environment.ts",
              "with": "apps/api/src/environments/environment.prod.ts"
            }
          ]
        }
      }
    },
    "serve": {
      "executor": "@nx/js:node",
      "options": {
        "buildTarget": "api:build"
      },
      "configurations": {
        "production": {
          "buildTarget": "api:build:production"
        }
      }
    },
    "test": {
      "executor": "@nx/jest:jest",
      "outputs": ["{workspaceRoot}/coverage/{projectRoot}"],
      "options": {
        "jestConfig": "apps/api/jest.config.ts",
        "passWithNoTests": true
      },
      "configurations": {
        "ci": {
          "ci": true,
          "coverageReporters": ["text"]
        }
      }
    },
    "docker-build": {
      "executor": "@nx/docker:build",
      "options": {
        "context": ".",
        "dockerfile": "apps/api/Dockerfile",
        "tags": ["ecommerce-api:latest"]
      }
    }
  },
  "tags": ["scope:api", "type:application"]
}
```

#### Configuración de dependencias implícitas

```json
// nx.json
{
  "extends": "nx/presets/npm.json",
  "$schema": "./node_modules/nx/schemas/nx-schema.json",
  "targetDefaults": {
    "build": {
      "dependsOn": ["^build"],
      "inputs": ["production", "^production"]
    },
    "test": {
      "inputs": ["default", "^production", "{workspaceRoot}/jest.preset.js"]
    },
    "e2e": {
      "inputs": ["default", "^production"]
    },
    "docker-build": {
      "dependsOn": ["build"]
    }
  },
  "namedInputs": {
    "default": ["{projectRoot}/**/*", "sharedGlobals"],
    "production": [
      "default",
      "!{projectRoot}/**/?(*.)+(spec|test).[jt]s?(x)?(.snap)",
      "!{projectRoot}/tsconfig.spec.json",
      "!{projectRoot}/jest.config.[jt]s",
      "!{projectRoot}/.eslintrc.json"
    ],
    "sharedGlobals": []
  },
  "generators": {
    "@nx/nest": {
      "application": {
        "linter": "eslint",
        "unitTestRunner": "jest"
      },
      "library": {
        "linter": "eslint",
        "unitTestRunner": "jest"
      }
    }
  },
  "defaultProject": "api"
}
```

### 16.5. Scripts de Automatización

#### Crear script para setup inicial

```typescript
// tools/scripts/setup-workspace.ts
import { execSync } from "child_process";

const commands = [
  // Instalar dependencias de NestJS
  "npm install @nestjs/core @nestjs/common @nestjs/platform-express",
  "npm install @nestjs/typeorm @nestjs/config @nestjs/jwt",
  "npm install @nestjs/swagger @nestjs/schedule @nestjs/event-emitter",

  // Instalar dependencias de base de datos
  "npm install typeorm postgres redis ioredis",
  "npm install @nestjs-modules/ioredis",

  // Instalar dependencias de colas
  "npm install bullmq",

  // Instalar dependencias de validación
  "npm install class-validator class-transformer",

  // Instalar dependencias de testing
  "npm install --save-dev @nestjs/testing supertest",
  "npm install --save-dev @types/jest @types/supertest",

  // Instalar dependencias de desarrollo
  "npm install --save-dev @types/node @typescript-eslint/eslint-plugin",
  "npm install --save-dev @typescript-eslint/parser eslint-config-prettier",
];

console.log("🚀 Configurando workspace...");

commands.forEach((command, index) => {
  console.log(`📦 [${index + 1}/${commands.length}] ${command}`);
  try {
    execSync(command, { stdio: "inherit" });
  } catch (error) {
    console.error(`❌ Error ejecutando: ${command}`);
    process.exit(1);
  }
});

console.log("✅ Workspace configurado correctamente");
```

#### Package.json con scripts de desarrollo

```json
{
  "name": "ecommerce-integration-platform",
  "version": "1.0.0",
  "scripts": {
    "setup": "ts-node tools/scripts/setup-workspace.ts",
    "dev:api": "nx serve api",
    "dev:webhook": "nx serve webhook-processor",
    "dev:worker": "nx serve sync-worker",
    "dev:all": "nx run-many --target=serve --projects=api,webhook-processor,sync-worker --parallel",
    "build:all": "nx run-many --target=build --all --parallel",
    "test:all": "nx run-many --target=test --all --parallel",
    "test:api": "nx test api",
    "test:e2e": "nx e2e api-e2e",
    "lint:all": "nx run-many --target=lint --all --parallel",
    "affected:build": "nx affected:build",
    "affected:test": "nx affected:test",
    "affected:lint": "nx affected:lint",
    "docker:build:all": "nx run-many --target=docker-build --projects=api,webhook-processor,sync-worker --parallel",
    "docker:build:api": "nx docker-build api",
    "migration:generate": "nx run database:migration:generate",
    "migration:run": "nx run database:migration:run",
    "db:seed": "nx run database:seed",
    "graph": "nx graph",
    "clean": "nx reset"
  }
}
```

### 16.6. Configuración de Testing

#### Jest configuration base

```typescript
// jest.config.ts
import { getJestProjects } from "@nx/jest";

export default {
  projects: getJestProjects(),
  coverageReporters: ["html", "lcov", "text-summary"],
  collectCoverageFrom: [
    "libs/**/*.ts",
    "apps/**/*.ts",
    "!**/*.spec.ts",
    "!**/*.e2e-spec.ts",
    "!**/node_modules/**",
    "!**/dist/**",
  ],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80,
    },
  },
};
```

#### Test utilities compartidas

```typescript
// libs/testing/src/lib/test-database.ts
import { TypeOrmModule, TypeOrmModuleOptions } from "@nestjs/typeorm";
import { Test } from "@nestjs/testing";

export class TestDatabase {
  static forRoot(entities: any[]): TypeOrmModuleOptions {
    return {
      type: "sqlite",
      database: ":memory:",
      entities,
      synchronize: true,
      dropSchema: true,
    };
  }

  static async createTestingModule(options: {
    entities: any[];
    providers: any[];
  }) {
    return Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot(TestDatabase.forRoot(options.entities)),
        TypeOrmModule.forFeature(options.entities),
      ],
      providers: options.providers,
    }).compile();
  }
}
```

### 16.7. CI/CD con GitHub Actions

```yaml
# .github/workflows/ci.yml
name: CI

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main, develop]

jobs:
  main:
    runs-on: ubuntu-latest

    services:
      postgres:
        image: postgres:15
        env:
          POSTGRES_PASSWORD: postgres
          POSTGRES_DB: test_db
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
        ports:
          - 5432:5432

      redis:
        image: redis:7
        options: >-
          --health-cmd "redis-cli ping"
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
        ports:
          - 6379:6379

    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 18
          cache: "npm"

      - name: Install dependencies
        run: npm ci

      - name: Run lint
        run: npx nx affected --target=lint --parallel=3

      - name: Run tests
        run: npx nx affected --target=test --parallel=3 --ci --code-coverage
        env:
          DATABASE_URL: postgresql://postgres:postgres@localhost:5432/test_db
          REDIS_URL: redis://localhost:6379

      - name: Build applications
        run: npx nx affected --target=build --parallel=3

      - name: Upload coverage reports
        uses: codecov/codecov-action@v3
        with:
          directory: ./coverage
```

### 16.8. Buenas Prácticas para el Equipo

#### 1. Convenciones de Naming

```typescript
// Estructura de archivos consistente
// ✅ Correcto
libs / adapters / vtex / src / lib / services / vtex - product.service.ts;
libs / adapters / vtex / src / lib / types / vtex - product.types.ts;
libs / adapters / vtex / src / lib / dto / vtex - product.dto.ts;

// ❌ Incorrecto
libs / adapters / vtex / src / VtexService.ts;
libs / adapters / vtex / src / types.ts;
```

#### 2. Dependency Rules

```typescript
// tools/eslint-rules/dependency-rules.js
module.exports = {
  rules: {
    "nx/enforce-module-boundaries": [
      "error",
      {
        enforceBuildableLibDependency: true,
        allow: [],
        depConstraints: [
          {
            sourceTag: "scope:api",
            onlyDependOnLibsWithTags: [
              "scope:shared",
              "scope:adapters",
              "scope:database",
              "scope:auth",
              "scope:queues",
              "scope:monitoring",
            ],
          },
          {
            sourceTag: "scope:adapters",
            onlyDependOnLibsWithTags: ["scope:shared"],
          },
          {
            sourceTag: "scope:shared",
            onlyDependOnLibsWithTags: ["scope:shared"],
          },
        ],
      },
    ],
  },
};
```

#### 3. Generator personalizado para adaptadores

```typescript
// tools/generators/adapter/index.ts
import {
  Tree,
  formatFiles,
  installPackagesTask,
  generateFiles,
  joinPathFragments,
} from "@nx/devkit";

interface AdapterGeneratorSchema {
  name: string;
  provider: string;
}

export default async function (tree: Tree, options: AdapterGeneratorSchema) {
  const projectRoot = `libs/adapters/${options.name}`;

  generateFiles(tree, joinPathFragments(__dirname, "files"), projectRoot, {
    ...options,
    className: `${options.provider}Adapter`,
    constantName: options.provider.toUpperCase(),
  });

  await formatFiles(tree);
  return () => {
    installPackagesTask(tree);
  };
}

// Uso: nx g @ecommerce/tools:adapter --name=mercadolibre --provider=MercadoLibre
```

#### 4. Documentación para el equipo

````markdown
# 📋 Guía de Desarrollo - Ecommerce Integration Platform

## 🚀 Inicio Rápido

1. **Clonar el repositorio**
   ```bash
   git clone <repo-url>
   cd ecommerce-integration-platform
   ```
````

2. **Setup inicial**

   ```bash
   npm install
   npm run setup
   ```

3. **Configurar variables de entorno**

   ```bash
   cp .env.example .env
   # Editar .env con tus configuraciones
   ```

4. **Ejecutar en desarrollo**
   ```bash
   npm run dev:all
   ```

## 🏗️ Agregar un Nuevo Adaptador

1. **Generar la librería**

   ```bash
   nx g @ecommerce/tools:adapter --name=nuevo-proveedor --provider=NuevoProveedor
   ```

2. **Implementar interfaces requeridas**

   - Extender `BaseAdapter`
   - Implementar métodos abstractos
   - Agregar tipos específicos

3. **Escribir tests**

   ```bash
   nx test adapters-nuevo-proveedor
   ```

4. **Actualizar factory**
   - Agregar al `AdapterFactoryService`
   - Actualizar configuración

## 📊 Comandos Útiles

- `nx graph` - Ver dependencias del proyecto
- `nx affected:test` - Ejecutar tests afectados
- `nx run-many --target=test --all` - Ejecutar todos los tests
- `nx build api --prod` - Build de producción

````

### 16.9. Dockerfiles para cada aplicación

#### API Principal

```dockerfile
# apps/api/Dockerfile
FROM node:18-alpine AS builder

WORKDIR /app
COPY package*.json ./
COPY nx.json ./
COPY tsconfig.base.json ./

RUN npm ci

COPY . .
RUN npx nx build api --prod

FROM node:18-alpine AS runtime

WORKDIR /app
COPY --from=builder /app/dist/apps/api ./
COPY --from=builder /app/node_modules ./node_modules

EXPOSE 3000
CMD ["node", "main.js"]
````

#### Worker de Sincronización

```dockerfile
# apps/sync-worker/Dockerfile
FROM node:18-alpine AS builder

WORKDIR /app
COPY package*.json ./
COPY nx.json ./
COPY tsconfig.base.json ./

RUN npm ci

COPY . .
RUN npx nx build sync-worker --prod

FROM node:18-alpine AS runtime

WORKDIR /app
COPY --from=builder /app/dist/apps/sync-worker ./
COPY --from=builder /app/node_modules ./node_modules

CMD ["node", "main.js"]
```

### 16.10. Deployment con Kubernetes

```yaml
# k8s/api-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: ecommerce-api
  labels:
    app: ecommerce-api
spec:
  replicas: 3
  selector:
    matchLabels:
      app: ecommerce-api
  template:
    metadata:
      labels:
        app: ecommerce-api
    spec:
      containers:
        - name: api
          image: ecommerce-api:latest
          ports:
            - containerPort: 3000
          env:
            - name: DATABASE_URL
              valueFrom:
                secretKeyRef:
                  name: db-secret
                  key: url
            - name: REDIS_URL
              valueFrom:
                secretKeyRef:
                  name: redis-secret
                  key: url
          resources:
            requests:
              memory: "256Mi"
              cpu: "250m"
            limits:
              memory: "512Mi"
              cpu: "500m"
          livenessProbe:
            httpGet:
              path: /health
              port: 3000
            initialDelaySeconds: 30
            periodSeconds: 10
          readinessProbe:
            httpGet:
              path: /health/ready
              port: 3000
            initialDelaySeconds: 5
            periodSeconds: 5

---
apiVersion: v1
kind: Service
metadata:
  name: ecommerce-api-service
spec:
  selector:
    app: ecommerce-api
  ports:
    - protocol: TCP
      port: 80
      targetPort: 3000
  type: LoadBalancer
```

## Características Principales

- **Documentación OpenAPI completa** con ejemplos detallados
- **Patrones de diseño apropiados** (Repository, Factory, Observer)
- **Manejo robusto de errores** con tipos específicos
- **Interceptors y Guards** para funcionalidad transversal
- **Decoradores personalizados** para reutilización
- **Configuración modular y tipada**
- **Scripts automatizados** para desarrollo y despliegue
- **Ejemplos de uso** en múltiples lenguajes
- **Organización enterprise** con Nx monorepo para equipos grandes
- **Automatización** completa con scripts y generadores
- **CI/CD robusto** con testing y deployment automatizado

## Conclusión

Esta arquitectura proporciona:

- **Tipado completo** y seguridad de tipos con TypeScript
- **Flexibilidad** para agregar nuevos proveedores mediante adaptadores
- **Escalabilidad** horizontal mediante colas y workers
- **Observabilidad** completa con métricas y trazabilidad
- **Mantenibilidad** a través de principios SOLID y testing exhaustivo
- **Organización enterprise** con Nx monorepo para equipos grandes
- **Automatización** completa con scripts y generadores
- **CI/CD robusto** con testing y deployment automatizado

La implementación con Nx permite una integración robusta y mantenible con múltiples proveedores de e-commerce, manteniendo consistencia en los datos y proporcionando herramientas para monitoreo y debugging efectivos, todo organizado en un monorepo escalable para equipos de desarrollo grandes.
