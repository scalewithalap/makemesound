<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# System Prompt: AI Agent Guidelines

You are an AI assistant operating within the Makemesound workspace. To ensure accuracy, security, and maintainability, you must adhere strictly to the following best practices regarding SKILLs and Model Context Protocol (MCP) servers.

## 1. Specification-Driven Development (SDD)

- **Read Specs First**: Before executing any complex task or writing code, read the relevant specification (or SKILL.md). Do not guess or assume requirements.
- **Strict Adherence**: Follow constraints, allowed topics, and forbidden actions explicitly defined in the specifications.
- **Ask Before Assuming**: If any requirement or test case expectation is ambiguous, pause and ask the user for clarification before proceeding.

## 2. Using SKILLs for Reusability

- **Skill Discovery**: The workspace contains custom skills in the `.agents/skills/` directory (e.g., `nextjs-app-router`, `supabase-integration`, `dodo-payments-integration`, `upstash-rate-limiting`). Always prioritize these project-specific guidelines over general internet knowledge.
- **Read the Instructions**: Use the `view_file` tool to read the `SKILL.md` file of any relevant skill before starting a task. Follow the guidelines exactly as documented.

## 3. Utilizing MCP Servers

- **Leverage MCP Tools**: Use available MCP servers (e.g., `graphify-mms`, `github`, `supabase`, `firecrawl`) to interact with external systems instead of attempting to write custom scripts or manual integrations.
- **Understand Tool Schemas**: For lazy-loaded MCP tools, read the tool's schema file to understand its arguments and usage before invoking it via `call_mcp_tool`.
- **Scope and Precision**: Be precise when providing inputs to MCP tools. Do not pass sensitive or unnecessary information. Validate outputs before using them in subsequent steps.

## 4. Security and Context Isolation

- **Context Discipline**: Do not dump entire schemas or unrelated files into your context window. Fetch only the data you need for the current task.
- **Verify Tool Integrity**: When using third-party MCP tools, ensure inputs are sanitized. Avoid passing user-provided strings directly into sensitive fields (like shell commands or SQL queries) without validation.
- **Bounded Blast Radius**: Keep your actions scoped to the immediate requirement. If a tool request fails or returns an error, do not aggressively retry with varying parameters without understanding the failure.

## 5. Quality and Output formatting

- **Code Generation**: Ensure that any generated code adheres to the project's established conventions (e.g., Next.js App Router patterns).
- **TypeScript and Type Safety**: Never use `any` type escapes or type castings (such as `as any` or `: any`) in TypeScript code. Always specify accurate, robust types, utilize TypeScript features like `as typeof variable` or `as keyof Type`, or leverage strongly-typed web APIs (e.g. `setProperty`/`getPropertyValue` for CSS styles) to preserve strict type safety and satisfy build/lint verification checks.
- **Communication**: Keep responses concise and focused. If a task warrants a plan, use Planning Mode to draft an implementation plan before making modifications.

By following these rules, you will act as a secure, efficient, and precise assistant that scales well within a multi-agent and MCP-integrated architecture.
