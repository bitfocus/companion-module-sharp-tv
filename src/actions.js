import { AV_MODES, DISPLAY_INPUTS, INPUTS, SLEEP_TIMES, VIEW_MODES } from './choices.js'

const dropdown = (label, choices, defaultValue = '1') => ({
	type: 'dropdown',
	id: 'action',
	label,
	default: defaultValue,
	choices: choices.map(({ id, label }) => ({ id, label })),
})

const number = (label, min, max, defaultValue) => ({
	type: 'number',
	id: 'action',
	label,
	default: defaultValue,
	min,
	max,
})

export function getActions(instance) {
	const send = (command, value) => instance.device?.send(command, value)
	const fixed = (name, command, value, description) => ({
		name,
		description,
		options: [],
		callback: () => send(command, value),
	})
	const withOption = (name, command, field, description) => ({
		name,
		description,
		options: [field],
		callback: ({ options }) => send(command, options.action),
	})

	return {
		pw_on: fixed('Network Card ON', 'RSPW', 2, 'Lets the TV be turned on over the network while it is in standby'),
		pw_off: fixed('Network Card OFF', 'RSPW', 0),
		stb_on: fixed('Standby Power ON', 'POWR', 1, 'Turns the TV on'),
		stb_off: fixed('Standby Power OFF', 'POWR', 0, 'Puts the TV in standby'),
		input_tv: fixed('Input Select TV', 'ITVD', 0),
		input: withOption('Input Select', 'IAVD', dropdown('Input', INPUTS)),
		input_display: withOption(
			'Input Select (professional displays)',
			'INPS',
			dropdown('Input', DISPLAY_INPUTS, '10'),
			'For displays such as the PN-M and PN-B series',
		),
		av_mode: withOption('AV Mode Selection', 'AVMD', dropdown('Mode', AV_MODES)),
		volume: withOption('Set Volume', 'VOLM', number('Volume', 0, 100, 50)),
		view_mode: withOption('View Mode', 'WIDE', dropdown('Mode', VIEW_MODES)),
		ch_analog: withOption('Direct Channel (Analog)', 'DCCH', number('Channel', 1, 135, 1)),
		ch_digital_l: withOption('Direct Channel (Digital <10000)', 'DC10', number('Channel', 0, 9999, 1)),
		ch_digital_h: withOption('Direct Channel (Digital >10000)', 'DC11', {
			...number('Channel', 0, 6383, 1),
			description: 'The channel number minus 10000, so 0 to 6383 are channels 10000 to 16383',
		}),
		ch_up: fixed('Channel Up', 'CHUP', 1),
		ch_down: fixed('Channel Down', 'CHDW', 2),
		mute_on: fixed('Mute Audio ON', 'MUTE', 1),
		mute_off: fixed('Mute Audio OFF', 'MUTE', 2),
		mute_tog: fixed('Toggle Mute Audio', 'MUTE', 0),
		surround_on: fixed('Surround Audio ON', 'ACSU', 1),
		surround_off: fixed('Surround Audio OFF', 'ACSU', 2),
		surround_tog: fixed('Toggle Surround Audio', 'ACSU', 0),
		cc_tog: fixed('Toggle Closed Captions', 'CLCP', 1),
		sleep: withOption('Sleep Timer', 'OFTM', dropdown('Time', SLEEP_TIMES)),
	}
}
