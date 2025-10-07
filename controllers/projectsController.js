// controllers/projectsController.js
import pool from '../config/db.js';

export async function listProjects(req, res) {
  try {
    const result = await pool.query('SELECT * FROM proyectos ORDER BY id_proyecto DESC');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error del servidor' });
  }
}

export async function createProject(req, res) {
  try {
    const { nombre, descripcion, estado, fecha_inicio, fecha_fin } = req.body;
    const result = await pool.query(
      `INSERT INTO proyectos (nombre, descripcion, estado, fecha_inicio, fecha_fin)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [nombre, descripcion || '', estado || 'inicio', fecha_inicio || null, fecha_fin || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error del servidor' });
  }
}

export async function updateProject(req, res) {
  try {
    const { id } = req.params;
    const { nombre, descripcion, estado, fecha_inicio, fecha_fin } = req.body;
    const result = await pool.query(
      `UPDATE proyectos
       SET nombre=$1, descripcion=$2, estado=$3, fecha_inicio=$4, fecha_fin=$5
       WHERE id_proyecto=$6 RETURNING *`,
      [nombre, descripcion, estado, fecha_inicio, fecha_fin, id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error del servidor' });
  }
}

export async function deleteProject(req, res) {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM proyectos WHERE id_proyecto=$1', [id]);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error del servidor' });
  }
}
