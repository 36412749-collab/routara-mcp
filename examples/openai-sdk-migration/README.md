# Get a first Routara response with the OpenAI SDK

This example keeps the OpenAI SDK request shape. The changes are the API key, base URL, and model ID. It makes one small, real chat request; it does not simulate a response or claim a fixed price or latency.

For a step-by-step walkthrough, use the [Python guide](https://routara.ai/guides/openai-python?utm_source=github&utm_medium=example&utm_campaign=developer_guides) or [Node.js guide](https://routara.ai/guides/openai-node?utm_source=github&utm_medium=example&utm_campaign=developer_guides). The scripts below are the runnable source files.

## Before you run it

1. [Create a Routara account and API key](https://routara.ai/developers/openai-migration?utm_source=github&utm_medium=repository&utm_campaign=openai_sdk_quickstart). Google and GitHub sign-in are available. Save the full key when it is shown.
2. Set `ROUTARA_API_KEY` in your local environment. Keep it out of source code and screenshots.
3. Start with `routara/smart-route` for automatic selection of an eligible text model. Check the served model in the response. Model availability and prices can change; check the [live catalog](https://routara.ai/catalog?utm_source=github&utm_medium=repository&utm_campaign=openai_sdk_quickstart) before using another ID.

An account may need email verification, eligible trial credit, or wallet funds before a billable request can succeed. The example prints the real HTTP status if it fails.

## Python

```bash
python -m pip install openai
python python/first_request.py
```

## Node.js

Requires Node.js 22 or newer for the current OpenAI SDK release.

```bash
npm init -y
npm install openai
node javascript/first_request.mjs
```

Run the commands from this directory. Both scripts read `ROUTARA_API_KEY` and optionally `ROUTARA_MODEL` from the environment. They use `https://api.routara.ai/v1` as the base URL and print the response ID, model, token usage, and assistant text returned by the API.

## Change models safely

Set `ROUTARA_MODEL` to an ID from the live catalog, then rerun the example. Check the model's input/output pricing, supported features, and your account balance first. A successful call to one model does not prove that every model or media feature is available to your account.

## If the request fails

| Status | Check |
|---|---|
| 401 | Confirm that the key is complete and active. A masked key from the dashboard cannot be used as a secret. |
| 402 | Check credit and eligibility before trying again. |
| 403 | If the code is `jurisdiction_blocked`, stop. Service is unavailable in this region. For other codes, check permissions and account eligibility. |
| 429 | Wait for the retry window before sending another request. |
| 5xx | Record the request ID and retry later; avoid an unbounded retry loop. |

Prefer a request editor? [Import the Postman collection](../postman/README.md) to list live models and run the same chat shape with Qwen or DeepSeek. See the [API documentation](https://routara.ai/docs?utm_source=github&utm_medium=repository&utm_campaign=openai_sdk_quickstart) and [MCP setup guide](https://routara.ai/mcp?utm_source=github&utm_medium=repository&utm_campaign=openai_sdk_quickstart) for the other integration paths. MCP tools do not change the model provider or billing of the host AI application.
