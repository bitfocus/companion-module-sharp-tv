import { InstanceStatus, TCPHelper } from '@companion-module/base'

// Displays without a login never ask for one, so no answer for this long counts as logged in
const LOGIN_TIMEOUT = 1000
const ANSWER_TIMEOUT = 2000
const WAIT_TIMEOUT = 10_000
const PAUSE = 100
// Displays close idle connections, so a command can arrive just before the connection is back
const MAX_WAIT = 5000

export class Display {
	#tcp
	#events
	#user
	#password
	#tail = ''
	#ready = false
	#userSent = false
	#passwordSent = false
	#queue = []
	#current
	#timer

	/**
	 * @param {{ host: string, port: number, user?: string, password?: string }} options
	 * @param {{ onStatus: Function, onLog: Function }} events
	 */
	constructor({ host, port, user = '', password = '' }, events) {
		this.#events = events
		this.#user = user
		this.#password = password
		if (!host) {
			events.onStatus(InstanceStatus.BadConfig, 'Enter the address of the display')
			return
		}
		events.onStatus(InstanceStatus.Connecting)
		this.#tcp = new TCPHelper(host, port)
		this.#tcp.on('status_change', (status, message) => {
			// The display may still ask for a password after connecting
			if (status !== InstanceStatus.Ok) events.onStatus(status, message)
		})
		this.#tcp.on('error', (err) => {
			this.#reset()
			events.onStatus(InstanceStatus.ConnectionFailure, err.message)
		})
		this.#tcp.on('end', () => this.#reset())
		this.#tcp.on('connect', () => {
			this.#reset()
			events.onStatus(InstanceStatus.Connecting, 'Logging in')
			this.#timer = setTimeout(() => this.#loggedIn(), LOGIN_TIMEOUT)
		})
		this.#tcp.on('data', (data) => this.#receive(data.toString()))
	}

	destroy() {
		this.#reset()
		this.#tcp?.destroy()
	}

	/** Commands are four letters, and a value that is padded to four characters */
	send(command, value) {
		if (!this.#tcp) return
		this.#dropOldCommands()
		this.#queue.push({ text: command + String(value).padEnd(4), time: Date.now() })
		this.#sendNext()
	}

	#dropOldCommands() {
		// Commands that wait for an answer to an earlier one are never too old
		if (this.#ready) return
		this.#queue = this.#queue.filter(({ text, time }) => {
			if (Date.now() - time <= MAX_WAIT) return true
			this.#events.onLog('warn', `Not connected in time, so this was not sent: ${text}`)
			return false
		})
	}

	#sendNext() {
		if (!this.#ready || this.#current || !this.#queue.length) return
		this.#current = this.#queue.shift().text
		this.#write(this.#current)
		this.#waitForAnswer(ANSWER_TIMEOUT)
	}

	#waitForAnswer(time) {
		clearTimeout(this.#timer)
		this.#timer = setTimeout(() => {
			this.#events.onLog('debug', `No answer to ${this.#current}`)
			this.#current = undefined
			this.#sendNext()
		}, time)
	}

	#receive(text) {
		const lines = (this.#tail + text).split(/[\r\n]+/)
		this.#tail = lines.pop()
		for (const line of lines) this.#handleLine(line.trim())
		// Some displays don't end the login prompts with a new line
		if (/(login|password):\s*$/i.test(this.#tail)) {
			const prompt = this.#tail.trim()
			this.#tail = ''
			this.#handleLine(prompt)
		}
	}

	#handleLine(line) {
		if (!line) return
		this.#events.onLog('debug', `Received: ${line}`)
		if (/login:$/i.test(line)) {
			this.#ready = false
			if (this.#userSent) return this.#refused()
			this.#userSent = true
			clearTimeout(this.#timer)
			this.#write(this.#user)
		} else if (/password:$/i.test(line)) {
			if (this.#passwordSent) return this.#refused()
			this.#passwordSent = true
			this.#write(this.#password)
			this.#timer = setTimeout(() => this.#loggedIn(), LOGIN_TIMEOUT)
		} else if (!this.#ready) {
			if (/^OK\b/.test(line)) this.#loggedIn()
			else if (/^ERR\b/.test(line)) this.#refused()
		} else if (/^WAIT\b/.test(line)) {
			if (this.#current) this.#waitForAnswer(WAIT_TIMEOUT)
		} else {
			if (/^ERR\b/.test(line)) this.#events.onLog('warn', `The display refused ${this.#current ?? 'a command'}`)
			if (/^UNSELECTED\b/.test(line)) this.#events.onLog('warn', 'RS-232C/LAN SELECT on the display must be set to LAN')
			if (this.#current) this.#answered()
		}
	}

	#answered() {
		clearTimeout(this.#timer)
		this.#timer = setTimeout(() => {
			this.#current = undefined
			this.#sendNext()
		}, PAUSE)
	}

	#loggedIn() {
		clearTimeout(this.#timer)
		this.#dropOldCommands()
		this.#ready = true
		this.#events.onStatus(InstanceStatus.Ok)
		this.#sendNext()
	}

	#refused() {
		clearTimeout(this.#timer)
		this.#events.onStatus(InstanceStatus.AuthenticationFailure, 'The display did not accept the ID or password')
	}

	#write(text) {
		if (!this.#tcp.isConnected) return
		this.#tcp.sendAsync(`${text}\r`).catch((err) => this.#events.onLog('warn', `Command failed: ${err.message}`))
	}

	#reset() {
		clearTimeout(this.#timer)
		this.#tail = ''
		this.#ready = false
		this.#userSent = false
		this.#passwordSent = false
		this.#current = undefined
	}
}
