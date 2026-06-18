---
name: nextjs-app-router
description: Guidelines for Next.js App Router conventions, client/server boundaries, and streaming transformations.
---

# Next.js App Router Best Practices

Guidelines for working with Next.js App Router, routing conventions, streaming responses, and edge execution.

## Core Guidelines

1. **Client & Server Components Separation**:
   - Keep Server Components for data fetching, backend integration, and initial page load.
   - Use `"use client"` ONLY for components that require hooks, interactive event handlers, browser APIs, or client state.
2. **Streaming Transformations at the Edge**:
   - For interactive and real-time outputs, stream the responses from API route handlers using Next.js Edge Runtime.
   - Ensure header mutations (like streaks, limits, or tokens) are updated _before_ returning the stream, as headers cannot be modified once the streaming response has started.
3. **Avoid Deprecated conventions**:
   - Check API syntax and parameters against Next.js documentation files in `node_modules/next/dist/docs/` before implementing changes.
4. **Leverage MCP Tools**:
   - Use `chrome-devtools-mcp` tools when debugging layout anomalies, testing network requests, or analyzing performance insights inside the browser window.
   - Use tools like `chrome-devtools-mcp/list_console_messages` or `chrome-devtools-mcp/take_screenshot` to perform automated verification of frontend features.
