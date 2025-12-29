# Instagram Caption Generator

## Overview

This is an AI-powered Instagram caption generator built with a React frontend and Express backend. Users enter a keyword and select a tone, and the app uses Google's Gemini AI (via Replit AI Integrations) to generate creative Instagram captions with hashtags. Generated captions are saved to a PostgreSQL database for history viewing.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state
- **Styling**: Tailwind CSS with shadcn/ui component library
- **Build Tool**: Vite with hot module replacement
- **Form Handling**: React Hook Form with Zod validation

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **API Structure**: RESTful endpoints defined in `shared/routes.ts` with Zod schemas for validation
- **Database ORM**: Drizzle ORM with PostgreSQL
- **AI Integration**: Google Gemini via Replit AI Integrations (`@google/genai`)

### Key Design Patterns
- **Shared Schema**: Database models and API types defined in `shared/` folder, used by both frontend and backend
- **Type-Safe API**: Zod schemas define request/response types with runtime validation
- **Modular AI Integrations**: Replit-specific AI utilities in `server/replit_integrations/` for batch processing, chat, and image generation

### Project Structure
```
client/           # React frontend
  src/
    components/ui/  # shadcn/ui components
    hooks/         # Custom React hooks
    pages/         # Page components
    lib/           # Utilities (queryClient, utils)
server/           # Express backend
  routes.ts       # API route handlers
  storage.ts      # Database operations
  db.ts           # Database connection
  replit_integrations/  # AI utility modules
shared/           # Shared between frontend/backend
  schema.ts       # Drizzle database schema
  routes.ts       # API route definitions with Zod
```

## External Dependencies

### Database
- **PostgreSQL**: Primary database accessed via `DATABASE_URL` environment variable
- **Drizzle ORM**: Schema defined in `shared/schema.ts`, migrations in `migrations/`

### AI Services
- **Replit AI Integrations**: Provides Gemini API access without requiring personal API keys
  - Uses `AI_INTEGRATIONS_GEMINI_API_KEY` and `AI_INTEGRATIONS_GEMINI_BASE_URL` environment variables
  - Model: `gemini-2.5-flash` for text generation

### Key NPM Packages
- `@google/genai`: Google Generative AI client
- `drizzle-orm` / `drizzle-zod`: Database ORM with Zod schema generation
- `@tanstack/react-query`: Server state management
- `@radix-ui/*`: Accessible UI primitives (via shadcn/ui)
- `wouter`: Client-side routing
- `zod`: Schema validation