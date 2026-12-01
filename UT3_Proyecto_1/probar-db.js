const mysql = require('mysql2/promise');

async function probarConexion() {
  const conexion = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    allowPublicKeyRetrieval: true,
  });

  try {
    const [filas] = await conexion.query('SELECT * FROM reparaciones');
    console.log(filas);
  } finally {
    await conexion.end();
  }
}

probarConexion().catch((error) => {
  console.error('Error en la prueba de MySQL:', error.message);
  process.exitCode = 1;
});
probarConexion().catch((error) => {
  console.error('Error en la prueba de MySQL:', error.message);
  process.exitCode = 1;
});