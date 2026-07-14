# 科研管理系统 - 前端 (scilib-manager-front)

A modern scientific research management system frontend built with Vue 3, Vite, and TypeScript. Provides researchers, mentors, and administrators with an integrated platform for literature management, research documentation, and collaborative workflows.

## What this is

**scilib-manager-front** is the frontend application for a scientific research management system designed to help researchers manage academic literature, track research output, collaborate with mentors, and streamline administrative workflows. The system includes role-based access control (GUEST, MENTOR, ADMIN) and a comprehensive dashboard with document management, search analytics, and user administration capabilities.

---

## Stack

- **Language(s):** TypeScript, Vue 3 (Composition API), HTML5, CSS3
- **Framework / Runtime:** Vue 3 + Vite 7 + Vue Router 4
- **Notable libraries:**
  - **Element Plus** — comprehensive Vue 3 component library for UI
  - **Axios** — HTTP client for backend API communication
  - **ECharts** — data visualization library for charts and analytics
  - **Pinia** — state management (future expansion)
  - **Vue ECharts** — Vue 3 integration for ECharts

---

## How it's organized

```
src/
  api/              HTTP API client functions (user authentication, documents)
  components/       Reusable Vue components (auto-imported via unplugin-vue-components)
  router/           Vue Router configuration and navigation guards
  views/            Page components organized by feature
    LoginView.vue   Authentication entry point
    HomeView.vue    Main layout with sidebar navigation
    overview/       Dashboard and analytics pages
    home/           Feature modules:
      profile/          Research output analysis
      document/         Document/literature management
      userManage/       User administration
      docSearch/        Literature discovery and search analytics
      docSearchManage/  Search history and citation management
      account/          User profile and settings
      admindocuments/   Admin view of all documents
  main.ts           Application entry point (Vue instance, plugins)
  App.vue           Root component (router outlet)
public/             Static assets
index.html          HTML template
vite.config.ts      Vite build configuration
tsconfig.json       TypeScript configuration
package.json        Dependencies and npm scripts
eslint.config.ts    Code quality rules
.prettierrc.json    Code formatting rules
```

### How it fits together

The application follows a component-driven architecture with Vue Router at its core. Entry flow: users authenticate via `LoginView.vue` → token and user info stored in sessionStorage → navigation guards (`router/guard.ts`) enforce authentication → authenticated users access the main `HomeView.vue` layout, which provides a sidebar navigation menu with role-based visibility (ADMIN/MENTOR/GUEST) → content renders in a nested router-view showing feature modules from `src/views/home/`. ECharts components power research analytics and citation visualizations throughout the dashboard.

---

## How to run it

### Prerequisites
- Node.js version ^20.19.0 or >=22.12.0
- npm or yarn package manager

### Development Setup

```bash
# Install dependencies
npm install

# Start development server (Vite HMR)
npm run dev
```

The app will run at `http://localhost:5173` by default with Vite hot module replacement enabled.

### Production Build

```bash
# Type-check, compile, and minify for production
npm run build

# Preview production build locally
npm run preview
```

### Code Quality

```bash
# Lint and auto-fix with ESLint
npm run lint

# Format code with Prettier
npm run format
```

### Backend API Integration

By default, Vite proxies `/api` requests to `http://localhost:8080` (configured in `vite.config.ts`). Update this if your Spring Boot backend runs on a different port:

```typescript
// vite.config.ts
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:YOUR_PORT',
      changeOrigin: true,
    },
  },
}
```

### Environment Variables

Session-based auth tokens and user info are stored in `sessionStorage`:
- `auth_token` — JWT or bearer token from backend login API
- `user_info` — stringified JSON user object with `userName` and `role`

These are managed by `src/router/guard.ts` and cleared on logout.

---

## Key Features

### Authentication & Authorization
- Login form with email/username and password validation (`src/views/LoginView.vue`)
- Session-based token storage in browser sessionStorage
- Route guards enforce authentication and role-based access:
  - Redirect unauthenticated users to login
  - Block authenticated users from re-entering login page
  - Admin/Mentor roles unlock additional menu items

### Dashboard
- Welcome card with dynamic date display
- User profile and logout button in top navbar
- System status indicators (last login, account status)

### Role-Based Features

**GUEST / Regular Users:**
- Research Output Analysis (`成果分析`)
- Literature Management (`文献管理`)
- Citation Search & Analytics (`查收查引`)

**MENTOR / ADMIN:**
- User Management (`用户管理`)

**ADMIN Only:**
- Full Document Repository (`全部文献`)

**All Users:**
- Search Management (`收引管理`)
- Account Settings (`个人资料`)
- Dashboard Overview (`首页概览`)

### Technical Highlights
- **Type-safe:** Full TypeScript coverage with vue-tsc type checking
- **Auto-imports:** Unplugin Vue components and auto-import plugins eliminate boilerplate
- **Responsive:** Mobile-first design with drawer navigation for screens <768px
- **Accessible:** ARIA labels, semantic HTML, proper form validation
- **Dev Tools:** Vue DevTools integration, ESLint+Prettier for consistency

---

## Development Workflow

### Recommended IDE Setup

- **Editor:** [VS Code](https://code.visualstudio.com/)
- **VS Code Extensions:**
  - [Vue (Official)](https://marketplace.visualstudio.com/items?itemName=Vue.volar) — replace Vetur for Vue 3 support
  - [ESLint](https://marketplace.visualstudio.com/items?itemName=dbaeumer.vscode-eslint)
  - [Prettier](https://marketplace.visualstudio.com/items?itemName=esbenp.prettier-vscode)

### Browser Dev Tools

- **Chromium-based (Chrome, Edge, Brave):**
  - Install [Vue.js devtools](https://chromewebstore.google.com/detail/vuejs-devtools/nhdogjmejiglipccpnnnanhbledajbpd)
  - Enable Custom Object Formatter: DevTools → Settings → Experiments → "Enable custom formatters"

- **Firefox:**
  - Install [Vue.js devtools](https://addons.mozilla.org/en-US/firefox/addon/vue-js-devtools/)
  - Enable Custom Object Formatter: DevTools → Settings → Inspector → "Show custom formatters"

### TypeScript Configuration

TypeScript cannot infer types from `.vue` imports by default. The project uses `vue-tsc` (not `tsc`) for type checking:
- `npm run build` triggers `vue-tsc --build` before bundling
- Volar provides in-editor type hints and completions
- See [Vite + Vue TypeScript Guide](https://vite.dev/guide/ssa.html#vue) for details

---

## Architecture Notes

### File Naming Conventions
- Vue Single File Components use `.vue` extension with PascalCase names (e.g., `LoginView.vue`, `HomeView.vue`)
- API functions in `src/api/` use camelCase (e.g., `loginApi`, `fetchDocuments`)
- Store modules and utilities use camelCase with descriptive names

### State Management
- **Currently:** sessionStorage for authentication (token, user info)
- **Future:** Pinia store is already configured for centralized reactive state
- Navigation state is handled by Vue Router

### API Communication
- Axios instance configured with `/api` proxy prefix for all requests
- Backend base URL: `http://localhost:8080` (Spring Boot default)
- Response handling in views via try-catch with ElMessage notifications

### Component Architecture
- **Reusable components** are auto-imported from any `.vue` file in the project (unplugin-vue-components)
- **View components** are route-linked and loaded on-demand (lazy loading)
- **Layout components** (HomeView) provide persistent UI chrome across nested routes

---

## Project Metadata

- **Repository:** [mia76537/scilib-manager-front](https://github.com/mia76537/scilib-manager-front)
- **License:** None specified
- **Latest Update:** June 2026
- **Language:** Vue (TypeScript)
- **Description:** 科研管理系统-前端页面 (Scientific Research Management System - Frontend Pages)

---

## Troubleshooting

### Port Already in Use
If `npm run dev` fails because port 5173 is already occupied:
```bash
npm run dev -- --port 3000  # Use alternative port
```

### Proxy Errors
Ensure the Spring Boot backend is running on `http://localhost:8080` (or update `vite.config.ts` to match your backend URL).

### Authentication Token Expires
Tokens stored in sessionStorage are cleared on browser close. Implement refresh token logic in `src/api/user.ts` or `src/router/guard.ts` if persistent sessions are needed.

### Type Errors in `.vue` Files
Make sure `vue-tsc --build` runs without errors:
```bash
npm run build  # Includes type-check step
# or
npm run type-check
```

---

## Try asking

- How do I add a new feature page to the sidebar menu and create the corresponding route?
- What's the best way to fetch data from the Spring Boot backend and display it with ECharts?
- How can I implement a Pinia store for managing research documents across multiple components?
- What's the role-based access control logic in HomeView.vue, and how do I add a new role (e.g., RESEARCHER)?
