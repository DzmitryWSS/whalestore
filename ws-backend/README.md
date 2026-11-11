# 🐋 WhaleStore API (Backend)

![NestJS](https://img.shields.io/badge/nestjs-%23E0234E.svg?style=for-the-badge&logo=nestjs&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-3982CE?style=for-the-badge&logo=Prisma&logoColor=white)
![TypeScript](https://img.shields.io/badge/typescript-%23007ACC.svg?style=for-the-badge&logo=typescript&logoColor=white)

This is the RESTful API service powering WhaleStore. It handles authentication, business logic, data persistence, and secure communication with the database.

## ✨ Key Technologies

- **Framework:** NestJS 10 (A progressive Node.js framework)
- **Language:** TypeScript (Strictly typed, object-oriented)
- **ORM:** Prisma (Next-generation Node.js and TypeScript ORM)
- **Security & Auth:**
  - JWT (JSON Web Tokens)
  - Passport.js
  - Argon2 (Secure password hashing)
- **Utilities:** Multer (File uploads), Nodemailer, Telegram Bot API

## 📂 Architecture & Structure

The codebase follows modular architecture principles enforced by NestJS:

```text
ws-b/
├── prisma/            # Prisma schema (schema.prisma) and migrations
├── src/
│   ├── main.ts        # Application entry point
│   ├── app.module.ts  # Root module
│   └── [modules]/     # Feature modules (Controllers, Services, DTOs)
└── uploads/           # Directory for user-uploaded media/files
```

## 🚀 Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Configuration

Ensure you have a `.env` file populated with your database connection strings, JWT secrets, and other necessary credentials.

### 3. Database Initialization

Generate Prisma client and run migrations:

```bash
npx prisma generate
npx prisma migrate dev
```

### 4. Running the API

```bash
# development
npm run start

# watch mode (hot reload)
npm run start:dev

# production mode
npm run build
npm run start:prod
```

## 🧪 Testing

```bash
npm run test       # Unit tests
npm run test:e2e   # End-to-end tests
npm run test:cov   # Test coverage
```
# ws-b-v2
