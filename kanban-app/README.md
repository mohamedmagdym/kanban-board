# Kanban Board — Frontend Developer Assessment

This project is a production-ready Kanban board that simulates a task management tool (similar to Trello). It’s built to demonstrate my frontend skills, especially around performance, state management, and user experience.

The app is built with React, Zustand, and React Query, and includes features like drag-and-drop, full CRUD operations, search, pagination, and a clean dark UI.

---

## Tech Stack

* React 18 + Vite for a fast and modern development setup
* TanStack React Query for handling server state, caching, and syncing
* Zustand for lightweight UI state management
* dnd-kit for drag-and-drop functionality
* CSS Modules for scoped and maintainable styling
* json-server as a mock API for local development

---

## Features

* 4-column Kanban board (Backlog, In Progress, In Review, Done)
* Smooth drag-and-drop between columns
* Full CRUD functionality (Create, Edit, Delete tasks)
* Search by title or description
* Pagination (5 tasks per column with “Show more”)
* Optimistic updates for instant UI feedback
* Loading skeletons during data fetching
* Error handling with retry support
* Accessibility support (keyboard navigation, ARIA)
* SEO-ready structure (meta tags + semantic HTML)
* Performance optimizations (code splitting, caching, memoization)

---

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/your-username/kanban-board.git
cd kanban-board
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the mock API

```bash
npm run mock-api
```

The API will run on:
http://localhost:4000

### 4. Start the development server

```bash
npm run dev
```

---

## Available Scripts

* npm run dev → Start development server
* npm run mock-api → Run mock API
* npm run build → Build for production
* npm run preview → Preview production build
* npm run lint → Run ESLint

---

## Project Structure

* components/ → UI components
* hooks/ → React Query logic
* store/ → Zustand state
* utils/ → API layer
* App.jsx → Root setup and drag-and-drop context

---

## Design Decisions

### Zustand + React Query

React Query manages server state (API data, caching, syncing), while Zustand handles UI state (modals, filters, pagination, drag state). This separation keeps the code clean and maintainable.

### Optimistic Updates

All mutations update the UI instantly before the server responds. If an error occurs, the state automatically rolls back.

### Drag & Drop

dnd-kit was chosen because it is actively maintained, flexible, and works well with modern React. A small drag threshold is added to prevent accidental drags.

### Styling

CSS Modules are used to avoid style conflicts and keep styles scoped, with a simple design system based on CSS variables.

---

## Deployment

```bash
npm run build
```

The production build will be generated in the dist/ folder.

You can deploy it on platforms like Vercel, Netlify, or GitHub Pages.

Note: For real-world usage, replace the mock API with a real backend service.

---

## Accessibility

* Semantic HTML structure
* ARIA roles and labels
* Keyboard navigation support
* Focus management in modals
* Screen reader-friendly interactions

---

## Performance

* Code splitting for smaller bundles
* Memoization to reduce unnecessary re-renders
* Stale-while-revalidate caching using React Query
* No refetching on window focus
* CSS-based animations instead of JavaScript
