// controllers/inventoryController.js
import pool from '../config/db.js';

export async function listMovements(req, res) {
  try {
    const result = await pool.query(`SELECT i.*, p.nombre as producto
      FROM inventario i
      LEFT JOIN productos p ON i.id_producto = p.id_producto
      ORDER BY i.fecha DESC`);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error del servidor' });
  }
}

export async function getStock(req, res) {
  try {
    const { id } = req.params;
    const result = await pool.query(
      'SELECT id_producto, nombre, stock FROM productos WHERE id_producto = $1',
      [id]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'Producto no encontrado' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error del servidor' });
  }
}
