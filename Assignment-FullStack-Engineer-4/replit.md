# Overview

This is a full-stack web application built with React frontend and Express backend. The application appears to be an AI stack management platform called "GenAI Stack" that allows users to interact with various AI tools like Chat AI, Content Writer, Content Summarizer, and Information Finder. The project uses TypeScript throughout and implements a modern development setup with Vite for bundling, Drizzle ORM for database management, and shadcn/ui for the component library.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **React with TypeScript**: Built using React 18 with TypeScript for type safety
- **Vite Build System**: Uses Vite for fast development and optimized production builds
- **Routing**: Implements client-side routing using Wouter library for lightweight navigation
- **State Management**: Uses TanStack Query (React Query) for server state management and caching
- **UI Components**: Built with shadcn/ui component library based on Radix UI primitives and styled with Tailwind CSS
- **Styling**: Tailwind CSS with custom CSS variables for theming and responsive design

## Backend Architecture
- **Express.js Server**: RESTful API server built with Express and TypeScript
- **Development Setup**: Uses tsx for TypeScript execution in development and esbuild for production builds
- **API Structure**: Centralized route registration system with Express middleware for logging and error handling
- **Storage Layer**: Abstracted storage interface with in-memory implementation for development

## Data Storage
- **Database ORM**: Drizzle ORM configured for PostgreSQL with Neon Database serverless driver
- **Schema Management**: Type-safe database schemas defined in shared directory with Zod validation
- **Migration System**: Drizzle Kit for database migrations and schema management
- **Development Storage**: In-memory storage implementation for development/testing

## Component System
- **Design System**: Comprehensive UI component library using shadcn/ui with consistent styling patterns
- **Accessibility**: Built on Radix UI primitives ensuring WCAG compliance and keyboard navigation
- **Responsive Design**: Mobile-first approach with responsive breakpoints and adaptive layouts
- **Theme System**: CSS custom properties for consistent theming across light/dark modes

## Build and Development
- **Monorepo Structure**: Client and server code organized in separate directories with shared schema
- **Development Server**: Vite dev server with HMR integration and Express API proxy
- **TypeScript Configuration**: Shared TypeScript configuration with path aliases for clean imports
- **Asset Management**: Vite handles static assets with optimized bundling for production

# External Dependencies

## Database and ORM
- **Neon Database**: Serverless PostgreSQL database for production data storage
- **Drizzle ORM**: Type-safe database toolkit with schema management and query building
- **connect-pg-simple**: PostgreSQL session store for Express sessions

## UI and Styling
- **Radix UI**: Headless component library for accessible UI primitives
- **Tailwind CSS**: Utility-first CSS framework for rapid styling
- **Lucide React**: Icon library for consistent iconography
- **class-variance-authority**: Utility for creating variant-based component APIs

## Development Tools
- **Vite**: Build tool and development server with fast HMR
- **PostCSS**: CSS processing with Autoprefixer for vendor prefixes
- **esbuild**: Fast JavaScript bundler for production builds
- **tsx**: TypeScript execution for development server

## State Management and Forms
- **TanStack Query**: Server state management with caching and synchronization
- **React Hook Form**: Performant form library with validation
- **Zod**: TypeScript-first schema validation library

## Replit Integration
- **Replit Plugins**: Custom Vite plugins for Replit environment integration
- **Development Banner**: Replit development banner for in-editor experience