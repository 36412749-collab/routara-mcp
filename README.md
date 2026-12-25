# Routara MCP Server
[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-36412749-collab-routara-mcp-df89dc61/badge.svg)](https://www.tensorblock.co/mcp/servers/github-36412749-collab-routara-mcp-df89dc61)


[![npm version](https://img.shields.io/npm/v/routara-mcp.svg)](https://www.npmjs.com/package/routara-mcp)
[![MCP Registry](https://img.shields.io/badge/MCP%20Registry-listed-blue)](https://registry.modelcontextprotocol.io/v0.1/servers?search=io.github.36412749-collab%2Froutara-mcp)
[![License: MIT](https://img.shields.io/badge/License-MIT-emerald.svg)](LICENSE)

Official [Model Context Protocol](https://modelcontextprotocol.io) server for [Routara](https://routara.ai). Use Routara chat, image, and video models from Cursor, Claude Desktop, Codex, Windsurf, VS Code, and other MCP clients.

- Website and setup guide: https://routara.ai/mcp?utm_source=github&utm_medium=repository&utm_campaign=mcp_quickstart
- OpenAI-compatible API: https://api.routara.ai/v1
- Create an API key: https://routara.ai/auth?mode=register&returnTo=%2Fapp&utm_source=github&utm_medium=repository&utm_campaign=mcp_quickstart
- Run a first OpenAI SDK request: [Python and Node.js quickstart](examples/openai-sdk-migration/README.md)
- Try the API in Postman: [importable first-request collection](examples/postman/README.md)

Practical walkthroughs: [Python SDK](https://routara.ai/guides/openai-python?utm_source=github&utm_medium=repository&utm_campaign=developer_guides) · [Node.js SDK](https://routara.ai/guides/openai-node?utm_source=github&utm_medium=repository&utm_campaign=developer_guides) · [Cursor MCP](https://routara.ai/guides/mcp-cursor?utm_source=github&utm_medium=repository&utm_campaign=developer_guides) · [Claude Desktop MCP](https://routara.ai/guides/mcp-claude-desktop?utm_source=github&utm_medium=repository&utm_campaign=developer_guides)

## Compare gateway behavior

Start with [an offline cost worksheet](examples/gateway-check/README.md) or [open it in Google Colab](https://colab.research.google.com/github/36412749-collab/routara-mcp/blob/main/examples/gateway-check/gateway-check.ipynb). Compare cost per accepted answer and test a sample client policy for 429, 503, bad credentials and empty text. The worksheet needs no API key or network access.

[Compare Routara, OpenRouter, LiteLLM and Portkey](https://routara.ai/guides/compare-llm-gateways?utm_source=github&utm_medium=repository&utm_campaign=gateway_check) before choosing a fallback policy.

For a real text call, use `https://api.routara.ai/v1` and `routara/smart-route` for automatic model selection, or choose a specific ID from the catalog. A call can consume credit. Check the returned model and account activity. SDK examples use `ROUTARA_API_KEY` and never require a provider key.

## Inspect before installing

[![Routara MCP server on Glama](https://glama.ai/mcp/servers/36412749-collab/routara-mcp/badges/score.svg)](https://glama.ai/mcp/servers/36412749-collab/routara-mcp)

[Browse the five tool schemas and quality score on Glama](https://glama.ai/mcp/servers/36412749-collab/routara-mcp). You can also try the [MCP Inspector](https://glama.ai/mcp/inspector). Keep credentials on your machine. The published npm version, GitHub release and development branch can differ. Use the npm badge for the CLI release.

## Install

Check [availability and terms](https://routara.ai/compliance) before making a request. If a call returns `403 jurisdiction_blocked`, service is unavailable in that region. Stop the workflow. Changing the model or adding credit cannot resolve that response.

```bash
npx -y routara-mcp
```

Or install the one-click `routara-mcp.mcpb` bundle from the latest GitHub release.

## Tools

| Tool | Description |
|---|---|
| `routara_list_models` | Search and paginate the live model catalog |
| `routara_chat` | Single-turn or multi-turn chat, including tool calls |
| `routara_generate_image` | Text-to-image and reference-image generation |
| `routara_generate_video` | Text-to-video and image-to-video submission |
| `routara_get_video_status` | Poll an asynchronous video task |

## MCP client configuration

```json
{
  "mcpServers": {
    "routara": {
      "command": "npx",
      "args": ["-y", "routara-mcp"],
      "env": {
        "ROUTARA_API_KEY": "sk-or-v1-YOUR_KEY_HERE"
      }
    }
  }
}
```

### OpenAI Codex

```toml
[mcp_servers.routara]
command = "npx"
args = ["-y", "routara-mcp"]
enabled = true

[mcp_servers.routara.env]
ROUTARA_API_KEY = "sk-or-v1-YOUR_KEY_HERE"
```

After adding the config, restart your MCP client and ask it to list Routara models. Then ask it to use `routara_chat` with a model available to your account. The MCP connection exposes tools; it does not replace the host application's own model subscription or billing.

## Environment

| Variable | Required | Default |
|---|---:|---|
| `ROUTARA_API_KEY` | Yes for tool calls | None |
| `ROUTARA_API_BASE` | No | `https://api.routara.ai/v1` |
| `ROUTARA_API_TIMEOUT_MS` | No | `30000` |

The process can start and complete the MCP handshake without an API key. A key is resolved only when a Routara tool is invoked, which lets directories validate the server safely.

## Reliability and compatibility on the development branch

- Requests time out instead of hanging indefinitely.
- Transient network errors, HTTP 429, and HTTP 5xx responses are retried with bounded backoff.
- API errors include the upstream request ID and retry delay when available.
- `routara_chat` returns the complete OpenAI-compatible response, preserving reasoning content and tool calls.
- Media parameters are forwarded only when explicitly supplied; model-specific support varies.

## Development

```bash
npm ci
npm run build
npm test
npm run validate:registry
npm run build:mcpb
```

For a live API smoke test:

```bash
ROUTARA_API_KEY=sk-or-v1-... npm run test:live
```

## Directory listings

- [npm](https://www.npmjs.com/package/routara-mcp)
- [Official MCP Registry](https://registry.modelcontextprotocol.io/v0.1/servers?search=routara)
- [Glama](https://glama.ai/mcp/servers/36412749-collab/routara-mcp)
- [mcp.so](https://mcp.so/servers/routara-mcp)
- [PulseMCP](https://www.pulsemcp.com/servers/routara)

For model availability, use `routara_list_models` or the [live catalog](https://routara.ai/catalog?utm_source=github&utm_medium=repository&utm_campaign=mcp_quickstart). Directory descriptions can be older than the current catalog.

## Security

Do not commit API keys. If a key is exposed, revoke it in the Routara dashboard immediately. Please report security issues privately to nbjack9897@gmail.com.

## License

MIT
