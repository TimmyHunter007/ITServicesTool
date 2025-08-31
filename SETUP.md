# IT Services Platform - Setup Guide

This guide will help you set up and run the IT Services Platform locally.

## Prerequisites

- **Node.js** 18+ (LTS recommended)
- **pnpm** 8+ (for package management)
- **Docker** & **Docker Compose** (for infrastructure services)
- **Git** (for version control)

## Quick Start

### 1. Clone and Install

```bash
# Clone the repository
git clone <repository-url>
cd it-services-platform

# Install dependencies
pnpm install
```

### 2. Environment Setup

```bash
# Copy environment files
cp packages/backend/env.example packages/backend/.env

# Edit the environment file with your settings
# The default values should work for local development
```

### 3. Start Infrastructure

```bash
# Start PostgreSQL, Redis, and MinIO
pnpm docker:up

# Wait for services to be healthy (check with: docker-compose ps)
```

### 4. Database Setup

```bash
# Generate Prisma client
pnpm db:generate

# Run database migrations
pnpm db:migrate

# (Optional) Seed with sample data
pnpm db:seed
```

### 5. Start Development Servers

```bash
# Start both frontend and backend in development mode
pnpm dev
```

The application will be available at:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:4000
- **MinIO Console**: http://localhost:9001 (admin/admin123)

## Development URLs

| Service | URL | Credentials |
|---------|-----|-------------|
| Frontend | http://localhost:3000 | - |
| Backend API | http://localhost:4000 | - |
| PostgreSQL | localhost:5432 | itservices/itservices_dev |
| Redis | localhost:6379 | - |
| MinIO Console | http://localhost:9001 | minioadmin/minioadmin123 |

## Project Structure

```
it-services-platform/
├── packages/
│   ├── shared/           # Shared types and utilities
│   ├── backend/          # Express API server
│   └── frontend/         # React application
├── docker-compose.yml    # Infrastructure services
├── package.json          # Monorepo configuration
└── README.md            # Project documentation
```

## Available Scripts

### Root Level
- `pnpm dev` - Start all development servers
- `pnpm build` - Build all packages
- `pnpm test` - Run all tests
- `pnpm lint` - Lint all packages
- `pnpm format` - Format code with Prettier

### Database
- `pnpm db:generate` - Generate Prisma client
- `pnpm db:migrate` - Run database migrations
- `pnpm db:studio` - Open Prisma Studio
- `pnpm db:seed` - Seed database with sample data

### Docker
- `pnpm docker:up` - Start infrastructure services
- `pnpm docker:down` - Stop infrastructure services

## Environment Variables

### Backend (.env)

```env
# Database
DATABASE_URL="postgresql://itservices:itservices_dev@localhost:5432/itservices"

# JWT Configuration
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
JWT_EXPIRY="15m"
REFRESH_TOKEN_EXPIRY="7d"

# Redis
REDIS_URL="redis://localhost:6379"

# Server Configuration
PORT=4000
NODE_ENV="development"
LOG_LEVEL="info"

# Frontend URL (for CORS)
FRONTEND_URL="http://localhost:3000"

# File Storage (MinIO/S3)
MINIO_ENDPOINT="localhost"
MINIO_PORT=9000
MINIO_USE_SSL=false
MINIO_ACCESS_KEY="minioadmin"
MINIO_SECRET_KEY="minioadmin123"
MINIO_BUCKET="itservices"
```

## First Time Setup

### 1. Create Your First Organization

1. Navigate to http://localhost:3000
2. Click "Sign up" to create a new account
3. Fill in your organization details
4. You'll be automatically logged in as an Organization Admin

### 2. Explore the Platform

- **Dashboard**: Overview of your IT environment
- **Assets**: Manage hardware and software inventory
- **Policies**: Create and manage documentation
- **Secrets**: Secure password and credential management
- **Scripts**: Automation and scripting hub
- **Compliance**: Security and compliance tracking
- **Alerts**: Monitoring and alerting
- **Requests**: Change and incident management
- **Audit**: Activity logging and reporting

## Development Workflow

### Adding New Features

1. **Backend**: Add routes in `packages/backend/src/routes/`
2. **Frontend**: Add pages in `packages/frontend/src/pages/`
3. **Database**: Update schema in `packages/backend/prisma/schema.prisma`
4. **Types**: Update shared types in `packages/shared/src/types/`

### Code Quality

- **Linting**: ESLint configuration for TypeScript
- **Formatting**: Prettier for consistent code style
- **Testing**: Vitest for unit and integration tests
- **Type Safety**: Full TypeScript coverage

### Database Changes

```bash
# After modifying the schema
pnpm db:generate
pnpm db:migrate

# For development (reset database)
pnpm db:reset
```

## Troubleshooting

### Common Issues

1. **Port conflicts**: Change ports in docker-compose.yml or .env files
2. **Database connection**: Ensure PostgreSQL is running and healthy
3. **Redis connection**: Check Redis service status
4. **Build errors**: Clear node_modules and reinstall with `pnpm install`

### Logs

```bash
# View backend logs
pnpm --filter backend dev

# View infrastructure logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f postgres
docker-compose logs -f redis
docker-compose logs -f minio
```

### Reset Everything

```bash
# Stop all services
pnpm docker:down

# Remove volumes (WARNING: This deletes all data)
docker-compose down -v

# Reinstall dependencies
rm -rf node_modules packages/*/node_modules
pnpm install

# Restart from scratch
pnpm docker:up
pnpm db:generate
pnpm db:migrate
pnpm dev
```

## Production Deployment

### Environment Setup

1. Set `NODE_ENV=production`
2. Use strong, unique JWT secrets
3. Configure proper database credentials
4. Set up SSL/TLS certificates
5. Configure proper CORS origins
6. Set up monitoring and logging

### Security Considerations

- Change all default passwords
- Use environment-specific secrets
- Enable MFA for production
- Configure proper firewall rules
- Set up regular backups
- Monitor audit logs

## Support

For issues and questions:
1. Check the troubleshooting section
2. Review the logs for error messages
3. Check the project documentation
4. Create an issue in the repository

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

This project is licensed under the MIT License.
