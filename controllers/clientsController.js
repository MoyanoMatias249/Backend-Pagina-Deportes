// controllers/clientsController.js
import pool from '../config/db.js';

export async function listClients(req, res) {
  try {
    const result = await pool.query(`SELECT c.*, u.email, u.nombre, u.apellido
      FROM clientes c
      LEFT JOIN usuarios u ON c.id_usuario = u.id_usuario
      ORDER BY c.id_cliente`);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error del servidor' });
  }
}

export async function createClient(req, res) {
  try {
    const { id_usuario, direccion, telefono } = req.body;
    const result = await pool.query(
      `INSERT INTO clientes (id_usuario, direccion, telefono)
       VALUES ($1,$2,$3) RETURNING *`,
      [id_usuario, direccion || '', telefono || '']
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error del servidor' });
  }
}

export async function getClient(req, res) {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM clientes WHERE id_cliente = $1', [id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Cliente no encontrado' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error del servidor' });
  }
}

export async function updateClient(req, res) {
  try {
    const { id } = req.params;
    const { direccion, telefono } = req.body;
    const result = await pool.query(
      `UPDATE clientes SET direccion=$1, telefono=$2 WHERE id_cliente=$3 RETURNING *`,
      [direccion, telefono, id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error del servidor' });
  }
}

export async function deleteClient(req, res) {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM clientes WHERE id_cliente=$1', [id]);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error del servidor' });
  }
}
