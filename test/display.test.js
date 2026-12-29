import assert from 'node:assert/strict'
import { once } from 'node:events'
import net from 'node:net'
import { test } from 'node:test'
import { Display } from '../src/display.js'
import { UpgradeScripts } from '../src/upgrades.js'

async function connect(t, options) {
	const server = net.createServer().listen(0, '127.0.0.1')
	await once(server, 'listening')
	const statuses = []
	const display = new Display(
		{ host: '127.0.0.1', port: server.address().port, ...options },
		{ onStatus: (status) => statuses.push(status), onLog: () => {} },
	)
	t.after(() => {
		display.destroy()
		server.close()
	})
	const [socket] = await once(server, 'connection')
	return { display, socket, statuses, received: async () => String(await once(socket, 'data')) }
}

for (const lineEnd of ['\r', ''])
	test(`logs in when prompts end with ${JSON.stringify(lineEnd)}, then sends commands one by one`, async (t) => {
		const { display, socket, statuses, received } = await connect(t, { user: 'me', password: 'pw' })
		display.send('VOLM', 5)
		socket.write(`Login:${lineEnd}`)
		assert.equal(await received(), 'me\r')
		socket.write(`\r\nPassword:${lineEnd}`)
		assert.equal(await received(), 'pw\r')
		assert.ok(!statuses.includes('ok'))
		socket.write('\r\nOK\r\n')
		assert.equal(await received(), 'VOLM5   \r')
		assert.equal(statuses.at(-1), 'ok')
		display.send('POWR', 0)
		socket.write('OK\r\n')
		assert.equal(await received(), 'POWR0   \r')
	})

test('works without a login', async (t) => {
	const { display, received } = await connect(t, {})
	display.send('POWR', 1)
	assert.equal(await received(), 'POWR1   \r')
})

test('saved settings and choices are converted', () => {
	const input = { actionId: 'input', options: { action: { isExpression: false, value: '2   ' } } }
	const result = UpgradeScripts[0](
		{ currentConfig: {} },
		{ config: { port: '10008', user: 'me', pass: 'pw' }, secrets: {}, actions: [input], feedbacks: [] },
	)
	assert.deepEqual(result.updatedConfig, { port: 10008, user: 'me' })
	assert.deepEqual(result.updatedSecrets, { pass: 'pw' })
	assert.equal(result.updatedActions[0].options.action.value, '2')
})
