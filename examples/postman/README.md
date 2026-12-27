# Routara first-request Postman collection

Import [the collection file](routara-first-request.postman_collection.json) into Postman. It provides three requests: list live models, make a small Smart Route chat request, and run the same prompt with DeepSeek. The second chat request demonstrates a manual model switch; it does not implement automatic failover.

If you prefer code, follow the [Python](https://routara.ai/guides/openai-python?utm_source=github&utm_medium=postman_example&utm_campaign=developer_guides) or [Node.js](https://routara.ai/guides/openai-node?utm_source=github&utm_medium=postman_example&utm_campaign=developer_guides) first-request guide. To compare cost before testing, use the [model cost checklist](https://routara.ai/guides/model-cost-check?utm_source=github&utm_medium=postman_example&utm_campaign=developer_guides).

1. [Create an account and API key](https://routara.ai/developers/openai-migration?utm_source=github&utm_medium=repository&utm_campaign=postman_quickstart). Save the complete key when it is shown.
2. In the imported collection's **Variables**, set `ROUTARA_API_KEY` to your key as a local secret/current value. The published JSON has an empty key and no credentials. Do not export or share a collection after filling in a secret.
3. Send **List available models** first. Then send **First chat response — Smart Route**. Inspect the actual `id`, `model`, `choices`, and `usage` fields.
4. If you want to compare another model, send **Switch model — DeepSeek**. Each chat request consumes eligible trial credit or wallet funds. Check the [live catalog](https://routara.ai/catalog?utm_source=github&utm_medium=repository&utm_campaign=postman_quickstart) for current availability and pricing.

Smart Route selects an eligible text model. The optional second ID is an example. Confirm model access and pricing in the catalog first. A 401 means the key needs checking; a 402 means eligible trial credit or wallet funds are needed; a 403 may mean account, model access, or regional restrictions; a 429 means wait before retrying. The collection never stores a sample response or an API token.

## Does a failed tool call cost anything?

The Postman examples above show a first chat request and a manual model change. For a separate test of automatic failover, we kept the model ID fixed and required a tool to include a field while allowing zero properties. That constraint deliberately makes a valid result impossible.

In [six live requests using JSON and streaming](https://routara.ai/guides/openai-sdk-provider-failover#tool-retries), two routes per request returned HTTP 200 with arguments that failed validation. The gateway returned 503 before sending any model output. We saw no balance change and no new settlement for those six requests. Each of six valid controls produced one settlement. These observations cover the tested cases only.

[Inspect the anonymized attempts and run the offline verifier](https://36412749-collab.github.io/routara-openai-failover/tool-failover/#route-attempts) without a key or an API call. The example in which the second route succeeds after invalid arguments uses simulated upstreams.
