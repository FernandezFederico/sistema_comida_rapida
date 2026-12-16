const mongoose = require("mongoose");

// Esquema de cada línea de producto dentro del pedido
const lineaProductoSchema = new mongoose.Schema(
  {
    producto_id: { type: String, required: true },
    nombre: { type: String, required: true },
    precio: { type: Number, required: true },
    cantidad: { type: Number, required: true, min: 1 },
  },
  { _id: false },
);

// Esquema de valoración con puntos y comentarios
const valoracionSchema = new mongoose.Schema(
  {
    puntuacion: { type: Number, min: 1, max: 5, default: null },
    comentario: { type: String, default: "" },
    fecha_valoracion: { type: Date, default: null },
  },
  { _id: false },
);

// Esquema de un pedido
const pedidoSchema = new mongoose.Schema({
  numero_pedido: { type: String, required: true, unique: true },
  // 0 = Recibido / Cocina ; 1 = Preparación ; 2 = Listo ; 3 = Entregado
  estado: { type: Number, enum: [0, 1, 2, 3], required: true, default: 0 },
  historial_estados: {
    type: [{ estado: Number, fecha: Date }],
    _id: false,
    validate: [
      (validar) => validar.length >= 1,
      "Debe tener al menos un estado",
    ],
  },
  metodo_pago: {
    type: String,
    enum: ["efectivo", "tarjeta", "qr"],
    required: true,
    default: "qr",
  },
  precio_total: { type: Number, required: true },
  tiempo_estimado_min: { type: Number, required: true, default: 10 },
  fecha_creacion: { type: Date, required: true, default: Date.now },
  fecha_entrega: { type: Date, default: null },
  productos: {
    type: [lineaProductoSchema],
    required: true,
    validate: [
      (validar) => validar.length > 0,
      "El pedido debe tener al menos un producto",
    ],
  },
  valoracion: {
    type: valoracionSchema,
    default: null,
  },
});

// Creamos el modelo Pedido
const Pedido = mongoose.model("Pedido", pedidoSchema);
module.exports = Pedido;
