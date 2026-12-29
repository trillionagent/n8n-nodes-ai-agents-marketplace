import type {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class AiAgentsMarketplaceApi implements ICredentialType {
	name = 'aiAgentsMarketplaceApi';

	displayName = 'AI Agents Marketplace API';

	documentationUrl = 'https://rapidapi.com/trillionagent/api/ai-agents-marketplace';

	icon = { light: 'file:aiagentsmarketplace.svg', dark: 'file:aiagentsmarketplace.dark.svg' } as const;

	properties: INodeProperties[] = [
		{
			displayName: 'RapidAPI Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			description:
				'Your RapidAPI application key (X-RapidAPI-Key). Subscribe to the AI Agents Marketplace API on RapidAPI (a free plan is available) to get one: https://rapidapi.com/trillionagent/api/ai-agents-marketplace',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				'X-RapidAPI-Key': '={{$credentials.apiKey}}',
				'X-RapidAPI-Host': 'ai-agents-marketplace.p.rapidapi.com',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://ai-agents-marketplace.p.rapidapi.com',
			url: '/api/categories',
			method: 'GET',
		},
	};
}
