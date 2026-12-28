// Se cargan las variables definidas en .env
require("dotenv").config();

// Importamos librerías y archivos
const express = require("express");
const cors = require("cors");

// Importamos configuración de las bases de datos
const mysqlConfig = require("./config/mysql");
const conectMongo = require("./config/mongo");

// Importamos las rutas
const categoriasRoutes = require("./routes/categorias");
const productosRoutes = require("./routes/productos");
const pedidosRoutes = require("./routes/pedidos");

// Iniciamos la app Express y librerías
const app = express();
const path = require("path");
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

//RUTAS
// ruta test
app.get("/", (req, res) => {
  res.json({
    estado: "ok",
    mensaje: "Servidor Express levantado",
    puerto: process.env.PORT || 6080,
  });
});

// Asignamos las rutas
// (Ej:api/categorias le asignamos la ruta / de categoriasRoutes)
app.use("/api/categorias", categoriasRoutes);
app.use("/api/productos", productosRoutes);
app.use("/api/pedidos", pedidosRoutes);

// Lee puerto desde .env, si no existe usa 6080
const PORT = process.env.PORT || 6080;

//Función que arranca el servidor
async function iniciarServidor() {
  await mysqlConfig.testMysqlConnection();
  await conectMongo();

  // 0.0.0.0 permite conexión local como externa
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Servidor escuchando en http://localhost:${PORT}`);
  });
}

// Arranca servidor
iniciarServidor();
