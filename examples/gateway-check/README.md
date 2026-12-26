# Which gateway run costs less per usable answer?

Two routes answered the same 100 prompts. A cost $1.80 and passed 90 checks. B cost $1.60 and passed 64 checks. For the same quality bar, A costs **$0.020** per accepted answer and B costs **$0.025**. The lower invoice can buy fewer usable results.

These are fictional runs. The worksheet makes no API requests and contains no customer data. Run it locally with Python 3.9+ or [open the notebook in Google Colab](https://colab.research.google.com/github/36412749-collab/routara-mcp/blob/main/examples/gateway-check/gateway-check.ipynb). No key is needed.

```sh
python examples/gateway-check/compare.py
```

## Run your own comparison

1. Pick a task with a measurable pass condition. For translation, require valid JSON, identical key paths and intact placeholders. Check the translation itself with a reviewer.
2. Freeze the prompts, model IDs where possible, output caps, timeout and grading rules. Save one result per logical request. Count retries in the bill, once. Count a successful retried request as one accepted answer.
3. Reconcile billed totals with the account ledger. Include allocated fixed and operating costs if you compare a paid service with a self-hosted proxy. Keep the currency and time window the same.
4. Replace the sample totals and counts with aggregate numbers. With zero accepted results the unit cost is undefined. Keep that failure visible.
5. Run the local status examples. The sample policy stops on a bad credential or empty text and permits one approved alternative for rate limits or a temporary outage. Validate tool calls separately. Only a live integration can confirm a service's behavior.

[Routara, OpenRouter, LiteLLM and Portkey routing controls](https://routara.ai/guides/compare-llm-gateways?utm_source=github&utm_medium=example&utm_campaign=gateway_check) · [Token cost worked example](https://routara.ai/guides/model-cost-check?utm_source=github&utm_medium=example&utm_campaign=gateway_check)

For an optional **billable** test, use the [Python or Node.js example](../openai-sdk-migration/README.md) locally. The Routara SDK base URL is `https://api.routara.ai/v1`. The default route is `routara/smart-route`. Use a specific catalog ID when an evaluation must keep the model fixed. Never add API keys, private prompts or customer records to a shared notebook.

## Who answered after a failure?

If a benchmark allows fallback, keep answers from a different model separate from the primary's results. A 200 alone cannot identify the model. The [cross-model fallback lab](https://github.com/36412749-collab/routara-openai-failover/tree/v1.0.0) checks the requested model, routed model, response body and text together. It includes a 503 example and runs offline after dependency installation.
