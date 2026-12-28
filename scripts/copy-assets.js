// Copies the icon files next to the compiled code, since tsc does not copy .svg or .json.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const copies = [
  ['nodes/AiAgentsMarketplace/aiagentsmarketplace.svg', 'dist/nodes/AiAgentsMarketplace/aiagentsmarketplace.svg'],
  ['nodes/AiAgentsMarketplace/AiAgentsMarketplace.node.json', 'dist/nodes/AiAgentsMarketplace/AiAgentsMarketplace.node.json'],
  ['nodes/AiAgentsMarketplace/aiagentsmarketplace.dark.svg', 'dist/nodes/AiAgentsMarketplace/aiagentsmarketplace.dark.svg'],
  ['credentials/aiagentsmarketplace.dark.svg', 'dist/credentials/aiagentsmarketplace.dark.svg'],
  ['credentials/aiagentsmarketplace.svg', 'dist/credentials/aiagentsmarketplace.svg'],
];
for (const [from, to] of copies) {
  fs.mkdirSync(path.dirname(path.join(root, to)), { recursive: true });
  fs.copyFileSync(path.join(root, from), path.join(root, to));
}
console.log('Assets copied.');
