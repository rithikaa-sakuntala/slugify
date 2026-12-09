import {test} from 'node:test';
import {createSlugifyServer} from './server.js';

test('HTTP service endpoints', async t => {
	const server = createSlugifyServer();
	await new Promise(resolve => {
		server.listen(0, '127.0.0.1', resolve);
	});
	t.after(() => new Promise(resolve => {
		server.close(resolve);
	}));

	const {port} = server.address();
	const baseUrl = `http://127.0.0.1:${port}`;

	const root = await fetch(`${baseUrl}/`);
	t.assert.strictEqual(root.status, 200);
	t.assert.deepStrictEqual(await root.json(), {endpoints: ['GET /health', 'GET /slugify?text=...&separator=-']});

	const health = await fetch(`${baseUrl}/health`);
	t.assert.strictEqual(health.status, 200);
	t.assert.deepStrictEqual(await health.json(), {status: 'ok'});

	const slugified = await fetch(`${baseUrl}/slugify?text=${encodeURIComponent('Déjà Vu!')}&separator=_`);
	t.assert.strictEqual(slugified.status, 200);
	t.assert.deepStrictEqual(await slugified.json(), {input: 'Déjà Vu!', slug: 'deja_vu'});

	const missingText = await fetch(`${baseUrl}/slugify`);
	t.assert.strictEqual(missingText.status, 400);
	t.assert.deepStrictEqual(await missingText.json(), {error: 'The text query parameter is required.'});

	const tooLong = await fetch(`${baseUrl}/slugify?text=${'a'.repeat(501)}`);
	t.assert.strictEqual(tooLong.status, 400);

	const notFound = await fetch(`${baseUrl}/unknown`);
	t.assert.strictEqual(notFound.status, 404);
	t.assert.deepStrictEqual(await notFound.json(), {error: 'Not found.'});
});
