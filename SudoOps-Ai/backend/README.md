# SudoOps AI — Backend

## Layout

```
backend/
├── django_app/                    # Main REST API (Django 4.2 + DRF + JWT + Celery)
│   ├── config/
│   │   ├── settings/{base,dev,prod}.py
│   │   ├── urls.py
│   │   ├── celery.py
│   │   ├── wsgi.py / asgi.py
│   ├── apps/
│   │   ├── users/                 # Custom User + full auth (JWT/MFA/OAuth/Recovery/Sessions)
│   │   ├── agents/                # AI agents (models + Celery → agent_runner)
│   │   ├── pipelines/             # CI/CD pipelines & runs
│   │   ├── monitoring/            # Services, metrics, alerts
│   │   └── academy/               # Paths/Courses/Lessons/Quizzes/Certs/Progress
│   ├── manage.py
│   └── requirements.txt
└── flask_services/
    ├── agent_runner/  (:5001)     # Executes agent tasks; calls ai_gateway
    └── ai_gateway/    (:5002)     # Anthropic LLM proxy (mock fallback)
```

## Quick start (SQLite, no Redis)

```bash
cd backend/django_app
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
export DJANGO_SETTINGS_MODULE=config.settings.dev
python manage.py migrate
python manage.py createsuperuser
python manage.py seed_academy      # seed the Academy catalog
python manage.py runserver
```

Then in two more terminals:
```bash
cd backend/flask_services/agent_runner  && pip install -r ../requirements.txt && python app.py
cd backend/flask_services/ai_gateway    && python app.py
```

## Endpoints (v1)

| Group | Base | Notable routes |
|---|---|---|
| **Auth** | `/api/v1/auth/` | `signup`, `login`, `logout`, `refresh`, `verify`, `mfa/{verify,setup,confirm,disable}`, `email/{verify,resend}`, `password/reset/{request,confirm}`, `oauth`, `recovery/{request,confirm}`, `me`, `sessions/` |
| **Agents** | `/api/v1/agents/` | CRUD + `{id}/start`, `stop`, `restart`, `invoke`; `tasks/` |
| **Pipelines** | `/api/v1/pipelines/` | CRUD + `{id}/trigger`; `runs/{id}/{retry,cancel}` |
| **Monitoring** | `/api/v1/monitoring/` | `summary/`, `services/`, `alerts/` + `alerts/{id}/{acknowledge,resolve}`, `alerts/acknowledge_all` |
| **Academy** | `/api/v1/academy/` | `dashboard/`, `paths/`, `courses/`, `lessons/`, `videos/`, `documents/`, `quizzes/`, `assignments/`, `projects/`, `enrollments/`, `progress/`, `certificates/`, `goals/` |

- OpenAPI schema: `/api/schema/`
- Swagger UI: `/api/docs/`
- Redoc: `/api/redoc/`
- Admin: `/admin/`

## Environment

See `.env.example` at the repo root. Key vars:
- `DJANGO_SECRET_KEY`, `DB_*`, `REDIS_URL`
- `ANTHROPIC_API_KEY` (for real LLM completions)
- `FRONTEND_URL` (used for email links)
- OAuth: `GOOGLE_CLIENT_ID/SECRET`, `GITHUB_CLIENT_ID/SECRET`, `MS_CLIENT_ID/SECRET`

## Frontend integration

The Vite proxy in `frontend/vite.config.ts` already forwards `/api` to Django on `:8000`.
Frontend `useAuth` (currently localStorage-backed) can be swapped to hit `/api/v1/auth/*` directly.
