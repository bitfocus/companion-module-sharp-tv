export const DEFAULT_PORT = 10008

export function getConfigFields() {
	return [
		{
			type: 'textinput',
			id: 'host',
			label: 'Address of the display',
			width: 8,
			default: '',
			minLength: 1,
		},
		{ type: 'number', id: 'port', label: 'Port', width: 4, default: DEFAULT_PORT, min: 1, max: 65535 },
		{
			type: 'textinput',
			id: 'user',
			label: 'ID',
			description: 'Leave the ID and password empty if they are not set on the display',
			width: 6,
			default: '',
		},
		{ type: 'secret-text', id: 'pass', label: 'Password', width: 6 },
	]
}
