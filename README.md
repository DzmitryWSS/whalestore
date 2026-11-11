# 🐋 WhaleStore Architecture & Monorepo Overview

Welcome to the **WhaleStore** source code repository. This project is divided into two main services: a modern, highly interactive **Frontend (ws-f)** and a robust, scalable **Backend (ws-b)**.

---

## 🏛️ High-Level Architecture

```mermaid
graph TD;
    Client[Browser / Mobile] -->|HTTP / REST| Frontend[WhaleStore Web App <br> Next.js 15];
    Frontend -->|HTTP / API| Backend[WhaleStore API Server <br> NestJS 10];
    Backend -->|Prisma ORM| Database[(PostgreSQL/Database)];
```

### 1. Frontend (`ws-f`)
The frontend is a progressive web application built with the modern React ecosystem.
- **Framework:** Next.js (App Router)
- **Styling:** Tailwind CSS v4, Radix UI
- **State Management:** Zustand
- **Forms & Validation:** React Hook Form + Zod
- **Animations:** Framer Motion

### 2. Backend (`ws-b`)
The backend provides a secure and scalable RESTful API.
- **Framework:** NestJS v10
- **Database ORM:** Prisma
- **Authentication:** JWT, Passport.js, Argon2 hashing
- **File Management:** Multer (uploads handling)
- **Language:** TypeScript

---

## 📂 Repository Structure

```text
whalestore/
├── ws-b/                 # ⚙️ Backend API Service (NestJS)
│   ├── prisma/           # Database schema & migrations
│   ├── src/              # Application source code (Controllers, Services)
│   └── uploads/          # Local storage for uploaded assets
│
└── ws-f/                 # 🎨 Frontend UI Service (Next.js)
    ├── app/              # Next.js App Router pages & layouts
    ├── components/       # Reusable UI components
    ├── lib/              # Utility functions and configurations
    └── providers/        # Context providers
```

## 🚀 Getting Started

To run the application locally, you'll need to start both services. Check out their individual READMEs for detailed instructions:

1. **[Backend Setup & Run Guide](./ws-b/README.md)**
2. **[Frontend Setup & Run Guide](./ws-f/README.md)**

---
*Developed with modern web standards, focusing on high performance, security, and developer experience.*
# ws-b-v2
# whalestore
# whalestore
# whalestore
