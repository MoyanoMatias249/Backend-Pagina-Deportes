// controllers/authController.js
import pool from '../config/db.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

const SALT_ROUNDS = Number(process.env.BCRYPT_SALT_ROUNDS || 10);

export const register = async (req, res) => {
  const client = await pool.connect();
  try {
    const { nombre, correo, contraseña, rol } = req.body;

    const hashed = await bcrypt.hash(contraseña, 10);

    await client.query('BEGIN');

    // 1. Crear usuario
    const userRes = await client.query(
      `INSERT INTO usuarios (nombre, correo, contraseña, id_rol)
       VALUES ($1, $2, $3, (SELECT id_rol FROM roles WHERE nombre = $4))
       RETURNING id_usuario`,
      [nombre, correo, hashed, rol]
    );

    const id_usuario = userRes.rows[0].id_usuario;

    // 2. Si es Cliente o Empleado, crear en tabla correspondiente
    if (rol === 'Cliente') {
      await client.query(
        `INSERT INTO clientes (id_usuario, direccion, telefono)
         VALUES ($1, '', '')`,
        [id_usuario]
      );
    } else if (rol === 'Empleado') {
      await client.query(
        `INSERT INTO empleados (id_usuario, puesto, salario)
         VALUES ($1, '', 0)`,
        [id_usuario]
      );
    }

    await client.query('COMMIT');

    res.status(201).json({ message: 'Usuario registrado correctamente' });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ error: 'Error al registrar el usuario' });
  } finally {
    client.release();
  }
};

export async function login(req, res) {
  try {
    const { email, password } = req.body;
    const result = await pool.query('SELECT * FROM usuarios WHERE email = $1', [email]);
    const user = result.rows[0];
    if (!user) return res.status(400).json({ error: 'Credenciales inválidas' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ error: 'Credenciales inválidas' });

    const rolRes = await pool.query('SELECT nombre FROM roles WHERE id_rol = $1', [user.id_rol]);
    const rolNombre = rolRes.rows[0] ? rolRes.rows[0].nombre : null;

    const token = jwt.sign(
      { id_usuario: user.id_usuario, rol: rolNombre },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    res.json({
      token,
      user: {
        id_usuario: user.id_usuario,
        nombre: user.nombre,
        apellido: user.apellido,
        email: user.email,
        rol: rolNombre
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error del servidor' });
  }
}
