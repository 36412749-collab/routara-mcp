# Routara MCP server for the Routara LLM gateway

[![npm version](https://img.shields.io/npm/v/routara-mcp.svg)](https://www.npmjs.com/package/routara-mcp)
[![MCP Registry](https://img.shields.io/badge/MCP%20Registry-listed-blue)](https://registry.modelcontextprotocol.io/v0.1/servers?search=io.github.36412749-collab%2Froutara-mcp)
[![License: MIT](https://img.shields.io/badge/License-MIT-emerald.svg)](LICENSE)

Official [Model Context Protocol](https://modelcontextprotocol.io) server for [Routara](https://routara.ai). Use Routara chat, image, and video models from Cursor, Claude Desktop, Codex, Windsurf, VS Code, and other MCP clients.

- Website and setup guide: https://routara.ai/mcp?utm_source=github&utm_medium=repository&utm_campaign=mcp_quickstart
- OpenAI-compatible API: https://api.routara.ai/v1
- Create an API key: https://routara.ai/auth?mode=register&returnTo=%2Fapp&utm_source=github&utm_medium=repository&utm_campaign=mcp_quickstart
- Test Cline and check a key before generation: [English](https://github.com/36412749-collab/routara-mcp/blob/main/examples/cline/README.md) / [Chinese](https://github.com/36412749-collab/routara-mcp/blob/main/examples/cline/README.zh-CN.md) / [install settings](https://github.com/36412749-collab/routara-mcp/blob/main/llms-install.md)
- Run a first OpenAI SDK request: [Python and Node.js quickstart](https://github.com/36412749-collab/routara-mcp/blob/main/examples/openai-sdk-migration/README.md)
- Try the API in Postman: [importable first-request collection](https://github.com/36412749-collab/routara-mcp/blob/main/examples/postman/README.md)

Practical walkthroughs: [Python SDK](https://routara.ai/guides/openai-python?utm_source=github&utm_medium=repository&utm_campaign=developer_guides) · [Node.js SDK](https://routara.ai/guides/openai-node?utm_source=github&utm_medium=repository&utm_campaign=developer_guides) · [Cursor MCP](https://routara.ai/guides/mcp-cursor?utm_source=github&utm_medium=repository&utm_campaign=developer_guides) · [Claude Desktop MCP](https://routara.ai/guides/mcp-claude-desktop?utm_source=github&utm_medium=repository&utm_campaign=developer_guides)

## Tool calling and provider failover

Routara is a hosted OpenAI-compatible LLM gateway. This package is the open-source stdio client. A client can ask for a function call, inspect the proposed arguments, execute its own authorized function and continue the conversation. The gateway does not run your function.

For version 1.1.2, pass these arguments to `routara_chat` after configuring your account. This is a billable model request. To validate the setup without spending, use MCP `tools/list` first.

```json
{
  "model": "openai-gpt-5-4-mini",
  "message": "Use weather for Oslo in Celsius.",
  "tools": [{"type":"function","function":{
    "name":"weather","parameters":{"type":"object",
      "properties":{"city":{"type":"string","enum":["Oslo"]},"unit":{"type":"string","enum":["C","F"]}},
      "required":["city","unit"],"additionalProperties":false}
  }}],
  "tool_choice":{"type":"function","function":{"name":"weather"}}
}
```

Read `choices[0].message.tool_calls` and check the function name, parsed JSON and business rules before running a tool. One valid answer might propose `{"city":"Oslo","unit":"C"}`. For a follow-up, send the original messages, the assistant message (including its tool calls) and a tool result with its matching `tool_call_id` in a second request. A valid call is not proof that the provider changed. Compare [the gateway's same-model failover rules](https://routara.ai/docs/provider-failover) with the [reproducible tool-call checks](https://github.com/36412749-collab/routara-openai-failover/tree/main/tool-failover/paired-check).

## Compare gateway behavior

Start with [an offline cost worksheet](https://github.com/36412749-collab/routara-mcp/blob/main/examples/gateway-check/README.md) or [open it in Google Colab](https://colab.research.google.com/github/36412749-collab/routara-mcp/blob/main/examples/gateway-check/gateway-check.ipynb). Compare cost per accepted answer and test a sample client policy for 429, 503, bad credentials and empty text. The worksheet needs no API key or network access.

[Compare Routara, OpenRouter, LiteLLM and Portkey](https://routara.ai/guides/compare-llm-gateways?utm_source=github&utm_medium=repository&utm_campaign=gateway_check) before choosing a fallback policy.

### Can Routara switch providers without changing the model?

For non-streaming text requests to the hosted API, use an exact model ID and omit `X-Fallback-Models`. If the first route fails before output, Routara can try an eligible provider serving that same model. Without a backup, the request can fail. Smart Route allows model selection. The MCP client cannot prove that a provider changed from the returned model name alone.

[See three operator-observed switches and their limits](https://routara.ai/guides/openai-sdk-provider-failover#provider-trace). To check billing separately, read the [tool-call test](https://routara.ai/guides/openai-sdk-provider-failover#tool-arguments) and the [pinned records and checker](https://github.com/36412749-collab/routara-openai-failover/tree/665948ec82ee6eab9b4d9756fcfdba61817e0b4d/tool-failover). Our controlled replay used simulated upstreams. In a separate 14-request live API test, eight rejected cases added no charge and six valid calls settled once each. No MCP tool was executed during those tests.

For a real text call, use `https://api.routara.ai/v1` and `routara/smart-route` for automatic model selection, or choose a specific ID from the catalog. A call can consume credit. Check the returned model and account activity. SDK examples use `ROUTARA_API_KEY` and never require a provider key.

### What happens if HTTP 200 contains invalid tool arguments?

In a [live API test with Claude Sonnet 4.6](https://routara.ai/guides/openai-sdk-provider-failover#invalid-tool-arguments), we sent one non-streaming request with client retries disabled. On [request 5](https://github.com/36412749-collab/routara-openai-failover/blob/31928cab77e8eb824c7cf4144b786f9babc7c58c/tool-failover/reviewer-explicit.json#L141-L172), the first route returned HTTP 200 but the arguments violated the original JSON Schema. Before delivery the gateway tried a second route for the same model. The arguments passed and one charge of $0.00104265 posted.

Requests 2 and 8 used the same body. Both routes failed validation each time. The client received HTTP 503 and neither request accrued a charge. The weather tool was never executed. These are Routara's own API observations. They do not establish an MCP client's retry behavior or a production success rate.

[Review all nine outcomes and reproduce the check](https://github.com/36412749-collab/routara-openai-failover/blob/31928cab77e8eb824c7cf4144b786f9babc7c58c/tool-failover/INDEPENDENT_CHECK.md) · [Browse the developer guides](https://routara.ai/guides)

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
| `routara_list_models` | Filter model IDs with `query`, `limit` and `offset` |
| `routara_chat` | Use `message` or `messages`, with optional `tools` and `tool_choice` |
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
        "ROUTARA_API_KEY": "YOUR_ROUTARA_API_KEY"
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
ROUTARA_API_KEY = "YOUR_ROUTARA_API_KEY"
```

After adding the config, restart your MCP client and ask it to list Routara models. Then ask it to use `routara_chat` with a model available to your account. The MCP connection exposes tools; it does not replace the host application's own model subscription or billing.

## Environment

| Variable | Required | Default |
|---|---:|---|
| `ROUTARA_API_KEY` | Yes for tool calls | None |
| `ROUTARA_API_BASE` | No | `https://api.routara.ai/v1` |
| `ROUTARA_API_TIMEOUT_MS` | No | `30000` |

The process can start and complete the MCP handshake without an API key. A key is resolved only when a Routara tool is invoked, which lets directories validate the server safely.

## Reliability and compatibility in 1.1.2

- Requests time out instead of hanging indefinitely.
- Safe GET requests use bounded retries for transient failures. The client sends a generation POST once. If you lose the response, check usage and application state before issuing another request.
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
