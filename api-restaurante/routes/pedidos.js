const express = require("express");
const router = express.Router();

const Pedido = require("../models/Pedido");
const mysql = require("../config/mysql").db;

// Estadisticas
router.get("/estadisticas", async (req, res) => {
  try {
    // Total de pedidos y ganancia
    const resumenGeneral = await Pedido.aggregate([
      {
        $group: {
          _id: null,
          total_pedidos: { $sum: 1 },
          ingresos_totales: { $sum: "$precio_total" },
        },
      },
    ]);

    // Cantidad de pedidos de cada estado
    const pedidosPorEstado = await Pedido.aggregate([
      {
        $group: {
          _id: "$estado",
          cantidad: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // 5 productos más vendidos
    const topProductos = await Pedido.aggregate([
      { $unwind: "$productos" },
      {
        $group: {
          _id: "$productos.nombre",
          unidades_vendidas: { $sum: "$productos.cantidad" },
          total_recaudado: {
            $sum: { $multiply: ["$productos.precio", "$productos.cantidad"] },
          },
        },
      },
      { $sort: { unidades_vendidas: -1 } },
      { $limit: 5 },
    ]);

    res.json({
      resumen: resumenGeneral[0] || { total_pedidos: 0, ingresos_totales: 0 },
      por_estado: pedidosPorEstado,
      top_productos: topProductos,
    });
  } catch (error) {
    console.error("Error al calcular estadísticas:", error.message);
    res.status(500).json({ error: "Error al generar las estadísticas" });
  }
});

// Crear un pedido
router.post("/", async (req, res) => {
  try {
    const itemsCliente = req.body.productos;

    // Validamos que cliente mande productos en el pedido
    if (!Array.isArray(itemsCliente) || itemsCliente.length === 0) {
      return res
        .status(400)
        .json({ error: "El pedido debe incluir al menos un producto" });
    }

    // Obtenemos los id de los productos
    const ids = itemsCliente.map((item) => item.producto_id);

    // Consulta sql usando los id
    const [productosMySQL] = await mysql.query(
      "SELECT id, nombre, precio FROM productos WHERE id IN (?)",
      [ids],
    );

    // Lista con precios y total
    let precioTotalCalculado = 0;
    const productosPedidos = [];

    for (const item of itemsCliente) {
      const productoDB = productosMySQL.find((p) => p.id == item.producto_id);

      if (!productoDB) {
        return res.status(404).json({
          error: `El producto con ID ${item.producto_id} no existe`,
        });
      }

      const cantidad = Number(item.cantidad) || 1;
      const precioReal = Number(productoDB.precio);

      precioTotalCalculado += precioReal * cantidad;

      productosPedidos.push({
        producto_id: productoDB.id.toString(),
        nombre: productoDB.nombre,
        precio: precioReal,
        cantidad: cantidad,
      });
    }

    // Guardamos en MongoDB
    const nuevoPedido = new Pedido({
      numero_pedido: Date.now().toString(),
      fecha_creacion: new Date(),
      estado: 0,
      precio_total: Number(precioTotalCalculado.toFixed(2)),
      productos: productosPedidos,
    });

    const pedidoGuardado = await nuevoPedido.save();

    res.status(201).json({
      mensaje: "Pedido creado y verificado correctamente",
      data: pedidoGuardado,
    });
  } catch (error) {
    console.error("Error al crear pedido:", error.message);
    res.status(400).json({ error: error.message });
  }
});

// Ver TODOS los pedidos con filtrado por estado
router.get("/", async (req, res) => {
  try {
    // Creamos un objeto filtro vacío;
    const filtro = {};

    if (req.query.estado !== undefined) {
      // pasamos de String a Number
      const estadoNumero = Number(req.query.estado);

      if (estadoNumero < 0 || estadoNumero > 3) {
        return res.status(400).json({
          error: "El parámetro estado debe ser 0, 1, 2 o 3",
        });
      }

      filtro.estado = estadoNumero;
    }

    // Si filtro es {}, trae todos. Si es { estado: x }, trae solo los pedidos con el estado x.
    // se ordenan de los mas antiguos a los más recientes.
    const pedidos = await Pedido.find(filtro).sort({ fecha_creacion: -1 });
    res.json(pedidos);
  } catch (error) {
    console.error("Error al obtener pedidos:", error.message);
    res
      .status(500)
      .json({ error: "Error al consultar los pedidos en MongoDB" });
  }
});

// Cambiar estado de pedido
router.patch("/:id/estado", async (req, res) => {
  try {
    // Sacamos el id por parámetro de la url
    const id = req.params.id;
    // Sacamos el estado del body de la petición (JSON)
    const nuevoEstado = req.body.estado;
    if (nuevoEstado < 0 || nuevoEstado > 3) {
      return res.status(400).json({
        error: "Estado incorrecto, debe ser un numero de 0 a 3",
      });
    }
    // Buscamos pedido con id y actualizamos
    //{new: true} devuelve el estado luego de actualizar (por defecto devolvería antes de actualizar)
    const pedidoActualizado = await Pedido.findByIdAndUpdate(
      id,
      { estado: nuevoEstado },
      { new: true },
    );
    if (!pedidoActualizado) {
      res.status(400).json({ error: "No se encontró pedido" });
    } else {
      res.json({
        mensaje: "Estado actualizado",
        data: pedidoActualizado,
      });
    }
  } catch (error) {
    console.error("Error en actualizar pedido", error.message);
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;
