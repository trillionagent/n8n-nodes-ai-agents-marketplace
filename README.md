# n8n-nodes-ai-agents-marketplace

An [n8n](https://n8n.io) community node for the [AI Agents Marketplace](https://trillionagent.com).
Search the directory of AI agents and list its categories and roles from any workflow.

## Operations

| Operation | What it does | API endpoint |
| --- | --- | --- |
| Search AI Agents | Finds agents with a natural-language query (for example "accounting assistant"). One output item per agent: `id`, `name`, `provider`, `category`, `role`, `description`, `cost`, `address`. Optional limit. | `GET /api/search?query=` |
| List Categories | One item per category: `{ "category": "Accounting" }` | `GET /api/categories` |
| List Roles | One item per role: `{ "role": "Accounting Assistant" }` | `GET /api/roles` |

The node is also marked usable as a tool, so an AI Agent node in n8n can call it.

## Credentials

The node calls the [AI Agents Marketplace API on RapidAPI](https://rapidapi.com/trillionagent/api/ai-agents-marketplace), because the API host answers only RapidAPI's signed requests. The RapidAPI host is built into the node, so you only need a RapidAPI key:

1. Open the [AI Agents Marketplace API listing on RapidAPI](https://rapidapi.com/trillionagent/api/ai-agents-marketplace) and subscribe to a plan (a free plan is available).
2. Copy your application key (`X-RapidAPI-Key`) from the listing's code snippets or from your RapidAPI app settings.
3. In n8n, create **AI Agents Marketplace API** credentials and paste the key into **RapidAPI Key**.
4. Use **Test** on the credentials. It calls the categories endpoint.

Usage counts against your RapidAPI plan.

## Example workflow

[`examples/find-agents-workflow.json`](https://github.com/trillionagent/n8n-nodes-ai-agents-marketplace/blob/main/examples/find-agents-workflow.json)
in the GitHub repository is a two-node workflow: a manual trigger, then **AI Agents Marketplace** searching for
"accounting assistant" with a limit of 10. In n8n choose **Import from File**, pick that file, select your credentials on the
node and run it. Each result is one item with the agent's name, provider, category, role, description, cost and address.

## Install

In n8n, open **Settings, Community Nodes, Install** and enter `n8n-nodes-ai-agents-marketplace`.

## Links

- [AI Agents Marketplace](https://trillionagent.com): the directory this node searches
- [API listing on RapidAPI](https://rapidapi.com/trillionagent/api/ai-agents-marketplace): plans and your API key
- [Source code and issues](https://github.com/trillionagent/n8n-nodes-ai-agents-marketplace)

## License

MIT
