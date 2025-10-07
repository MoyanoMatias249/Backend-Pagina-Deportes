// controllers/usersController.js
import pool from "../config/db.js";
import bcrypt from 'bcrypt';

// Listar usuarios
export const getUsers = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT u.*, r.nombre AS rol
      FROM usuarios u
      LEFT JOIN roles r ON u.id_rol = r.id_rol
      ORDER BY u.id_usuario
    `);
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al obtener usuarios" });
  }
};

// Crear usuario
export const createUser = async (req, res) => {
  try {
    const { nombre, apellido, email, password, id_rol } = req.body;
    const hashed = await bcrypt.hash(password, 10);

    const result = await pool.query(
      `INSERT INTO usuarios (nombre, apellido, email, password, id_rol)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [nombre, apellido, email, hashed, id_rol]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al crear usuario" });
  }
};

// Actualizar solo el rol
export const updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { id_rol } = req.body;

    const result = await pool.query(
      `UPDATE usuarios SET id_rol = $1 WHERE id_usuario = $2 RETURNING *`,
      [id_rol, id]
    );

    if (result.rows.length === 0) return res.status(404).json({ message: "Usuario no encontrado" });

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al actualizar rol" });
  }
};

// Eliminar usuario
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query("DELETE FROM usuarios WHERE id_usuario = $1", [id]);
    res.json({ ok: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al eliminar usuario" });
  }
};
