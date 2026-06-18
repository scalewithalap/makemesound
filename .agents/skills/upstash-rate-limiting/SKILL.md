---
name: upstash-rate-limiting
description: Guidelines on utilizing Upstash Redis and sliding-window rate limiting.
---

# Upstash Redis & Rate Limiting Best Practices

Instructions for setting up and managing tiered rate limiters using Upstash Redis.

## Core Guidelines

1. **Tiered Limits Execution**:
   - Centralize rate limiting rules per tier (Free, Silver, Gold).
   - Use Upstash sliding-window rate limiting algorithms to prevent burst traffic and service abuse.
2. **Graceful Degradation (Fail Open)**:
   - Always implement rate limit checks inside a try-catch block.
   - If Redis connection times out or credentials are missing, gracefully log a console warning and let the transformation proceed (fail open) to prioritize user experience.
3. **Use Unique Scopes**:
   - Scope rate limits by IP address (`request.ip`) for public/anonymous actions.
   - Scope rate limits by authenticated user ID (`user.id`) for dashboard or tier-based actions.
4. **Caching & Efficiency**:
   - Use an `ephemeralCache` Map instance defined outside the handler block to locally cache rate-limiting checks across warm serverless function instances, saving network latency.
5. **Leverage MCP Tools**:
   - Use available tools for monitoring performance or simulating network constraints to ensure rate limits trigger at precise boundaries without false-positives.
