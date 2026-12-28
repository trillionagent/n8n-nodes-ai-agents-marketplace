import type {
	IDataObject,
	IExecuteFunctions,
	IHttpRequestOptions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
	JsonObject,
} from 'n8n-workflow';
import { NodeApiError, NodeConnectionTypes, NodeOperationError } from 'n8n-workflow';

type Operation = 'searchAgents' | 'listCategories' | 'listRoles';

const PATHS: Record<Operation, string> = {
	searchAgents: '/api/search',
	listCategories: '/api/categories',
	listRoles: '/api/roles',
};

/** The host name only: strips a scheme, any path and surrounding spaces, so a pasted URL still works. */
export function cleanHost(value: string): string {
	return value.trim().replace(/^https?:\/\//i, '').replace(/\/.*$/, '');
}

export class AiAgentsMarketplace implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'AI Agents Marketplace',
		name: 'aiAgentsMarketplace',
		icon: { light: 'file:aiagentsmarketplace.svg', dark: 'file:aiagentsmarketplace.dark.svg' },
		group: ['input'],
		version: 1,
		subtitle: '={{$parameter["operation"]}}',
		description: 'Search the AI Agents Marketplace and list its categories and roles',
		defaults: {
			name: 'AI Agents Marketplace',
		},
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		usableAsTool: true,
		credentials: [
			{
				name: 'aiAgentsMarketplaceApi',
				required: true,
			},
		],
		properties: [
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				default: 'searchAgents',
				options: [
					{
						name: 'Search AI Agents',
						value: 'searchAgents',
						description: 'Find AI agents with a natural-language query',
						action: 'Search AI agents',
					},
					{
						name: 'List Categories',
						value: 'listCategories',
						description: 'Get every category in the directory',
						action: 'List categories',
					},
					{
						name: 'List Roles',
						value: 'listRoles',
						description: 'Get every role in the directory',
						action: 'List roles',
					},
				],
			},
			{
				displayName: 'Query',
				name: 'query',
				type: 'string',
				default: '',
				required: true,
				placeholder: 'e.g. accounting assistant',
				description: 'What you are looking for, for example an accounting assistant or an SEO tool',
				displayOptions: { show: { operation: ['searchAgents'] } },
			},
			{
				displayName: 'Return All',
				name: 'returnAll',
				type: 'boolean',
				default: true,
				description: 'Whether to return all results or only up to a given limit',
				displayOptions: { show: { operation: ['searchAgents'] } },
			},
			{
				displayName: 'Limit',
				name: 'limit',
				type: 'number',
				typeOptions: { minValue: 1 },
				default: 50,
				description: 'Max number of results to return',
				displayOptions: { show: { operation: ['searchAgents'], returnAll: [false] } },
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];
		const credentials = await this.getCredentials('aiAgentsMarketplaceApi');
		const host = cleanHost(String(credentials.host ?? ''));
		if (!host) {
			throw new NodeOperationError(this.getNode(), 'Set the RapidAPI Host in the AI Agents Marketplace credentials.');
		}

		for (let i = 0; i < items.length; i++) {
			try {
				const operation = this.getNodeParameter('operation', i) as Operation;
				const options: IHttpRequestOptions = {
					method: 'GET',
					url: `https://${host}${PATHS[operation]}`,
					json: true,
				};
				if (operation === 'searchAgents') {
					const query = String(this.getNodeParameter('query', i)).trim();
					if (!query) {
						throw new NodeOperationError(this.getNode(), 'Enter a query to search for.', { itemIndex: i });
					}
					options.qs = { query };
				}

				const response = (await this.helpers.httpRequestWithAuthentication.call(
					this,
					'aiAgentsMarketplaceApi',
					options,
				)) as unknown;
				if (!Array.isArray(response)) {
					throw new NodeOperationError(this.getNode(), 'Unexpected response from the AI Agents Marketplace API.', {
						itemIndex: i,
					});
				}

				let rows = response as unknown[];
				if (operation === 'searchAgents' && this.getNodeParameter('returnAll', i) === false) {
					rows = rows.slice(0, Number(this.getNodeParameter('limit', i)));
				}

				for (const row of rows) {
					const json: IDataObject =
						typeof row === 'string'
							? { [operation === 'listCategories' ? 'category' : 'role']: row }
							: (row as IDataObject);
					returnData.push({ json, pairedItem: { item: i } });
				}
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({
						json: { error: (error as Error).message },
						pairedItem: { item: i },
					});
					continue;
				}
				if (error instanceof NodeOperationError) {
					throw new NodeOperationError(this.getNode(), error.message, { itemIndex: i });
				}
				throw new NodeApiError(this.getNode(), error as JsonObject, { itemIndex: i });
			}
		}

		return [returnData];
	}
}
