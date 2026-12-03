# TRU Rideshare

A rideshare web app for TRU students. Drivers post rides, passengers browse and book them,
and everyone has a profile with an optional profile picture.

- `backend/` is the API, built with FastAPI and SQLModel on a SQLite database
  (`backend/database/database.db`).
- `vue-frontend/` is the web app, built with Vue 3, Vue Router and Vite.

## Prerequisites

| Tool    | Version                          | Check it with      |
| ------- | -------------------------------- | ------------------ |
| Python  | 3.12 or newer                    | `python --version` |
| pip     | comes with Python                | `pip --version`    |
| Node.js | 22.22 or newer (needed by jsdom) | `node -v`          |
| npm     | comes with Node.js               | `npm -v`           |

On macOS and Linux, use `python3` and `pip3` if `python` and `pip` aren't found.

After you've installed the dependencies (steps below), you can check the installed
package versions:

```
# from backend/, with the venv active
pip list
pip show fastapi uvicorn sqlmodel bcrypt

# from vue-frontend/
npm list vue          # installed Vue version
npm list              # all top-level packages (vue, vue-router, vite, vitest, ...)
```

## 1. Set up the backend

From the repo root:

```
cd backend
python -m venv venv
```

Activate the virtual environment.

Windows (PowerShell):

```
.\venv\Scripts\Activate.ps1
```

Windows (Command Prompt):

```
venv\Scripts\activate.bat
```

macOS / Linux:

```
source venv/bin/activate
```

Then install the requirements:

```
pip install -r requirements.txt
```

This installs fastapi, uvicorn, sqlmodel, numpy, pytest and bcrypt.

If PowerShell refuses to run `Activate.ps1`, run
`Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once and try again.

## 2. Run the backend

From `backend/`, with the venv active:

```
uvicorn main:app --reload
```

The API runs at http://127.0.0.1:8000, and the interactive API docs are at
http://127.0.0.1:8000/docs. Run it from inside `backend/`, because the database path in
`main.py` (`database/database.db`) is relative to that folder.

## 3. Set up and run the frontend

In a second terminal, from the repo root:

```
cd vue-frontend
npm install
npm run dev
```

Open http://localhost:5173. Keep the backend running: the dev server forwards every
`/api/...` request to it (see [vue-frontend/README.md](vue-frontend/README.md)).

## Running the tests

Backend, from `backend/` with the venv active:

```
pytest -v tests.py
```

Name the file: pytest only finds `test_*.py` and `*_test.py` files on its own, so a bare
`pytest` won't pick up `tests.py`.

Frontend, from `vue-frontend/`:

```
npm run test:run      # run once
npm test              # watch mode, re-runs on save
```

GitHub Actions runs both suites on every push and pull request that touches their folder
(`.github/workflows/backend-tests.yml` and `frontend-tests.yml`).
