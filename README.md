# 📘 NestJS CRUD App Setup (Swagger + TypeORM + PostgreSQL)

This guide walks you through building a **production-ready NestJS foundation** in two parts:

---

## 🧩 Part 1: Project Setup + Swagger + Class Validator And Transformer Setup

Covers:

* Project setup
* Health Check API
* Swagger documentation

---

## 🚀 Tech Stack

* **Framework:** NestJS
* **Language:** TypeScript
* **Package Manager:** Yarn
* **API Docs:** Swagger
* **ORM:** TypeORM
* **Database:** PostgreSQL

---

## 🧱 Prerequisites

* Node.js (v18+ recommended)
* Yarn installed
* NestJS CLI installed

```bash
npm install -g @nestjs/cli
```

---

## 📦 Step 1: Create NestJS Project

```bash
nest new nest-crud-app
cd nest-crud-app
yarn install
```

---

## 📁 Project Structure

```bash
src/
 ├── controllers/
 │    ├── health-check.controller.ts
 │    └── index.ts
 ├── config/
 │    ├── swagger.config.ts
 ├── app.module.ts
 └── main.ts
```

---

## 🩺 Step 2: Create Health Check Controller

### `src/controllers/health-check.controller.ts`

```ts
import { Controller, Get } from '@nestjs/common';

@Controller('health')
export class HealthController {
  @Get()
  check() {
    return {
      status: 'ok',
      timestamp: new Date(),
    };
  }
}
```

---

### `src/controllers/index.ts`

```ts
import { HealthCheckController } from './health-check.controller';

export const controllers = [HealthCheckController];
```

---

### Update `app.module.ts`

```ts
import { Module } from '@nestjs/common';
import { controllers } from './controllers';

@Module({
  imports: [],
  controllers: [...controllers],
  providers: [],
})
export class AppModule {}
```

---

## 🧪 Test Endpoint

```
GET http://localhost:3000/health
```

---

## 📚 Step 3: Add Swagger

```bash
yarn add @nestjs/swagger swagger-ui-express
```

---

## ⚙️ Step 4: Swagger Config

### `src/config/swagger.config.ts`

```ts
import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

export function setupSwagger(app: INestApplication) {
  const config = new DocumentBuilder()
    .setTitle('NestJS CRUD API')
    .setDescription('API documentation')
    .setVersion('1.0')
    .build();

  const document = SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('swagger', app, document);
}
```

---

## 🔌 Step 5: Enable Swagger

### `main.ts`

```ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { setupSwagger } from './config/swagger.config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  if (process.env.NODE_ENV !== 'production') {
    setupSwagger(app);
  }

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
```

---

## 🔌 Step 6: Swagger in Health Controller

```ts
import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

@ApiTags('Health Check')
@Controller('health-check')
export class HealthCheckController {
  @Get()
  @ApiOperation({ summary: 'Check application health status' })
  @ApiResponse({
    status: 200,
    description: 'Application is healthy',
    schema: {
      example: {
        status: 'ok',
        timestamp: '2026-03-20T10:00:00.000Z',
      },
    },
  })
  check() {
    return {
      status: 'ok',
      timestamp: new Date(),
    };
  }
}
```

---

## 🌐 Swagger URL

```
http://localhost:3000/swagger
```

---

## 📦 Step 7: Install Validation Packages

```bash
yarn add class-validator class-transformer
```

👉 These libraries help validate incoming request data.

---

## ⚙️ Step 8: Enable Global Validation
Update `main.ts`:

```ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { setupSwagger } from './config/swagger.config';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // removes unwanted fields
      forbidNonWhitelisted: true, // throws error for extra fields
      transform: true, // auto converts types
    }),
  );

  if (process.env.NODE_ENV !== 'production') {
    setupSwagger(app);
  }

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
```

## ✅ Part 1 Complete

You now have:

* Clean controller structure
* Health API
* Swagger documentation

---

# 🗄️ Part 2: TypeORM + PostgreSQL Setup

---

## 📦 Step 7: Install Dependencies

```bash
yarn add @nestjs/config @nestjs/typeorm typeorm pg dotenv
```

---

## 📁 Step 8: Create `.env`

```env
PORT=3000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=nest_crud_db
```

---
## 📁 Step 9: Create Database Library
Run this command to create database library
```bash
  nest generate lib database
```

📂 Expected Structure
```bash
libs/
 └── database/
      ├── src/
      │    ├── database.module.ts
      │    ├── database.service.ts
      │    └── index.ts
```
---

## 🧹 Step 10: Clean Up Generated Files

Delete unnecessary files:

```bash
libs/database/src/database.service.ts
libs/database/src/database.service.spec.ts
```

We don’t need a service here — this library will only handle **database configuration + modules**.

---
## ⚙️ Step 11: Update Database Module

### Update `libs/database/src/database.module.ts`

```ts
import { Module } from '@nestjs/common';

@Module({
  providers: [],
  exports: [],
})
export class DatabaseModule {}
```
---

## 📦 Step 12: Export Module

### Update `libs/database/src/index.ts`

```ts
export * from './database.module';
```
---

## 📁 Step 13: Create TypeORM DataSource

Create a new file:

```
libs/database/src/datasource.ts
```

### Add the following code:

```ts
import { ConfigModule } from '@nestjs/config';
import { DataSource } from 'typeorm';
import { entities } from './entities';
import { migrations } from './migrations';

ConfigModule.forRoot();

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: +(process.env.DB_PORT || 5432),
  database: process.env.DB_NAME,
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  entities: [...entities],
  migrations: [...migrations],
  migrationsTableName: 'migrations_table',
  logger: 'advanced-console',
  logging: true,
  synchronize: false, // ❌ never use TRUE in production
  // migrationsRun: true
});
```

---

## 📂 Step 14: Create Required Folders

Inside:

```
libs/database/src/
```

Create the following folders:

```bash
entities/
repositories/
migrations/
```

---

## 📦 Step 15: Add index.ts in Each Folder

### `entities/index.ts`

```ts
export const entities = [];
```

---

### `repositories/index.ts`

```ts
export const repositories = [];
```

---

### `migrations/index.ts`

```ts
export const migrations = [];
```

---

## 📜 Step 16: Add TypeORM Scripts

Update your `package.json` scripts with this:

```json
  "typeorm": "ts-node -r tsconfig-paths/register ./node_modules/typeorm/cli.js",
  "migration": "npm run build && ts-node -r tsconfig-paths/register ./node_modules/typeorm/cli.js -d ./libs/database/src/datasource.ts migration:run",
  "migration:generate": "ts-node -r tsconfig-paths/register ./node_modules/typeorm/cli.js migration:generate ./libs/database/src/migrations/migration -d ./libs/database/src/datasource.ts",
  "migration:revert": "ts-node -r tsconfig-paths/register ./node_modules/typeorm/cli.js -d ./libs/database/src/datasource.ts migration:revert"

```

---
## 👤 Step 17: Create User Entity & Repository

---

### 📁 Create User Entity

Create file:

```bash
libs/database/src/entities/user.entity.ts
```

```ts
import { Exclude } from "class-transformer";
import { BaseEntity, Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

@Entity('user')
export class UserEntity extends BaseEntity {
    @PrimaryGeneratedColumn("increment")
    id: number;

    @Column({
        type: 'varchar', name: 'first_name', nullable: false
    })
    firstName: string;

    @Column({
        type: 'varchar', name: 'last_name', nullable: false
    })
    lastName: string;

    @Column({
        type: 'varchar', name: 'email', nullable: false, unique: true
    })
    email: string;

    @Column({
        type: 'varchar', name: 'password', nullable: false
    })
    password: string;

    /*
    * Create and Update Date Columns
    */
    @CreateDateColumn({ type: 'timestamp', name: 'created_at' })
    public createdAt!: Date;

    @UpdateDateColumn({ type: 'timestamp', name: 'updated_at' })
    public updatedAt!: Date;
}
```

---

### 📦 Register Entity

Update:

```bash
libs/database/src/entities/index.ts
```

```ts
import { UserEntity } from './user.entity';

export const entities = [UserEntity];

export * from './user.entity';
```

---

### 📁 Create User Repository

Create file:

```bash
libs/database/src/repositories/user.repository.ts
```

```ts

import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { UserEntity } from "../entities";

export class UserRepository extends Repository<UserEntity> {
    constructor(
        @InjectRepository(UserEntity)
        private userRepository: Repository<UserEntity>
    ) {
        super(userRepository.target, userRepository.manager, userRepository.queryRunner);
    }

    async findByEmail(email: string) {
        return await this.userRepository.findOneBy({ email });
    }

    async findById(id: number) {
        return await this.userRepository.findOneBy({ id });
    }

}
```

---

### 📦 Register Repository

Update:

```bash
libs/database/src/repositories/index.ts
```

```ts
import { UserRepository } from './user.repository';

export const repositories = [UserRepository];

export * from './user.repository';
```

### 📜 Update database index file
```bash
libs/database/src/index.ts
```

```ts
export * from './database.module';
export * from './entities';
export * from './repositories';
export * from './migrations';
```

### Update database.module.ts
```bash
libs/database/src/database.module.ts
```

```ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppDataSource } from './datasource';
import { entities } from './entities';
import { repositories } from './repositories';

@Module({
  imports: [
    TypeOrmModule.forRoot(AppDataSource.options),
    TypeOrmModule.forFeature([...entities]),
  ],
  providers: [...entities, ...repositories],
  exports: [...entities, ...repositories],
})
export class DatabaseModule { }

```
---

## ✅ Summary

You now have:

* User entity created
* Custom repository pattern implemented
* Database module updated with entities & repositories

---

---
## 🔌 Step 18: Import Database Module in App

Now connect your database layer to the main application.

---

### Update `src/app.module.ts`

```ts
import { Module } from '@nestjs/common';
import { controllers } from './controllers';
import { DatabaseModule } from '@app/database';

@Module({
  imports: [DatabaseModule],
  controllers: [...controllers],
  providers: [],
})
export class AppModule {}
```

---
# 🗄️ Database Setup (Manual Step)

---

## 📌 Step 19: Create PostgreSQL Database

Before running migrations, you must **create the database manually**.

---

### 🔗 Connect to PostgreSQL

Use any of the following tools:

* `psql` (CLI)
* pgAdmin
* DBeaver

---

### ▶️ Run this query:

```sql
CREATE DATABASE nest_crud_db;
```

---

### 🔍 Verify

```sql
\l
```

You should see:

```
nest_crud_db
```

---

### ⚠️ Important

* Database name must match `.env`:

```env
DB_NAME=nest_crud_db
```

* If database is not created:

  * ❌ Migration will fail
  * ❌ Connection will fail

---

## ✅ Result

Your PostgreSQL database is ready.

---

## 🧪 Step 20: Generate First Migration

Now generate migration based on your entities:

```bash
yarn migration:generate
```

---

## 📦 Step 21: Register Generated Migration

After generating a migration, you must **register it manually**.

---

### 📁 Open migrations folder

```bash
libs/database/src/migrations/
```

You will see a file like:

```bash
1710938473921-CreateUsersTable.ts
```

---

### 📌 Copy the class name

```ts
export class CreateUsersTable1710938473921 {}
```

---

### 📝 Update `migrations/index.ts`

```ts
import { CreateUsersTable1710938473921 } from './1710938473921-CreateUsersTable';

export const migrations = [CreateUsersTable1710938473921];
```

---

### ⚠️ Why this is required

TypeORM only runs migrations that are:

* Imported
* Exported in the `migrations` array

If you skip this:

* ❌ Migration will NOT run
* ❌ Tables will NOT be created

---

## ▶️ Step 22: Run Migration

```bash
yarn migration
```

---

## 🔄 Step 23: Revert Migration (if needed)

```bash
yarn migration:revert
```

---

## ⚠️ Important Notes

* Always keep:

```ts
synchronize: false
```

* Use migrations for schema changes
* Always follow this order:

### ✅ Correct Flow

1. Create Entity
2. Generate Migration
3. Register Migration
4. Run Migration

---

## 🔍 Verify DB Connection

If successful:

```
[Nest] Application successfully started
```

---

## ✅ Final Summary

You now have:

* Swagger-enabled NestJS app
* Validation setup using class-validator
* PostgreSQL connected via TypeORM
* Proper Database Library structure
* Entity + Repository pattern
* Migration system (production-ready)

---

## 🔜 Next Steps

* Create DTOs with validation
* Build CRUD APIs (User module)
* Add pagination & filtering
* Add authentication

---

## 💡 Pro Tip

Always follow **migration-based development** instead of `synchronize: true`.

---

# 🔐 Part 3: Authentication (Register + Login + JWT)

In this section, we will implement **Authentication** using:

* Register API
* Login API
* Password hashing (bcrypt)
* JWT (JSON Web Token)

---

## 🎯 What We Will Build

* User Registration
* User Login
* Password hashing
* JWT token generation

---

## 📁 Folder Structure

```bash id="9h9k0f"
src/
 ├── controllers/
 │    ├── auth.controller.ts
 │    └── index.ts
 ├── services/
 │    ├── auth.service.ts
 │    └── index.ts
 ├── dto/
 │    └──
 │         ├── auth.dto.ts
```

---

# 📦 Step 1: Install Dependencies

```bash id="c1p1dq"
yarn add bcrypt jsonwebtoken
yarn add -D @types/bcrypt @types/jsonwebtoken
```

---

# 📁 Step 2: Create DTOs

---

## `src/dto/auth.dto.ts`

```ts id="u6s3y7"
import { ApiProperty } from "@nestjs/swagger";
import { Exclude, Expose } from "class-transformer";
import { IsEmail, IsNotEmpty, IsString, MinLength } from "class-validator";

export class SignupDto {
    @ApiProperty({ example: 'John', description: 'First name of the user' })
    @IsString()
    @IsNotEmpty({ message: 'First name is required' })
    firstName!: string;
    
    @ApiProperty({ example: 'Doe', description: 'Last name of the user' })
    @IsString()
    @IsNotEmpty({ message: 'Last name is required' })
    lastName!: string;

    @ApiProperty({ example: 'john.doe@example.com', description: 'Email address of the user' })
    @IsString()
    @IsNotEmpty({ message: 'Email is required' })
    @IsEmail({}, { message: 'Invalid email format' })
    email!: string;

    @ApiProperty({ example: 'password123', description: 'Password of the user' })
    @IsString()
    @IsNotEmpty({ message: 'Password is required' })
    @MinLength(6, { message: 'Password must be at least 6 characters long' })
    password!: string;
}

@Exclude()
export class SignUpResponseDto {
    @ApiProperty({ example: 1, description: 'Unique identifier of the user' })
    @Expose()
    id!: number;

    @ApiProperty({ example: 'John', description: 'First name of the user' })
    @Expose()
    firstName!: string;

    @ApiProperty({ example: 'Doe', description: 'Last name of the user' })
    @Expose()
    lastName!: string;

    @ApiProperty({ example: 'john.doe@example.com', description: 'Email address of the user' })
    @Expose()
    email!: string;
}
```

## `src/dto/index.ts`
```ts
export * from './auth.dto';
```
---

# 🧠 Step 3: Create Auth Service

---

## `services/auth.service.ts`

```ts id="9r2x8b"
import { UserRepository } from '@app/database';
import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import * as jwt from 'jsonwebtoken';
import { SignInDto, SignupDto } from '../dto';

@Injectable()
export class AuthService {
  constructor(private readonly userRepository: UserRepository) {}

  async signUp(input: SignupDto) {
    const existingUser = await this.userRepository.findByEmail(input.email);

    if (existingUser) {
      throw new BadRequestException('User already exists');
    }

    const hashedPassword = await bcrypt.hash(input.password, 10);

    const user = this.userRepository.create({
      ...input,
      password: hashedPassword,
    });

    return await this.userRepository.save(user);
  }

  async singIn(input: SignInDto) {
    const user = await this.userRepository.findByEmail(input.email);

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(input.password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email },
      'SECRET_KEY',
      { expiresIn: '1d' },
    );

    return {
      accessToken: token,
    };
  }
}
```

---

## 📦 Register Service

### `services/index.ts`

```ts id="y6d9pg"
import { AuthService } from './auth.service';

export const services = [AuthService];

export * from './auth.service';
```

---

# 🎮 Step 4: Create Auth Controller

---

## `controllers/auth.controller.ts`

```ts id="3y5jrd"
import { Body, Controller, Post } from '@nestjs/common';
import { ApiBadRequestResponse, ApiBody, ApiConflictResponse, ApiOperation, ApiResponse, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { AuthService } from '../services';
import { SignInDto, SignInResponseDto, SignupDto, SignUpResponseDto } from '../dto';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) { }

    @Post('signup')
    @ApiOperation({ summary: 'User registration' })
    @ApiBody({ type: SignupDto })
    @ApiResponse({
        status: 201,
        description: 'User registered successfully',
        type: SignUpResponseDto,
    })
    @ApiConflictResponse({
        description: 'User already exists',
    })
    @ApiBadRequestResponse({
        description: 'Validation error',
    })
    signup(@Body() body: SignupDto) {
        return this.authService.signUp(body);
    }

    @Post('signin')
    @ApiOperation({ summary: 'User login' })
    @ApiBody({ type: SignInDto })
    @ApiResponse({
        status: 200,
        description: 'Login successful',
        type: SignInResponseDto,
    })
    @ApiUnauthorizedResponse({
        description: 'Invalid credentials',
    })
    @ApiBadRequestResponse({
        description: 'Validation error',
    })
    signIn(@Body() body: SignInDto) {
        return this.authService.singIn(body);
    }
}
```

---

## 📦 Register Controller

### `controllers/index.ts`

```ts id="2o7e3m"
import { HealthCheckController } from './health-check.controller';
import { AuthController } from './auth.controller';

export const controllers = [HealthCheckController, AuthController];
```

---

# 🔌 Step 5: Register Service in AppModule

---

### Update `app.module.ts`

```ts id="1l7e7k"
import { Module } from '@nestjs/common';
import { controllers } from './controllers';
import { services } from './services';
import { DatabaseModule } from '@app/database';

@Module({
  imports: [DatabaseModule],
  controllers: [...controllers],
  providers: [...services],
})
export class AppModule {}
```

---

# 🧪 Step 6: Test APIs

---

## Register

```http id="htc1go"
POST /auth/register
```

```json id="g4qlh3"
{
  "firstName": "Prasad",
  "lastName": "Potdar",
  "email": "prasad@test.com",
  "password": "123456"
}
```

---

## Login

```http id="w3gq5p"
POST /auth/login
```

```json id="w8p4c6"
{
  "email": "prasad@test.com",
  "password": "123456"
}
```

---

## Response

```json id="tr0l1c"
{
  "accessToken": "your-jwt-token"
}
```

---

# 🌐 Swagger

```id="k8lf7p"
http://localhost:3000/swagger
```

---

# ⚠️ Important Notes

* Passwords are hashed using bcrypt
* Never store plain passwords
* JWT is used for authentication
* Replace `"SECRET_KEY"` with env variable in production

---

# ✅ Summary

You now have:

* User Registration
* User Login
* Password hashing
* JWT authentication

---

# 🔜 Next Step

👉 Response Interceptor

---

# 🧩 Part 4: Global Response Handling (Interceptors + Exception Filters)

In this section, we standardize **ALL API responses** — both success and error.

---

## 🎯 What We Will Achieve

* Standard success response format
* Standard error response format
* Hide sensitive fields (like password)
* Centralized response handling

---

## ✅ Final Response Format

### ✔️ Success Response

```json
{
  "status": 200,
  "message": "Success",
  "data": {}
}
```

---

### ❌ Error Response

```json
{
  "status": 400,
  "message": "Validation failed",
  "errors": []
}
```

---

# 📁 Folder Structure

```bash
src/
 ├── common/
 │    ├── interceptors/
 │    │    └── response.interceptor.ts
 │    ├── filters/
 │    │    └── http-exception.filter.ts
```

---

# 🔄 Step 1: Create Response Interceptor

---

## 📁 `src/common/interceptors/response.interceptor.ts`

```ts
import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { map } from 'rxjs/operators';

@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler) {
    const ctx = context.switchToHttp();
    const response = ctx.getResponse();

    return next.handle().pipe(
      map((data) => {
        // Support custom response structure from service
        if (data?.message && data?.data) {
          return {
            status: response.statusCode,
            message: data.message,
            data: data.data,
          };
        }

        return {
          status: response.statusCode,
          message: 'Success',
          data,
        };
      }),
    );
  }
}
```

---

# ⚠️ Step 2: Create Global Exception Filter

---

## 📁 `src/common/filters/http-exception.filter.ts`

```ts
import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let errors: any = null;

    if (exception instanceof HttpException) {
      status = exception.getStatus();

      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
      } else if (typeof exceptionResponse === 'object') {
        const res: any = exceptionResponse;

        message = res.message || message;

        if (Array.isArray(res.message)) {
          message = 'Validation failed';
          errors = res.message;
        }
      }
    }

    response.status(status).json({
      status,
      message,
      errors,
    });
  }
}
```

---

# 🔐 Step 3: Hide Sensitive Fields

---

## 📁 Update User Entity

```ts
import { Exclude } from 'class-transformer';

@Exclude()
password: string;
```

---

# 🔌 Step 4: Register Globally

---

## 📁 Update `main.ts`

```ts
import { NestFactory, Reflector } from '@nestjs/core';
import { AppModule } from './app.module';
import { setupSwagger } from './config/swagger.config';
import { ClassSerializerInterceptor, ValidationPipe } from '@nestjs/common';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // removes unwanted fields
      forbidNonWhitelisted: true, // throws error for extra fields
      transform: true, // auto converts types
    }),
  );

  if (process.env.NODE_ENV !== 'production') {
    setupSwagger(app);
  }

  // ✅ Interceptors
  app.useGlobalInterceptors(
    new ClassSerializerInterceptor(app.get(Reflector)),
    new ResponseInterceptor(),
  );

  // ✅ Exception Filter
  app.useGlobalFilters(new HttpExceptionFilter());

  await app.listen(process.env.PORT ?? 4000);
}
bootstrap();
```

---

# 🧪 Step 5: Test Responses

---

## ✅ Success Example

```json
{
  "status": 201,
  "message": "User created successfully",
  "data": {
    "id": 1,
    "email": "user@test.com"
  }
}
```

---

## ❌ Validation Error

```json
{
  "status": 400,
  "message": "Validation failed",
  "errors": [
    "email must be an email"
  ]
}
```

---

## ❌ Unauthorized

```json
{
  "status": 401,
  "message": "Invalid credentials",
  "errors": null
}
```

---

## ❌ Server Error

```json
{
  "status": 500,
  "message": "Internal server error",
  "errors": null
}
```

---

# ⚠️ Important Notes

* Controllers should return **raw data only**
* Interceptor handles formatting
* Never return password in response
* Always throw NestJS exceptions (`BadRequestException`, etc.)

---

# 🧠 Architecture Overview

| Layer            | Responsibility          |
| ---------------- | ----------------------- |
| Controller       | Input/Output only       |
| Service          | Business logic          |
| Interceptor      | Success response format |
| Exception Filter | Error response format   |

---

# ✅ Summary

You now have:

* Global response structure
* Clean error handling
* Secure API (no sensitive data leak)
* Production-ready backend pattern

---

# 🔜 Next Step

👉 **Part 5: JWT Guard + Protected Routes + Swagger Bearer Auth**

---