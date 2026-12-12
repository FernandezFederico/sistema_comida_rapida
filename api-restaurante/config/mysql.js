const mysql = require("mysql2/promise");

// Crea un gestor automático de conexiones reutilizables
const db = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.BD_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

// Función para comprobar al arrancar que la configuración es correcta
async function testMysqlConnection() {
  try {
    // Ejecutamos una consulta mínima ("SELECT 1") para comprobar que MySQL responde
    await db.query("SELECT 1");
    console.log("Conectado a MySQL correctamente!");
  } catch (error) {
    console.error("Error en la conexión a MySQL:", error.message);
  }
}

module.exports = { db: db, testMysqlConnection: testMysqlConnection };
