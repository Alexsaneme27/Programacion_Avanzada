const http = require('node:http');
const mysql = require('mysql2/promise');
const { readFile } = require('node:fs/promises');
const path = require('node:path');

const port = process.env.PORT ?? 3000;
const pages = new Map([
  ['/', 'index.html'],
  ['/documentacion', 'documentacion.html'],
]);

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  allowPublicKeyRetrieval: process.env.DB_HOST === '127.0.0.1',
});

const server = http.createServer(async (request, response) => {
  const pathname = request.url.split('?')[0];
  
  if (request.method === 'GET' && pathname === '/reparaciones') {
  try {
    const [filas] = await pool.query('SELECT * FROM reparaciones');

    response.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
    });
    response.end(JSON.stringify(filas));
  } catch (error) {
    console.error(error);
    response.writeHead(500, {
      'Content-Type': 'text/plain; charset=utf-8',
    });
    response.end('Error al consultar las reparaciones');
  }

  return;
}

  const page = pages.get(pathname);

  if (!page) {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Página no encontrada');
    return;
  }

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' });
    response.end();
    return;
  }

  try {
    const html = await readFile(path.join(__dirname, 'public', page));
    response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    response.end(html);
  } catch (error) {
    console.error(error);
    response.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Error al cargar la página');
  }
});

server.listen(port, '127.0.0.1', () => {
  console.log(`Taller de bicicletas en http://127.0.0.1:${server.address().port}`);
});
