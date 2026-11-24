# TRU Rideshare (Vue web version)

Bare-bones web front end built with Vite, Vue 3 and Vue Router. For now it has two pages,
log in and create account, and both talk to the FastAPI backend in `backend/`.

## Run it

Start the backend (from `backend/`):

```
.\venv\Scripts\Activate.ps1
uvicorn main:app --reload      # http://127.0.0.1:8000
```

Then the front end (from `vue-frontend/`):

```
npm install
npm run dev                    # http://localhost:5173
```

## Pages

| Route             | Request sent                          |
| ----------------- | ------------------------------------- |
| `/login`          | `GET /login/{tru_email}/{password}`   |
| `/create-account` | `POST /add`                           |

Each form shows the backend's response under it. There is no auth yet: nothing is
stored in the browser, and there are no sessions, tokens or route guards.

## How requests reach the backend

The browser calls `/api/...` on the Vite dev server, which forwards it to the backend
(see `server.proxy` in `vite.config.js`). The backend address comes from `VITE_API_URL`
in `.env` (default `http://127.0.0.1:8000`). Because the browser only talks to the dev
server, the backend needs no CORS setup. Restart `npm run dev` after changing `.env`.

## Layout

```
src/
  main.js                    app entry (fonts, global CSS, router)
  router/index.js            the two routes
  api/backend.js             fetch calls to the backend
  views/LoginView.vue        log in form
  views/CreateAccountView.vue  create account form
  layouts/AuthLayout.vue     photo + form shell for both pages
  components/                FormField, PrimaryButton, PageHeading, SegmentedControl
  styles/theme.css           design tokens as CSS variables
  theme.js                   icon and photo imports
  assets/                    icons and photos for the two pages
```
