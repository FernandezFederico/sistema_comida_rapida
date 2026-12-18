# Sistema de Gestión para Cadena de Comida Rápida

Proyecto integrador de DAM (2026-27): sistema completo para la gestión de un negocio de comida rápida, con aplicación de escritorio (Java), aplicación móvil (Android) y backend (Node.js) comunicados en tiempo real.

## Estructura

```
sistema-comida-rapida/
├── api-restaurante/   # Backend Node.js (Express + Socket.IO)
│   ├── config/        # Conexiones MySQL y MongoDB
│   ├── models/        # Modelos Mongoose
│   └── routes/        # Endpoints REST
├── app-escritorio/    # Aplicación de escritorio Java (futuro)
├── app-android/       # Aplicación móvil Android (futuro)
└── scripts/           # Scripts SQL y de MongoDB
```

## Requisitos

- Node.js 18 o superior
- MySQL (catálogo de productos)
- MongoDB (pedidos y operaciones)

## Cómo levantar la API

```bash
cd api-restaurante
# crear un archivo .env con estos valores (no se sube a git):
#   PORT=6080
#   DB_HOST=...   DB_PORT=3306   BD_USER=...   DB_PASSWORD=...   DB_NAME=...
#   MONGO_URI=mongodb://host:27017/base
npm install
npm run dev             # o: npm start
```

El servidor queda en `http://localhost:6080`.

## Endpoints principales

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/categorias` | Lista de categorías (MySQL) |
| GET | `/api/productos` | Lista de productos (MySQL) |
| GET | `/api/pedidos` | Pedidos, filtrables por `?estado=` |
| POST | `/api/pedidos` | Crear un pedido |
| PATCH | `/api/pedidos/:id/estado` | Cambiar estado de un pedido |
| GET | `/api/pedidos/estadisticas` | Agregaciones de MongoDB |
