// controllers/productsController.js
import pool from '../config/db.js';

export async function listProducts(req, res) {
  try {
    const result = await pool.query('SELECT * FROM productos ORDER BY id_producto');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error del servidor' });
  }
}

export async function getProduct(req, res) {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM productos WHERE id_producto = $1', [id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Producto no encontrado' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error del servidor' });
  }
}

export async function createProduct(req, res) {
  try {
    const { nombre, descripcion, precio, categoria, stock } = req.body;
    const result = await pool.query(
      `INSERT INTO productos (nombre, descripcion, precio, categoria, stock)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [nombre, descripcion || '', precio, categoria || null, stock || 0]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error del servidor' });
  }
}

export async function updateProduct(req, res) {
  try {
    const { id } = req.params;
    const { nombre, descripcion, precio, categoria, stock } = req.body;
    const result = await pool.query(
      `UPDATE productos
       SET nombre=$1, descripcion=$2, precio=$3, categoria=$4, stock=$5
       WHERE id_producto=$6 RETURNING *`,
      [nombre, descripcion, precio, categoria, stock, id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Producto no encontrado' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error del servidor' });
  }
}

export async function deleteProduct(req, res) {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM productos WHERE id_producto = $1', [id]);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error del servidor' });
  }
}
