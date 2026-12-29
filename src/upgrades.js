import { DEFAULT_PORT } from './config.js'

const DROPDOWNS = ['input', 'av_mode', 'view_mode', 'sleep']

// Companion counts how many of these have run, so only ever append to this list
export const UpgradeScripts = [
	// 2.0.0: the port was text, the password moved to the secrets store, and choices were padded with spaces
	(_context, { config, secrets, actions }) => {
		const result = { updatedConfig: null, updatedSecrets: null, updatedActions: [], updatedFeedbacks: [] }
		if (typeof config?.port === 'string') {
			config.port = Number(config.port) || DEFAULT_PORT
			result.updatedConfig = config
		}
		if (config?.pass !== undefined) {
			result.updatedSecrets = { ...secrets, pass: secrets?.pass || config.pass }
			delete config.pass
			result.updatedConfig = config
		}
		for (const action of actions) {
			const option = action.options.action
			if (typeof option?.value !== 'string' || option.isExpression || !DROPDOWNS.includes(action.actionId)) continue
			option.value = option.value.trim()
			result.updatedActions.push(action)
		}
		return result
	},
]
