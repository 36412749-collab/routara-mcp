# Install Routara in Cline

This installs five optional MCP tools. Leave Cline's existing inference provider and all other MCP servers unchanged. The test uses the published package `routara-mcp@1.0.2`. Check `node --version` and `npx --version` in the environment that launches Cline. Node 22 or later is recommended for the example.

## Cline CLI

Run once in the user's intended Cline profile.

```sh
cline mcp install routara --yes --json -- npx -y routara-mcp@1.0.2
```

Cline CLI 3.0.77 creates an stdio transport under `mcpServers.routara.transport`. Tool discovery works without a key. For authenticated requests the user must set `ROUTARA_API_KEY` locally in the server process environment and reconnect. Do not request the key in chat, put it in a shell command or commit it. Do not overwrite a configured entry.

## Cline extension

For the [extension settings](https://docs.cline.bot/mcp/mcp-overview), open MCP Servers, then Configure and Configure MCP Servers. Merge the `routara` property under the existing `mcpServers` object. Leave automatic approvals off. Omit `env` for discovery, or let the user set the placeholder privately in their local settings if needed.

```json
{
  "mcpServers": {
    "routara": {
      "command": "npx",
      "args": ["-y", "routara-mcp@1.0.2"],
      "env": { "ROUTARA_API_KEY": "YOUR_LOCAL_KEY" },
      "autoApprove": []
    }
  }
}
```

## Verify

1. Reconnect the server. Confirm `routara_list_models`, `routara_chat`, `routara_generate_image`, `routara_generate_video` and `routara_get_video_status` appear.
2. Only with a configured key and permission, call `routara_list_models` with `{}`. A response with `truncated: true` means the tool returned the first 200 IDs. Do not start a generation or retry a region restriction.
3. If setup fails, use the [local check and troubleshooting guide](examples/cline/README.md). [Account and key setup](https://routara.ai/mcp?client=cline&utm_source=cline&utm_medium=directory&utm_campaign=cline_setup) is separate from MCP installation. Generation can incur charges.
