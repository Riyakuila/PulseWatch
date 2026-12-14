# PulseWatch

A full-stack uptime monitoring and incident alerting service built with a TypeScript monorepo architecture. PulseWatch schedules automated HTTP health checks using BullMQ and Redis, tracks response latency, prevents false alarms with consecutive-failure thresholds, and dispatches real-time Discord/Slack webhook alerts on outages and recoveries.

## Key Features

- **Automated Health Monitoring:** Per-monitor background jobs scheduled via BullMQ (`30s`, `1m`, or `5m` intervals) with configurable timeouts.
- **False-Alarm Protection:** Requires 2 consecutive failed checks before opening an incident and marking a service `DOWN`.
- **Real-Time Webhook Alerts:** Sends outage and recovery notifications to Discord, Slack, or custom webhook endpoints.
- **Analytics Dashboard:** Live status overview, 24-hour uptime percentage, Recharts response-time line graphs, incident history, and recent check logs.
- **Secure Authentication:** JWT-based authentication with Zod request validation and protected API routes.
- **CI/CD & Containerization:** Automated GitHub Actions pipeline (build + Vitest/Supertest integration tests) and a multi-stage production Dockerfile for the backend.

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js (App Router), TypeScript, Tailwind CSS, Recharts, Sonner, Lucide Icons |
| **Backend** | Node.js, Express.js, TypeScript, Prisma ORM, Zod, JWT |
| **Database & Queue** | PostgreSQL (Neon), Redis (Upstash), BullMQ (`ioredis`) |
| **Testing & DevOps** | Vitest, Supertest, Docker (Multi-stage), GitHub Actions CI |

## Project Structure

```text
PulseWatch/
├── .github/workflows/ci.yml   # GitHub Actions CI (backend build/test + frontend build)
├── client/                    # Next.js TypeScript dashboard
└── server/                    # Express API, Prisma schema, BullMQ worker, Dockerfile