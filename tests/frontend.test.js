const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const app = require('../src/app');

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, () => {
      const { port } = server.address();
      resolve({ server, port });
    });
  });
}

test('serves the landing page and health endpoint', async () => {
  const { server, port } = await startServer();

  try {
    const homeResponse = await fetch(`http://127.0.0.1:${port}/`);
    const homeText = await homeResponse.text();
    assert.equal(homeResponse.status, 200);
    assert.match(homeText, /Campus Connect/i);

    const healthResponse = await fetch(`http://127.0.0.1:${port}/api/health`);
    const healthJson = await healthResponse.json();
    assert.equal(healthResponse.status, 200);
    assert.equal(healthJson.success, true);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
