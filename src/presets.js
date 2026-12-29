import { combineRgb } from '@companion-module/base'
import { AV_MODES, DISPLAY_INPUTS, INPUTS, SLEEP_TIMES, VIEW_MODES } from './choices.js'

const button = (name, text, actionId, options = {}) => ({
	type: 'simple',
	name,
	style: { text, size: 18, color: combineRgb(255, 255, 255), bgcolor: combineRgb(0, 0, 0) },
	steps: [{ down: [{ actionId, options }], up: [] }],
	feedbacks: [],
})

const channelButton = (actionId) => ({
	...button('Channel', 'CH $(local:channel)', actionId, {
		action: { isExpression: true, value: '$(local:channel)' },
	}),
	localVariables: [{ variableType: 'simple', variableName: 'channel', startupValue: 1 }],
})

export function getPresets() {
	const presets = {
		channel_analog: channelButton('ch_analog'),
		channel_digital: channelButton('ch_digital_l'),
	}
	const add = (id, ...args) => {
		presets[id] = button(...args)
		return id
	}
	const forChoices = (actionId, choices, prefix = '') =>
		choices.map(({ id, label, short }) =>
			add(`${actionId}_${id}`, prefix + label, prefix + (short ?? label), actionId, { action: id }),
		)
	const actions = (section, list) =>
		list.map(([actionId, text, options]) =>
			add(`${section}_${actionId}_${options?.action ?? ''}`, text, text, actionId, options),
		)
	const channels = (presetId, count) => ({
		id: presetId,
		name: 'Channels',
		type: 'template',
		presetId,
		templateVariableName: 'channel',
		templateValues: Array.from({ length: count }, (_, i) => ({ name: `CH ${i + 1}`, value: i + 1 })),
	})
	const simple = (id, definitions) => ({ id, name: 'Buttons', type: 'simple', presets: definitions })

	const structure = [
		{
			id: 'power',
			name: 'Power',
			definitions: actions('power', [
				['stb_on', 'Standby ON'],
				['stb_off', 'Standby OFF'],
				['pw_on', 'Network Card ON'],
				['pw_off', 'Network Card OFF'],
			]),
		},
		{
			id: 'inputs',
			name: 'Inputs',
			definitions: [add('input_tv', 'TV', 'TV', 'input_tv'), ...forChoices('input', INPUTS)],
		},
		{
			id: 'display_inputs',
			name: 'Inputs (professional displays)',
			definitions: forChoices('input_display', DISPLAY_INPUTS),
		},
		{
			id: 'sound',
			name: 'Volume / Sound',
			definitions: actions('sound', [
				...[0, 25, 50, 75, 100].map((level) => ['volume', `Vol ${level}%`, { action: level }]),
				['mute_on', 'Mute ON'],
				['mute_off', 'Mute OFF'],
				['mute_tog', 'Mute Toggle'],
				['surround_on', 'SURR ON'],
				['surround_off', 'SURR OFF'],
				['surround_tog', 'SURR Toggle'],
			]),
		},
		{
			id: 'channels',
			name: 'Channels',
			definitions: [
				simple(
					'channel_step',
					actions('channel', [
						['ch_up', 'CH Up'],
						['ch_down', 'CH Down'],
						['cc_tog', 'CC Toggle'],
					]),
				),
				{ ...channels('channel_analog', 135), name: 'Analog channels' },
				{ ...channels('channel_digital', 200), name: 'Digital channels' },
			],
		},
		{ id: 'av_mode', name: 'AV Mode', definitions: forChoices('av_mode', AV_MODES) },
		{ id: 'view_mode', name: 'View Mode', definitions: forChoices('view_mode', VIEW_MODES) },
		{ id: 'sleep', name: 'Sleep Timer', definitions: forChoices('sleep', SLEEP_TIMES, 'Sleep ') },
	]
	return { structure, presets }
}
