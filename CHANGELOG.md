# Changelog

## 1.1.2 - 2026-12-28

- Upgrade Zod to 4.6.7 and use explicit string keys for JSON arguments.
- Accept null assistant content when returning a function call with its tool result.
- Limit automatic retries to reads so a connection failure cannot silently replay a generation POST.
- Add a concrete function tool example and separate client retry behavior from server-side routing.

- Prepared npm and MCP Registry publishing with a tested standalone CLI entry point.
- Made the MCPB and Docker entry points match the npm executable.
- Included the current package version in the MCP handshake and API user agent.

## 1.1.1 - 2026-07-20

- Fixed Smithery hosted discovery and configurable server creation.
- Added Smithery deployment metadata to the npm package.
- Corrected official Registry and mcp.so directory links.
- Updated mcp.so ownership and current 787+ model positioning.

## 1.1.0 - 2026-07-20

- Added bounded request timeouts and retries for transient failures.
- Added request ID and retry-after details to structured errors.
- Added multi-turn chat, system/developer messages, and function-tool input.
- Preserved complete upstream chat responses, including reasoning and tool calls.
- Added model search and pagination with accurate total counts.
- Added reference-image, aspect-ratio, quality, resolution, and related media inputs.
- Added model-aware video status polling.
- Rebuilt the MCPB as a minimal validated bundle.
- Fixed automated npm, MCP Registry, and GitHub Release publishing.
