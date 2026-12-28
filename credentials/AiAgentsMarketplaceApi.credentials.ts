import type {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class AiAgentsMarketplaceApi implements ICredentialType {
	name = 'aiAgentsMarketplaceApi';

	displayName = 'AI Agents Marketplace API';

	documentationUrl = 'https://trillionagent.com';

	icon = { light: 'file:aiagentsmarketplace.svg', dark: 'file:aiagentsmarketplace.dark.svg' } as const;

	properties: INodeProperties[] = [
		{
			displayName: 'RapidAPI Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			description: 'Your RapidAPI application key (X-RapidAPI-Key). Subscribe to the AI Agents Marketplace API on RapidAPI to get one.',
		},
		{
			displayName: 'RapidAPI Host',
			name: 'host',
			type: 'string',
			default: '',
			required: true,
			placeholder: 'e.g. your-api-name.p.rapidapi.com',
			description:
				'The X-RapidAPI-Host value shown in the code snippets on the API\'s RapidAPI page. Enter the host name only, without https://.',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				'X-RapidAPI-Key': '={{$credentials.apiKey}}',
				'X-RapidAPI-Host': '={{$credentials.host}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: '=https://{{$credentials.host}}',
			url: '/api/categories',
			method: 'GET',
		},
	};
}
