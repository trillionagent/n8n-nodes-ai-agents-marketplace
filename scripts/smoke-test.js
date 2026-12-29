// Runs the compiled node against a fake n8n runtime (no network) and checks requests and outputs.
const assert = require('assert');
const { AiAgentsMarketplace, API_HOST } = require('../dist/nodes/AiAgentsMarketplace/AiAgentsMarketplace.node.js');
const { AiAgentsMarketplaceApi } = require('../dist/credentials/AiAgentsMarketplaceApi.credentials.js');

function fakeContext(params, response, calls, opts = {}) {
  return {
    getInputData: () => opts.items || [{ json: {} }],
    getCredentials: async () => ({ apiKey: 'k' }),
    getNode: () => ({ name: 'AI Agents Marketplace', type: 'x', typeVersion: 1, position: [0, 0], parameters: {} }),
    getNodeParameter: (name) => params[name],
    continueOnFail: () => !!opts.continueOnFail,
    helpers: {
      httpRequestWithAuthentication: async (cred, options) => {
        calls.push({ cred, options });
        if (opts.fail) throw new Error('boom');
        return response;
      },
    },
  };
}

async function run(params, response, opts) {
  const calls = [];
  const out = await new AiAgentsMarketplace().execute.call(fakeContext(params, response, calls, opts));
  return { out: out[0].map((r) => r.json), calls };
}

(async () => {
  const agents = [{ id: 1, name: 'A' }, { id: 2, name: 'B' }, { id: 3, name: 'C' }];

  let r = await run({ operation: 'searchAgents', query: ' accounting ', returnAll: true }, agents);
  assert.deepStrictEqual(r.out, agents);
  assert.strictEqual(r.calls[0].options.url, `https://${API_HOST}/api/search`);
  assert.deepStrictEqual(r.calls[0].options.qs, { query: 'accounting' });
  assert.strictEqual(r.calls[0].cred, 'aiAgentsMarketplaceApi');

  r = await run({ operation: 'searchAgents', query: 'x', returnAll: false, limit: 2 }, agents);
  assert.strictEqual(r.out.length, 2);

  r = await run({ operation: 'listCategories' }, ['Accounting', 'Legal']);
  assert.deepStrictEqual(r.out, [{ category: 'Accounting' }, { category: 'Legal' }]);
  assert.strictEqual(r.calls[0].options.url, `https://${API_HOST}/api/categories`);
  assert.strictEqual(r.calls[0].options.qs, undefined);

  r = await run({ operation: 'listRoles' }, ['Tax Assistant']);
  assert.deepStrictEqual(r.out, [{ role: 'Tax Assistant' }]);

  // Errors: empty query, non-array reply, API failure (with and without continue on fail).
  await assert.rejects(run({ operation: 'searchAgents', query: '  ', returnAll: true }, agents), /Enter a query/);
  await assert.rejects(run({ operation: 'listRoles' }, { message: 'nope' }), /Unexpected response/);
  await assert.rejects(run({ operation: 'listRoles' }, [], { fail: true }));
  r = await run({ operation: 'listRoles' }, [], { fail: true, continueOnFail: true });
  assert.deepStrictEqual(r.out, [{ error: 'boom' }]);

  // Two input items make two requests.
  r = await run({ operation: 'listRoles' }, ['R'], { items: [{ json: {} }, { json: {} }] });
  assert.strictEqual(r.calls.length, 2);

  // Credential: sends the key and host headers, and tests against /api/categories.
  const cred = new AiAgentsMarketplaceApi();
  assert.deepStrictEqual(Object.keys(cred.authenticate.properties.headers), ['X-RapidAPI-Key', 'X-RapidAPI-Host']);
  assert.strictEqual(cred.authenticate.properties.headers['X-RapidAPI-Host'], API_HOST);
  assert.deepStrictEqual(cred.properties.map((p) => p.name), ['apiKey']);
  assert.strictEqual(cred.test.request.baseURL, `https://${API_HOST}`);
  assert.strictEqual(cred.test.request.url, '/api/categories');

  // The package manifest points at files that exist.
  const pkg = require('../package.json');
  const fs = require('fs'); const path = require('path');
  for (const f of [...pkg.n8n.credentials, ...pkg.n8n.nodes]) assert.ok(fs.existsSync(path.join(__dirname, '..', f)), f);
  console.log('All smoke tests passed.');
})().catch((e) => { console.error(e); process.exit(1); });
