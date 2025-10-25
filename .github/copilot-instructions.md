# CITFL KPI Management System - AI Coding Instructions

## Project Overview

This is a **Next.js 15 (App Router)** KPI management system for AGU university (An Giang University), built with TypeScript, React 19, and Tailwind CSS v4. The app uses Vietnamese as the primary UI language with AGU-specific email validation (`@agu.edu.vn`).

## Architecture & Routing

### Route Group Pattern

The app uses Next.js route groups to organize distinct UI layouts:

- **`(auth)/`** - Authentication pages (login, forgot-password) with minimal layout
- **`(dashboard)/`** - Protected admin area with sidebar + header layout
- **Root `/`** - Public landing page with marketing components

### Layout Hierarchy

```
Root layout (src/app/layout.tsx) - Global providers, fonts, metadata
├── Landing (/) - Navbar + marketing sections
├── (auth)/layout.tsx - Simple wrapper for auth pages
└── (dashboard)/layout.tsx - SidebarProvider + AppSidebar + Header + main content area
```

## Key Technical Patterns

### Client/Server Component Strategy

- **Server components by default** - All page.tsx and layout.tsx files
- **"use client" required for:**
  - Interactive UI (forms, animations, event handlers)
  - Hooks (useState, useForm, useRouter, custom Zustand stores)
  - All shadcn/ui components (they use Radix UI primitives)
  - Framer Motion animations
  - Theme provider and theme toggle

### State Management

- **Zustand** for client-side global state (see `src/hooks/use-search.ts`)
- Pattern: Create hook exports, not store exports

```typescript
export const useSearch = create<SearchStore>((set) => ({
  isOpen: false,
  open: () => set({ isOpen: true }),
  // ...
}));
```

### Form Validation Pattern

All forms use **React Hook Form + Zod + @hookform/resolvers**:

1. Define Zod schema in `src/lib/validations/` (e.g., `auth.ts`)
2. Export TypeScript type with `z.infer<typeof schema>`
3. Use `zodResolver(schema)` in `useForm` hook
4. Vietnamese error messages in schemas
5. See `src/app/(auth)/login/page.tsx` for reference implementation

## UI Component Library

### shadcn/ui (New York Style)

- Located in `src/components/ui/`
- Configuration in `components.json` - style: "new-york", with path aliases
- **Never edit these components directly** - regenerate via CLI if needed
- Custom utility: `cn()` in `src/lib/utils.ts` for className merging

### Component Organization

```
src/components/
├── landing/      - Marketing page sections (hero, features, CTA, footer)
├── shared/       - Cross-feature components (sidebar, header, theme toggle, search)
├── providers/    - React context providers (theme provider)
└── ui/           - shadcn/ui primitives (DO NOT EDIT)
```

### Styling Conventions

- **Tailwind CSS v4** (not v3) - uses `@import` syntax in globals.css
- CSS variables defined in `:root` for theming (light/dark mode via next-themes)
- Custom animations via `tw-animate-css` plugin
- Path alias `@/` maps to `src/`

## Development Workflow

### Commands (use npm, not yarn/pnpm)

```bash
npm run dev       # Next.js dev with Turbopack (fastest)
npm run build     # Production build with Turbopack
npm run lint      # ESLint check
npm run format    # Prettier auto-format
```

### Font Configuration

- **Inter** (Vietnamese support) - weights 300-800, variable font
- **JetBrains Mono** - monospace for code/data display
- Both loaded in root layout.tsx, applied via CSS variables

## Domain-Specific Rules

### AGU Email Validation

All email fields must validate `@agu.edu.vn` domain:

```typescript
email: z.string()
  .email("Email không hợp lệ")
  .refine(
    (email) => email.endsWith("@agu.edu.vn") || email.includes("@"),
    "Vui lòng sử dụng email AGU (@agu.edu.vn) hoặc email hợp lệ",
  );
```

### Navigation Structure

The sidebar (`src/components/shared/app-sidebar.tsx`) defines 3 sections:

1. **Chung** (General) - Dashboard, My KPI, Reports
2. **Quản lý** (Management) - KPI, Users, Departments, Catalog
3. **Cài đặt** (Settings) - System, Integrations

Match this structure when adding new routes.

### Global Search

- Keyboard shortcut: Cmd+K / Ctrl+K
- Zustand store in `src/hooks/use-search.ts`
- Search data/results typed in `src/types/search.ts`
- Mock data in `src/lib/search-data.ts` (replace with API in production)

## Critical Files to Reference

- `src/app/layout.tsx` - Global setup (fonts, metadata, providers)
- `src/app/(dashboard)/layout.tsx` - Protected area layout pattern
- `src/components/shared/app-sidebar.tsx` - Navigation structure
- `src/lib/validations/auth.ts` - Form validation examples
- `components.json` - shadcn/ui configuration

## Dependencies to Know

- **Next.js 15.5.4** with Turbopack enabled (--turbopack flag)
- **React 19.1.0** (stable)
- **Tailwind v4** (new major version with breaking changes from v3)
- **Lucide React** for icons (consistent icon library)
- **Framer Motion 12.x** for animations
- **TanStack Query v5** installed but not yet implemented

## When Adding Features

1. Determine if component needs "use client" (interactivity/hooks = yes)
2. Place in correct folder: landing/ vs shared/ vs feature-specific
3. Use Vietnamese for all user-facing text
4. Follow existing patterns for forms (Zod + RHF) and layouts (route groups)
5. Check `app-sidebar.tsx` to add navigation links in appropriate section
