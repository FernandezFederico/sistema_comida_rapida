// Importamos Mongoose, permite trabajar con MongoDB
const mongoose = require("mongoose");

// Función para conexión hacia el puerto 57017
async function connectMongo() {
  try {
    // Leemos la URL desde .env
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Conectado a MongoDB correctamente!");
  } catch (error) {
    console.error("Error el la conexión a MongoDB:", error.message);
  }
}

// Exportamos la conexión
module.exports = connectMongo;
