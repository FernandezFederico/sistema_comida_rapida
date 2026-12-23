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
    // array con producto_id, cantidad de c/productos
    const itemsCliente = req.body.productos;
    //console.log("Pedido envaido", req.body);

    // Validamos que cliente mande productos en el pedido
    if (!Array.isArray(itemsCliente) || itemsCliente.length === 0) {
      return res
        .status(400)
        .json({ error: "El pedido debe incluir al menos un producto" });
    }

    // Obtenemos los id de los productos
    const ids = itemsCliente.map((item) => item.producto_id);

    // Consulta sql usando los id devuelve array de productos desde la db
    const [productosMySQL] = await mysql.query(
      "SELECT id, nombre, precio, tiempo_estimado_min FROM productos WHERE id IN (?)",
      [ids],
    );

    // Precios total del pedido
    let precioTotalCalculado = 0;
    // Tiempo estimado desde sql
    let tiempoEstimadoMin = 0;
    // Metodo de pago
    const metodoPago = req.body.metodo_pago;
    //console.log("Metod de pago: ", metodoPago);

    // Array de productos pedidos (con id, nombre precio y cantidad)
    const productosPedidos = [];

    for (const item of itemsCliente) {
      const productoDB = productosMySQL.find(
        (producto) => producto.id == item.producto_id,
      );

      if (!productoDB) {
        return res.status(404).json({
          error: `El producto con ID ${item.producto_id} no existe`,
        });
      }

      // cantidad desde item
      const cantidad = Number(item.cantidad);
      if (!Number.isInteger(cantidad) || cantidad < 1) {
        return res
          .status(400)
          .json({ error: "cantidad inválida, debe ser un entero >= 1" });
      }

      // tiempo estimado total
      if (tiempoEstimadoMin < productoDB.tiempo_estimado_min) {
        tiempoEstimadoMin = productoDB.tiempo_estimado_min;
      }

      // precio desde bd sql
      const precio = Number(productoDB.precio);
      // precio de total del pedido
      precioTotalCalculado += precio * cantidad;

      // representa array de lineaProductoSchema
      productosPedidos.push({
        producto_id: productoDB.id.toString(),
        nombre: productoDB.nombre,
        precio: precio,
        cantidad: cantidad,
      });
    }

    if (
      metodoPago != "efectivo" &&
      metodoPago != "tarjeta" &&
      metodoPago != "qr"
    ) {
      return res
        .status(400)
        .json({ error: "método de pago inválido: use efectivo, tarjeta o qr" });
    }

    // representa un pedidoScrema
    const nuevoPedido = new Pedido({
      numero_pedido: Date.now().toString(),
      estado: 0,
      historial_estados: [
        {
          estado: 0,
          fecha: Date.now(),
        },
      ],
      metodo_pago: metodoPago,
      precio_total: Number(precioTotalCalculado.toFixed(2)),
      tiempo_estimado_min: tiempoEstimadoMin,
      productos: productosPedidos,
    });

    //console.log("PEDIDO A DB: ",nuevoPedido)

    // Guardar pedido en mongoDB
    const pedidoGuardado = await nuevoPedido.save();

    res.status(201).json({
      mensaje: "Pedido creado y verificado correctamente",
      data: pedidoGuardado,
    });
  } catch (error) {
    console.error("Error al crear pedido:", error.message);
    if (error.name === "ValidationError") {
      return res.status(400).json({ error: error.message });
    }
    res.status(500).json({ error: "Error interno al crear el pedido" });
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

    // Verificamos que sea un entero entre 0 y 3 (undefined y strings no pasan)
    if (!Number.isInteger(nuevoEstado) || nuevoEstado < 0 || nuevoEstado > 3) {
      return res.status(400).json({
        error: "Estado incorrecto, debe ser un numero de 0 a 3",
      });
    }

    // Preparamos la actualización: siempre estado + fecha_actualizacion + historial
    const cambio = {
      $set: { estado: nuevoEstado, fecha_actualizacion: new Date() },
      $push: {
        historial_estados: {
          estado: nuevoEstado,
          fecha: new Date(),
        },
      },
    };

    // La fecha de entrega solo se pone (y nunca se borra) al pasar a estado 3
    if (nuevoEstado === 3) {
      cambio.$set.fecha_entrega = new Date();
    }

    // Buscamos pedido con id y actualizamos
    //{new: true} devuelve el estado luego de actualizar (por defecto devolvería antes de actualizar)
    const pedidoActualizado = await Pedido.findByIdAndUpdate(id, cambio, {
      new: true,
    });

    if (!pedidoActualizado) {
      res.status(404).json({ error: "No se encontró pedido" });
    } else {
      res.json({
        mensaje: "Estado actualizado",
        data: pedidoActualizado,
      });
    }
  } catch (error) {
    console.error("Error en actualizar pedido", error.message);
    res.status(500).json({ error: error.message });
  }
});

// Agregar valoración al pedido
router.patch("/:id/valoracion", async (req, res) => {
  try {
    // Sacamos el id por parámetro de la url
    const id = req.params.id;
    // Sacamos el estado desde el body de la petición enviada desde cliente
    const valoracion = req.body.valoracion;
    const comentario = req.body.comentario || "";

    // Traemos el pedido desde base de datos
    const pedido = await Pedido.findById(id, "estado");

    // Primero comprobamos que existe (si no, no tocamos pedido.estado)
    if (!pedido) {
      return res.status(404).json({ error: "No existe pedido" });
    }

    console.log("ID: ", id);
    console.log("Estado: ", pedido.estado);
    console.log("valoracion: ", valoracion);
    console.log("comentario: ", comentario);

    if (!Number.isInteger(valoracion) || valoracion < 1 || valoracion > 5) {
      return res
        .status(400)
        .json({ error: "Debe ser un número entero entre 1 y 5!!!" });
    }

    if (pedido.estado !== 3) {
      return res.status(409).json({
        error: "El pedido aun no ha sido entregado. Aguarde para calificar",
      });
    }

    pedido.valoracion = {
      puntuacion: valoracion,
      comentario: comentario,
      fecha_valoracion: new Date(),
    };

    const pedidoGuardado = await pedido.save();

    res.json({ mensaje: "Valoración registrada", data: pedidoGuardado });

  } catch (error) {
    //console.log("Error en la valoración del pedido", error.message);
    res.status(500).json({ error: "Error interno al valorar el pedido" });
  }
});

module.exports = router;
