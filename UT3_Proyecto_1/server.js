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

  if (request.method === 'POST' && pathname === '/reparaciones') {
    try {
      const chunks = [];
      let bytes = 0;
      for await (const chunk of request.iterator({ destroyOnReturn: false })) {
        bytes += chunk.length;
        if (bytes > 64 * 1024) {
          request.resume();
          response.writeHead(413, { 'Content-Type': 'text/plain; charset=utf-8' });
          response.end('El formulario es demasiado grande');
          return;
        }
        chunks.push(chunk);
      }

      const datos = new URLSearchParams(Buffer.concat(chunks).toString('utf8'));
      const cliente = datos.get('cliente')?.trim();
      const bicicleta = datos.get('bicicleta')?.trim();
      const averia = datos.get('averia')?.trim();

      if (!cliente || !bicicleta || !averia || cliente.length > 100 || bicicleta.length > 100) {
        response.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
        response.end('Completa los tres campos. El cliente y la bicicleta admiten hasta 100 caracteres.');
        return;
      }

      await pool.execute(
        'INSERT INTO reparaciones (cliente, bicicleta, averia) VALUES (?, ?, ?)',
        [cliente, bicicleta, averia],
      );
      response.writeHead(303, { Location: '/reparaciones' });
      response.end();
    } catch (error) {
      console.error(error);
      response.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      response.end('Error al registrar la reparación');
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
