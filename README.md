# 10x Astro Starter

A modern, opinionated starter template for building fast, accessible, and AI-friendly web applications.

## Tech Stack

- [Astro](https://astro.build/) v5.5.5 - Modern web framework for building fast, content-focused websites
- [React](https://react.dev/) v19.0.0 - UI library for building interactive components
- [TypeScript](https://www.typescriptlang.org/) v5 - Type-safe JavaScript
- [Tailwind CSS](https://tailwindcss.com/) v4.0.17 - Utility-first CSS framework

## Prerequisites

- Node.js v22.14.0 (as specified in `.nvmrc`)
- npm (comes with Node.js)

## Getting Started

1. Clone the repository:

```bash
git clone https://github.com/przeprogramowani/10x-astro-starter.git
cd 10x-astro-starter
```

2. Install dependencies:

```bash
npm install
```

3. Run the development server:

```bash
npm run dev
```

4. Build for production:

```bash
npm run build
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint issues

## API Endpoints

### `POST /api/generate-candidates`

- **Authentication**: Supabase session (JWT cookie or bearer token) required.
- **Body (JSON)**:
  - `source_text` (string, required) — trimmed length between 1,000 and 10,000 characters.
  - `language` (string, optional) — trimmed hint up to 20 characters.
  - `temperature` (number, optional) — range 0.0–1.0 (defaults to 0.5).
- **Behavior**:
  - Validates payload with Zod; rejects bodies over ~25 KB.
  - Invokes the AI service to generate exactly 15 flashcard candidates.
  - Returns `generation_id` plus the candidate list (`front_text`, `back_text`, `candidate_id`).
  - Enqueues telemetry `candidate_generated` with candidate count and request metadata.
- **Responses**:
  - `200 OK` with `GenerateCandidatesResponseDto` payload.
  - `400 VALIDATION_ERROR` for malformed requests.
  - `401 AUTH_REQUIRED` if no Supabase session present.
  - `500 AI_PROVIDER_ERROR` or `500 INTERNAL_ERROR` for downstream failures.

## Project Structure

```md
.
├── src/
│ ├── layouts/ # Astro layouts
│ ├── pages/ # Astro pages
│ │ └── api/ # API endpoints
│ ├── components/ # UI components (Astro & React)
│ └── assets/ # Static assets
├── public/ # Public assets
```

## AI Development Support

This project is configured with AI development tools to enhance the development experience, providing guidelines for:

- Project structure
- Coding practices
- Frontend development
- Styling with Tailwind
- Accessibility best practices
- Astro and React guidelines

### Cursor IDE

The project includes AI rules in `.cursor/rules/` directory that help Cursor IDE understand the project structure and provide better code suggestions.

### GitHub Copilot

AI instructions for GitHub Copilot are available in `.github/copilot-instructions.md`

### Windsurf

The `.windsurfrules` file contains AI configuration for Windsurf.

## Contributing

Please follow the AI guidelines and coding practices defined in the AI configuration files when contributing to this project.

## License

MIT
