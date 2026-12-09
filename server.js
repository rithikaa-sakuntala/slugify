import {createServer} from 'node:http';
import process from 'node:process';
import {pathToFileURL} from 'node:url';
import slugify from './index.js';

const respond = (response, statusCode, body) => {
	response.writeHead(statusCode, {'content-type': 'application/json; charset=utf-8'});
	response.end(JSON.stringify(body));
};

export const createSlugifyServer = () => createServer((request, response) => {
	const url = new URL(request.url, 'http://localhost');

	if (request.method === 'GET' && url.pathname === '/') {
		respond(response, 200, {endpoints: ['GET /health', 'GET /slugify?text=...&separator=-']});
		return;
	}

	if (request.method === 'GET' && url.pathname === '/health') {
		respond(response, 200, {status: 'ok'});
		return;
	}

	if (request.method === 'GET' && url.pathname === '/slugify') {
		const text = url.searchParams.get('text');
		if (text === null) {
			respond(response, 400, {error: 'The text query parameter is required.'});
			return;
		}

		if ([...text].length > 500) {
			respond(response, 400, {error: 'Text must be 500 characters or fewer.'});
			return;
		}

		respond(response, 200, {
			input: text,
			slug: slugify(text, {separator: url.searchParams.get('separator') ?? '-'}),
		});
		return;
	}

	respond(response, 404, {error: 'Not found.'});
});

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
	const server = createSlugifyServer();
	server.listen(Number(process.env.PORT ?? 3000), '0.0.0.0');
	process.once('SIGTERM', () => server.close());
}
