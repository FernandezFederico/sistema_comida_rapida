const mongoose = require("mongoose");

// Esquema de cada línea de producto dentro del pedido
const lineaProductoSchema = new mongoose.Schema({
  producto_id: { type: String, required: true },
  nombre: { type: String, required: true },
  precio: { type: Number, required: true },
  cantidad: { type: Number, required: true }
}, { _id: false });

// Esquema de un pedido
const pedidoSchema = new mongoose.Schema({
  numero_pedido: { type: String, required: true, unique: true },
  fecha_creacion: { type: Date, required: true, default: Date.now },
  // 0 = Recibido / Cocina ; 1 = Preparación ; 2 = Listo ; 3 = Entregado
  estado: { type: Number, required: true, default: 0 },
  precio_total: { type: Number, required: true },
  productos: {
    type: [lineaProductoSchema],
    required: true,
    validate: [validar => validar.length > 0, 'El pedido debe tener al menos un producto']
  }
});

// Creamos el modelo Pedido
const Pedido = mongoose.model('Pedido', pedidoSchema);

// ¡Importante! module.exports (no model.exports)
module.exports = Pedido;