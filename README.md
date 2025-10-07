# Backend Tienda de Deportes

## Requisitos
- Node.js   recomendado
- PostgreSQL (o Supabase) con las tablas creadas (ver SQL)
- Archivo .env con credenciales

## Instalación
1. Clonar repo
2. Copiar .env.example -> .env y completar variables
3. npm install
4. npm run dev

## Endpoints principales
- POST /api/auth/register
- POST /api/auth/login
- GET /api/products
- POST /api/products (Admin)
- POST /api/sales (Empleado/Admin)
- GET /api/inventory/movements

(Ver archivos en /routes para la lista completa)

## Notas
- El login devuelve JWT. En cada petición protegida añadir header:
  Authorization: Bearer <token>
- Las consultas a la DB son con parámetros para evitar inyección SQL.
