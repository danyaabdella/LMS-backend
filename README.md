# LMS Backend API

**NestJS + TypeScript** backend for the Learning Management System.

Built with NestJS to demonstrate modern enterprise-grade architecture with dependency injection, modular design, and TypeScript best practices.

## Structure

```
backend/
├── src/
│   ├── modules/          # Feature modules (NestJS architecture)
│   │   ├── user/        # User module (controller, service, module)
│   │   ├── exam/        # Exam module
│   │   ├── quiz/        # Quiz module
│   │   ├── analytics/   # Analytics module
│   │   ├── prisma/      # Prisma service (global)
│   │   └── health/      # Health check endpoint
│   ├── utils/           # Utility functions (file parsing, etc.)
│   ├── types/           # TypeScript type definitions
│   ├── app.module.ts    # Root application module
│   └── main.ts          # Application entry point
├── prisma/
│   └── schema.prisma    # Database schema
└── package.json
```

## Setup

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your DATABASE_URL
```

3. Initialize database:
```bash
npx prisma generate
npx prisma migrate dev
//npx prisma db push
```

4. Start development server:
```bash
npm run start:dev
```

## API Endpoints

### Exams
- `GET /api/exams` - Get all exams
- `POST /api/exams/upload` - Upload MCQ file

### Quizzes
- `GET /api/quizzes/:examId/questions` - Get exam questions
- `POST /api/quizzes/submit` - Submit quiz answers

### Analytics
- `GET /api/analytics/dashboard` - Get dashboard data
- `POST /api/analytics/track` - Track page visit

### Users
- `GET /api/users/count` - Get student count

## Database

Uses Prisma ORM with PostgreSQL. Run migrations with:

```bash
npx prisma migrate dev
```

View database in Prisma Studio:

```bash
npm run prisma:studio
```

## File Parsing

Supports parsing MCQ files from:
- `.docx` (Word documents) - using `mammoth`
- `.pdf` (PDF documents) - using `pdf-parse`
- `.txt` (Plain text) - custom parser

File format expected:
```
Q1: Question text?
a) Option 1
b) Option 2*
c) Option 3
d) Option 4
```

Use `*` to mark correct answers.

## Development

- `npm run start:dev` - Start with hot reload (NestJS watch mode)
- `npm run build` - Build for production
- `npm run start:prod` - Start production server
- `npm run start` - Start NestJS server
- `npm run lint` - Run ESLint

## Environment Variables

- `DATABASE_URL` - PostgreSQL connection string
- `PORT` - Server port (default: 5000)
- `NODE_ENV` - Environment (development/production)
- `FRONTEND_URL` - Frontend URL for CORS (default: http://localhost:3000)

## NestJS Features

- **Modular Architecture**: Each feature is organized as a separate module
- **Dependency Injection**: Services are injected via constructor
- **Global Validation**: Request validation using class-validator
- **Type Safety**: Full TypeScript support with decorators
- **Prisma Integration**: Database access via PrismaService
- **File Upload**: Multer integration for exam file uploads




