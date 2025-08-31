# IT Services Management Platform

A comprehensive IT Services Management platform built with modern technologies, featuring asset management, CMDB, secrets vault, automation, compliance, and more.

## 🏗️ Architecture Overview

### Core Product Pillars

- **Asset & CMDB**: Hardware/software inventory, lifecycle management, relationships
- **Policies & Runbooks**: Knowledge base with versioning and approvals
- **Secrets Vault**: Zero-knowledge password management with client-side encryption
- **Automation Hub**: Script library with parameterized runs and RBAC
- **Compliance & Posture**: Baselines, drift detection, CIS/NIST checklists
- **Monitoring & Alerting**: Integrations with existing tools and alert management
- **Requests & Change**: Lightweight ticketing with CAB approvals
- **Audit & Reporting**: Immutable audit logs and comprehensive reporting

### Tech Stack

**Backend:**
- Node.js + Express
- Prisma ORM with PostgreSQL
- BullMQ + Redis for job queues
- Socket.IO for real-time features
- libsodium for client-side encryption

**Frontend:**
- React with TypeScript
- TanStack Query for data fetching
- MUI + Tailwind CSS
- React Router for navigation

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- pnpm 8+
- Docker & Docker Compose

### Setup

1. **Clone and install dependencies:**
   ```bash
   git clone <repository>
   cd it-services-platform
   pnpm install
   ```

2. **Start infrastructure services:**
   ```bash
   pnpm docker:up
   ```

3. **Setup database:**
   ```bash
   pnpm db:generate
   pnpm db:migrate
   ```

4. **Start development servers:**
   ```bash
   pnpm dev
   ```

### Development URLs

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:4000
- **Database**: localhost:5432
- **Redis**: localhost:6379
- **MinIO Console**: http://localhost:9001

## 📁 Project Structure

```
├── packages/
│   ├── backend/          # Express API server
│   ├── frontend/         # React application
│   ├── shared/           # Shared types and utilities
│   └── workers/          # Background job workers
├── docker-compose.yml    # Development infrastructure
└── package.json          # Monorepo configuration
```

## 🔐 Security Features

- **Zero-knowledge secrets vault** with client-side encryption
- **SSO integration** with SAML/OIDC support
- **Fine-grained RBAC** with organization-level isolation
- **Immutable audit logs** with cryptographic chaining
- **Rate limiting** and IP allowlists on admin routes

## 🧪 Testing

```bash
# Run all tests
pnpm test

# Run e2e tests
pnpm test:e2e

# Run specific package tests
pnpm --filter backend test
```

## 📊 Monitoring & Observability

- Structured logging with Pino
- Health check endpoints
- Performance monitoring
- Error tracking and alerting

## 🔄 CI/CD

- Automated testing on pull requests
- Docker image builds
- Database migrations
- Security scanning

## 📚 Documentation

- [API Documentation](./docs/api.md)
- [Architecture Guide](./docs/architecture.md)
- [Security Guide](./docs/security.md)
- [Deployment Guide](./docs/deployment.md)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

MIT License - see [LICENSE](LICENSE) for details.
