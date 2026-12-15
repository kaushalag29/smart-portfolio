# Smart Portfolio with AI Integration

This project is a modern portfolio website built with Next.js 15, featuring AI-powered components including a chatbot, tech stack validation, and interactive visualizations.

## Key Features

- **AI-powered Chatbot**: Interactive portfolio exploration using LangChain and OpenRouter models, with vector search capabilities through Supabase pgvector
- **Tech Stack Architecture Visualization**: Interactive drag-and-drop interface to design and validate technology stacks with AI feedback
- **GitHub Integration**: Dynamic GitHub statistics, featured projects, and contribution graphs
- **Responsive Design**: Fully responsive UI with dark/light mode support using Tailwind CSS and NextUI components
- **Blog System**: Markdown-based blog with reading time estimation and syntax highlighting
- **Performance Optimized**: Server components, static generation, and efficient caching strategies

## Tech Stack

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS, NextUI components, Framer Motion
- **Database**: Supabase with pgvector for vector embeddings
- **AI/ML**: 
  - LangChain for chat functionality
  - OpenRouter: Claude Haiku 5.5 for answers (DeepSeek V4.1 Flash fallback), text-embedding-3-small for embeddings
  - ReactFlow for tech stack visualization
- **GitHub API**: Octokit for repository and contribution data
- **UI Components**: 
  - React Icons
  - Lucide React
  - Recharts for data visualization
- **Content**: 
  - React Markdown
  - Gray Matter for frontmatter parsing
  - React Syntax Highlighter

## Features Summary

1. **Home Page**: Featuring about section, skills, timeline, and featured projects
2. **Tech Stack Architect**: Interactive tool for designing and validating technology stacks with AI feedback
3. **Blog System**: Markdown-based blog with filtering capabilities
4. **AI Chatbot**: Conversational interface for exploring the portfolio
5. **GitHub Integration**: Dynamic display of repositories and statistics

## Prerequisites

- Node.js 18.17 or later
- npm or yarn package manager
- Git

## Installation Guide

1. **Clone the Repository**
   ```bash
   git clone https://github.com/medevs/smart-portfolio.git
   cd smart-portfolio
   ```
2. **Install Dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```
3. **Environment Setup**
   Create a `.env.local` file in the root directory with the following variables. All of them are server-only: never prefix them with `NEXT_PUBLIC_`.
   ```env
   # OpenRouter: one key for chat answers and embeddings (https://openrouter.ai/settings/keys).
   # Set a credit limit on the key; it is the hard spending cap for the public chatbot.
   OPENROUTER_API_KEY=your_openrouter_key
   # Optional model overrides (defaults shown)
   # OPENROUTER_CHAT_MODEL=anthropic/claude-haiku-5.5
   # OPENROUTER_FALLBACK_MODEL=deepseek/deepseek-v4.1-flash
   # OPENROUTER_EMBEDDING_MODEL=openai/text-embedding-3-small   # changing it requires a full re-index

   # Supabase
   SUPABASE_URL=your_supabase_url
   SUPABASE_PUBLISHABLE_KEY=sb_publishable_...          # read-only (row-level security)
   SUPABASE_SECRET_KEY=sb_secret_...                    # ingestion script only; never add it to Vercel

   # GitHub (server-only, used by /api/github/profile)
   GITHUB_TOKEN=your_fine_grained_read_only_token

   # Secret salt for anonymous visitor hashes in the chat rate limiter (any long random string,
   # e.g. `openssl rand -hex 32`)
   RATE_LIMIT_SALT=your_random_string

   # Show the AI chat (hidden unless set to true)
   NEXT_PUBLIC_CHAT_ENABLED=true
   ```
4. **Database Setup**
   Run the following SQL in your Supabase SQL editor:
   ```sql
   create extension if not exists vector;

   -- 1536 dimensions = openai/text-embedding-3-small
   create table if not exists documents (
     id bigserial primary key,
     content text,
     metadata jsonb,
     embedding vector(1536)
   );

   create or replace function match_documents(
     query_embedding vector(1536),
     filter jsonb default '{}'::jsonb,
     match_count int default 10
   ) returns table (id bigint, content text, metadata jsonb, similarity float)
   language plpgsql
   set search_path = public
   as $$
   begin
     return query
     select documents.id, documents.content, documents.metadata,
            1 - (documents.embedding <=> query_embedding) as similarity
     from documents
     where documents.metadata @> filter
     order by documents.embedding <=> query_embedding
     limit match_count;
   end;
   $$;

   -- Row-level security: the website (publishable key = anon role) can only read
   alter table documents enable row level security;
   create policy "public read" on documents for select to anon, authenticated using (true);
   revoke insert, update, delete on documents from anon, authenticated;
   ```
   With a few hundred rows no vector index is needed: an exact scan is fast. Add an HNSW index (`using hnsw (embedding vector_cosine_ops)`) if the table grows to many thousands of rows.

5. **Generate Embeddings**
   ```bash
   npm run generate -- --dry-run   # show what would be indexed, write nothing
   npm run generate                # index (unchanged documents reuse their embeddings)
   npm run test-embedding          # read-only search check against the live index
   ```
   The script inserts the new set first and deletes the old rows only after every insert succeeds, so a failed run never leaves the chatbot empty.

6. **Development Server**
   ```bash
   npm run dev
   # or
   yarn dev
   ```
   The application will be available at `http://localhost:3000`
7. **Build for Production**
   ```bash
   npm run build
   # or
   yarn build
   ```

## Project Structure

For a detailed breakdown of the project’s folders and files, see [Project-Structure.md](./Project-Structure.md).

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.