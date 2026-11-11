# 🐋 WhaleStore Web App (Frontend)

![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)

This is the user-facing web application and admin panel for WhaleStore. Built on Next.js 15, it guarantees optimal performance, great SEO, and a smooth user experience.

## ✨ Tech Stack & Libraries

- **Core:** Next.js (App Router), React 19
- **Styling:** Tailwind CSS v4
- **UI Components:** Radix UI primitives (accessible, unstyled components)
- **State Management:** Zustand (lightweight, scalable global state)
- **Forms & Validation:** `react-hook-form` paired with `zod` schema validation
- **Animations:** Framer Motion
- **HTTP Client:** Axios

## 📂 Directory Structure

```text
ws-f/
├── app/               # Next.js App Router (pages, layouts, admin routes)
├── components/        # Shared React components (UI kits, forms, icons)
├── http/              # API abstraction and axios configuration
├── lib/               # Utility functions, constants, styling helpers
├── providers/         # Global Context providers (Theme, Auth, etc.)
└── public/            # Static assets (images, fonts)
```

## 🚀 Running Locally

First, ensure dependencies are installed:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result. The application will hot-reload as you make changes.

## 🛠️ Build for Production

```bash
npm run build
npm start
```
# ws-f-v2
