# NutriVida — Frontend (React + Vite)

Proyecto de la Clínica Nutricional NutriVida. Entrega EP3 de Desarrollo Full Stack 2.

## Equipo
Matías Lazo Núñez · Esteban Alonso Toloza Araneda · Abraham Becerra Muñoz.

## Tecnologías y funcionamiento
React 19, Vite, Axios, React Router, React Bootstrap y Bootstrap. `src/App.jsx` define rutas públicas y protegidas; `src/context/AuthContext.jsx` gestiona token y usuario en `localStorage` y consulta `/api/v1/auth/perfil` tras recargar. `src/services/api.js` centraliza las peticiones HTTP con Axios, y `src/services/usuarioService.js` junto a `src/components/organisms/GestionUsuarios.jsx` implementan la gestión (CRUD) de usuarios en el panel.

## Backend asociado
**Repositorio público del backend:** https://github.com/abbecerra/NutriVida-Backend  
**Repositorio conjunto de origen:** https://github.com/matias-nu/NutriVida.P2

Swagger del backend, según IP elástica informada por el equipo: http://54.243.53.206:3001/api-docs/

## Instalación local
1. Tener Node.js y npm instalados.
2. Ejecutar `npm ci` en la raíz del proyecto.
3. Tener el backend en ejecución en `127.0.0.1:3001` (o configurar `VITE_API_URL` si corresponde).
4. Ejecutar `npm run dev` y abrir la dirección que indique Vite.

El proxy de `vite.config.js` dirige `/api` hacia `http://127.0.0.1:3001`. En un despliegue público, el proxy debe estar disponible o configurarse un servidor equivalente.

## Scripts
- `npm run dev`: servidor Vite.
- `npm run build`: compilar (`dist/`).
- `npm test`: tests de componentes.
- `npm run test:coverage`: cobertura.

## Pantallas y permisos
Públicas: inicio, servicios, detalle, agenda, contacto y login. Sesión iniciada: `/panel` (incluye gestión de usuarios mediante `GestionUsuarios.jsx`).

## Evidencia y seguridad
Base tomada desde `NutriVida.P2`, integrada con Axios y CRUD de usuarios, con compilación verificada mediante `npm run build`. No incluir credenciales ni tokens en GitHub.
