# Platform submission copy-paste (routara-mcp v1.1.2)

## npm

For automated releases, configure the existing `routara-mcp` package's npm
Trusted Publisher to allow direct `npm publish` from GitHub Actions:

- GitHub owner: `36412749-collab`
- Repository: `routara-mcp`
- Workflow filename: `publish.yml`
- Allowed action: `npm publish`

After CI passes, push a new tag matching `package.json` (for example,
`v1.1.2`). The publish workflow builds and verifies the npm package and MCPB,
publishes npm, registers the same version in the official MCP Registry, then
creates the GitHub Release. Do not push the tag until Trusted Publisher is
configured: the existing npm token path failed for v1.1.1.

Verify the published npm version, official Registry version, GitHub Release,
and a clean `npx routara-mcp@<version>` handshake before updating directories.

## Official MCP Registry

Download CLI: https://github.com/modelcontextprotocol/registry/releases

```bash
cd packages/routara-mcp
mcp-publisher login github
mcp-publisher validate
mcp-publisher publish
```

Verify: `curl "https://registry.modelcontextprotocol.io/v0/servers?search=routara"`

## Public listings and submissions

Always verify the current entry first. Update the existing record when the name and repository match. Recheck the catalog before mentioning availability. The source tree can be ahead of npm.

- [Official registry](https://registry.modelcontextprotocol.io/v0.1/servers?search=routara) and [published npm package](https://www.npmjs.com/package/routara-mcp)
- [Glama](https://glama.ai/mcp/servers/36412749-collab/routara-mcp)
- [PulseMCP](https://www.pulsemcp.com/servers/routara)
- [MCP.so](https://mcp.so/servers/routara-mcp)
- [Cline application](https://github.com/cline/mcp-marketplace/issues/2069)
- [Awesome MCP Servers submission](https://github.com/punkpeye/awesome-mcp-servers/pull/24785)
- [Awesome AI Gateways submission](https://github.com/ai-gateways/awesome-ai-gateways/pull/147)

The manual registry sync was scoped to the existing npm 1.0.2 release. Use the regular release process for future versions.

## Canonical setup

Routara is a hosted API gateway. Install `routara-mcp` via npm. Use `ROUTARA_API_KEY` in a secure client configuration. The OpenAI-compatible SDK base URL is `https://api.routara.ai/v1`. Use `routara/smart-route` for a first text request or an explicit catalog ID.

[Setup](https://routara.ai/mcp) · [SDK guide](https://routara.ai/guides/openai-python) · [Compare model routing](https://routara.ai/guides/compare-llm-gateways)
