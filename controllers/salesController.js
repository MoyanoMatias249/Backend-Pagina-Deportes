// controllers/salesController.js
import pool from '../config/db.js';

export async function listSales(req, res) {
  try {
    const result = await pool.query('SELECT * FROM ventas ORDER BY fecha DESC');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error del servidor' });
  }
}

export async function createSale(req, res) {
  const client = await pool.connect();
  try {
    const { rol, id_usuario } = req.user; // del token
    const { items } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'No hay items' });
    }

    let id_cliente = null;
    let id_empleado = null;

    if (rol === 'Cliente') {
      const r = await client.query(
        'SELECT id_cliente FROM clientes WHERE id_usuario = $1',
        [id_usuario]
      );
      id_cliente = r.rows[0]?.id_cliente || null;
    } else if (rol === 'Empleado') {
      const r = await client.query(
        'SELECT id_empleado FROM empleados WHERE id_usuario = $1',
        [id_usuario]
      );
      id_empleado = r.rows[0]?.id_empleado || null;
    }

    await client.query('BEGIN');

    // Calcular total
    let total = 0;
    for (const it of items) {
      total += Number(it.cantidad) * Number(it.precio_unitario);
    }

    // Insertar venta
    const ventaRes = await client.query(
      `INSERT INTO ventas (id_cliente, id_empleado, total)
       VALUES ($1, $2, $3)
       RETURNING id_venta, fecha`,
      [id_cliente, id_empleado, total]
    );
    const id_venta = ventaRes.rows[0].id_venta;

    // Insertar detalles y actualizar stock
    for (const it of items) {
      await client.query(
        `INSERT INTO detalle_ventas (id_venta, id_producto, cantidad, precio_unitario)
         VALUES ($1, $2, $3, $4)`,
        [id_venta, it.id_producto, it.cantidad, it.precio_unitario]
      );

      await client.query(
        `UPDATE productos SET stock = stock - $1 WHERE id_producto = $2`,
        [it.cantidad, it.id_producto]
      );

      await client.query(
        `INSERT INTO inventario (id_producto, movimiento, cantidad, observacion)
         VALUES ($1, 'salida', $2, $3)`,
        [it.id_producto, it.cantidad, `Venta id ${id_venta}`]
      );
    }

    await client.query('COMMIT');
    res.status(201).json({ ok: true, id_venta, total });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ error: 'Error creando la venta' });
  } finally {
    client.release();
  }
}

// controllers/salesController.js
export async function getClientSales(req, res) {
  try {
    const { id_usuario, rol } = req.user;

    if (rol !== "Cliente") {
      return res.status(403).json({ error: "Solo los clientes pueden ver sus compras." });
    }

    // Buscar el id_cliente real a partir del usuario logueado
    const resultCliente = await pool.query(
      "SELECT id_cliente FROM clientes WHERE id_usuario = $1",
      [id_usuario]
    );

    if (resultCliente.rows.length === 0) {
      return res.status(404).json({ error: "Cliente no encontrado." });
    }

    const id_cliente = resultCliente.rows[0].id_cliente;

    const result = await pool.query(
      `SELECT 
          v.id_venta,
          v.fecha,
          v.total,
          p.nombre AS producto,
          dv.cantidad,
          dv.precio_unitario
       FROM ventas v
       JOIN detalle_ventas dv ON v.id_venta = dv.id_venta
       JOIN productos p ON dv.id_producto = p.id_producto
       WHERE v.id_cliente = $1
       ORDER BY v.fecha DESC, v.id_venta DESC`,
      [id_cliente]
    );

    if (result.rows.length === 0) {
      return res.json([]);
    }

    // Agrupar productos por venta
    const ventas = {};
    for (const row of result.rows) {
      if (!ventas[row.id_venta]) {
        ventas[row.id_venta] = {
          id_venta: row.id_venta,
          fecha: row.fecha,
          total: row.total,
          productos: []
        };
      }
      ventas[row.id_venta].productos.push({
        nombre: row.producto,
        cantidad: row.cantidad,
        precio_unitario: row.precio_unitario,
        subtotal: row.cantidad * row.precio_unitario
      });
    }

    res.json(Object.values(ventas));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al obtener las compras del cliente" });
  }
}
