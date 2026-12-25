# Check Routara in Cline before sending a prompt

[中文步骤](README.zh-CN.md) · [Cline settings](../../llms-install.md) · [Routara account and key setup](https://routara.ai/mcp?client=cline&lang=en&utm_source=github&utm_medium=tutorial&utm_campaign=cline_setup)

A connected server can show five tools even if you have never supplied a key. Here's how to check what actually works, then try a small code review if you want one. These tools run alongside the model you already use to drive Cline. Installing them leaves that provider alone.

## 1. Reproduce a missing model offline

With Node.js 22+ and npm, run the following in a fresh directory. Installation downloads packages. The check itself runs on your machine, ignores any real key and makes no Internet requests.

```sh
git clone --depth 1 https://github.com/36412749-collab/routara-mcp.git
cd routara-mcp/examples/cline
npm ci --ignore-scripts
node check.mjs
```

The [check](check.mjs) starts the npm release over stdio. It points that process at a temporary HTTP server on `127.0.0.1`. The fixture serves 201 synthetic model IDs, validates the chat request body and sends a canned reply. A successful run prints these three lines.

```text
tools/list: 5 tools
fixture: count=200 truncated=true
fixture: 201 in, 200 out. Chat payload OK (loopback only).
```

`fixture-200` exists on the mock server but never reaches the MCP client. Release `1.0.2` takes the first 200 IDs. It has no page parameter. The last line checks the request format only. It cannot tell you whether a real model can answer.

## 2. Add the tools to Cline

Choose one setup path. With the Cline CLI, first check `node --version` and `npx --version` in the same environment as Cline, then install once.

```sh
cline mcp install routara --yes --json -- npx -y routara-mcp@1.0.2
```

For the IDE extension, use [the settings example](../../llms-install.md#cline-extension) instead. Keep your existing servers and leave tool approval on. Reconnect and look for `routara_list_models`, `routara_chat`, `routara_generate_image`, `routara_generate_video` and `routara_get_video_status`.

## 3. Check the key and find a usable ID

Check [service availability](https://routara.ai/compliance). Open [the Cline setup page](https://routara.ai/mcp?client=cline&lang=en&utm_source=github&utm_medium=tutorial&utm_campaign=cline_setup), sign in and create a key in API Keys. Use a dedicated key with a low limit if available. Configure `ROUTARA_API_KEY` privately in your server environment. Keep it out of prompts, project files, screenshots and shell history. Reconnect after changing it.

In Cline, ask it to **call only `routara_list_models` with `{}` and report count and truncated**. Review the tool name before you approve. Your host agent may use its own provider to interpret prompts. To check the package directly with the environment variable set in your current shell, run the command below.

```sh
node check.mjs --live-list
```

The live mode sends one authenticated `GET /v1/models` through MCP. It does not call a generation endpoint. A terminal success checks that terminal's environment. If the IDE still fails, check the environment of the process it launched.

When `truncated` is true, look up a **chat** ID in the [catalog](https://routara.ai/catalog?client=cline&utm_source=github&utm_medium=tutorial&utm_campaign=cline_setup). You can also search the IDs returned by the REST endpoint in a local Node script. Edit the search string before running it. This is a separate metadata request.

```js
const term = "deepseek"
const key = process.env.ROUTARA_API_KEY?.trim()
if (!key) throw new Error("Missing local key")
const res = await fetch("https://api.routara.ai/v1/models", {
  headers: { Authorization: "Bearer " + key },
  redirect: "error"
})
if (!res.ok) throw new Error("HTTP " + res.status)
const { data } = await res.json()
console.log(data.map(m => m.id).filter(id => id.toLowerCase().includes(term)))
```

## 4. Optional paid example — review a boundary condition

Verify model access and [current prices](https://routara.ai/pricing?client=cline&utm_source=github&utm_medium=tutorial&utm_campaign=cline_setup) first. Replace the placeholder with a current text model ID. Only approve this one `routara_chat` call if you want to spend credits. The output cap does not limit the price of the input or your host agent.

```json
{
  "model": "PASTE_CHAT_MODEL_ID_HERE",
  "message": "Orders of 50 or more get free shipping. For total => total > 50, give the expected and actual booleans at 49.99, 50 and 50.01, then fix the predicate. No other tools.",
  "max_tokens": 128
}
```

You can grade the answer without trusting another model.

| Total | Expected | Current result |
| ---: | :---: | :---: |
| 49.99 | false | false |
| 50.00 | true | false |
| 50.01 | true | true |

The fix is `total => total >= 50`. Only the middle row catches the bug. Check that the message is nonempty and the result makes sense. If it fails, check usage and request status before retrying.

## Where to look when it fails

| Symptom | Next check |
| --- | --- |
| No tools | Check the Cline process can run `npx`. Review the server log, the installed package and the settings format. |
| Tools appear, list fails | Verify the key reached that process. HTTP 401 calls for checking the credential. Never paste it into a support thread. |
| HTTP 403 with `jurisdiction_blocked` | Stop. The service is unavailable in that region. |
| ID missing from the tool | Read `truncated` and compare with `GET /v1/models`. Check access and model type separately. |
| 429, 5xx or empty content | Record the UTC time, model ID, status and request ID if present. Check limits, service health and usage before another paid attempt. |

**What we verified on 2026-12-25.** On Windows with Node.js 24.18, Cline CLI 3.0.77 registered the npm package. The Cline core 0.2.3 client discovered all five tools and returned `count=200` and `truncated=true` with a real key. The included check also passed locally and in live list mode. The chat example above has a human-checkable expected answer. The automated chat test uses the loopback fixture. These checks do not establish a Marketplace listing.
