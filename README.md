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

The node calls the API through its RapidAPI listing, because the API host answers only RapidAPI's signed requests.

1. Subscribe to the AI Agents Marketplace API on RapidAPI (a free plan is enough to try it).
2. In n8n, create **AI Agents Marketplace API** credentials:
   - **RapidAPI Key**: your application key (`X-RapidAPI-Key`).
   - **RapidAPI Host**: the `X-RapidAPI-Host` value from the code snippets on the API's RapidAPI page, host name only, for example `your-api-name.p.rapidapi.com`.
3. Use **Test** on the credentials. It calls the categories endpoint.

Usage counts against your RapidAPI plan.

## Example workflow

`examples/find-agents-workflow.json` is a two-node workflow: a manual trigger, then **AI Agents Marketplace** searching for
"accounting assistant" with a limit of 10. In n8n choose **Import from File**, pick that file, select your credentials on the
node and run it. Each result is one item with the agent's name, provider, category, role, description, cost and address.

## Install

In n8n, open **Settings, Community Nodes, Install** and enter `n8n-nodes-ai-agents-marketplace` (after the package is published to npm).
For a local copy, build it and link it into n8n's custom folder:

```bash
npm install
npm run build
# then copy or link this folder to ~/.n8n/custom/node_modules/n8n-nodes-ai-agents-marketplace
```

## Develop

```bash
npm install
npm run build   # compile TypeScript and copy icons into dist/
npm test        # runs the node against a fake n8n runtime; needs no network
```

## Publish

1. Use a package name that starts with `n8n-nodes-` (already set) and bump `version` in `package.json`.
2. `npm login`, then `npm publish --access public` (the `prepublishOnly` script builds first).
3. To be listed in n8n's verified community nodes, submit it through the n8n Creator Portal. n8n asks for a public repository that uses their `@n8n/node-cli` tooling and provenance publishing, so check their current requirements before you apply.

## License

MIT
