//Importamos Express y creamos un router
const express = require("express");
const router = express.Router();

// Importamos el pool de MySQL desde config/mysql.js
const mysql = require("../config/mysql");

// Definimos la ruta GET
// Usamos 'async' porque la consulta bd puede demorar
router.get("/", async (req, res) => {
  try {
    // Lanzamos la consulta SQL
    // db.query devuelve un array [filas, metadatos]
    // guardamos el array entero en "respuesta" y nos quedamos con la posición 0 (las filas)
    const respuesta = await mysql.db.query("SELECT * FROM categorias");
    const filas = respuesta[0];

    // Devolvemos filas convertidas a JSON por la puerta 6080 hacia el cliente
    res.json(filas);
  } catch (error) {
    // Capturamos el error
    console.error("Error al obtener categorías:", error.message);
    res
      .status(500)
      .json({ error: "Error interno al consultar las categorías en MySQL" });
  }
});

// Exportamos el router
module.exports = router;
