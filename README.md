# NutriVida — Frontend

Examen Final Transversal (EFT)
Desarrollo Full Stack II — DSY1104
Duoc UC — Sección 003D
Forma D: Clínica Nutricional NutriVida

## Integrantes

- Matías Lazo Núñez
- Esteban Alonso Toloza Araneda
- Abraham Becerra Muñoz

## Descripción

NutriVida es una aplicación web para la gestión
de una clínica nutricional, que permite administrar
servicios, reservar citas y realizar seguimiento
nutricional de los pacientes.

## Tecnologías

- React 19 y Vite.
- JavaScript, HTML y CSS.
- Bootstrap y React Bootstrap.
- React Router.
- Axios.
- Vitest y Testing Library.
- Git y GitHub.

## Arquitectura

El frontend utiliza componentes reutilizables
organizados mediante Atomic Design.

- src/components: componentes de interfaz.
- src/pages: páginas de la aplicación.
- src/context: gestión del estado compartido.
- src/services: comunicación con la API REST.
- src/utils: funciones auxiliares y validaciones.
- src/App.jsx: navegación y rutas.

Axios centraliza las solicitudes HTTP y la
incorporación del token de autenticación.

## Funcionalidades públicas

- Inicio y presentación de la clínica.
- Catálogo de servicios y planes nutricionales.
- Búsqueda y filtros.
- Blog.
- Contacto y mapa interactivo.
- Inicio de sesión.
- Diseño responsivo.

## Roles y funcionalidades

### Administrador

- Gestión de usuarios y roles.
- Gestión de servicios, planes y categorías.
- Reportes administrativos.

### Nutricionista

- Consulta de agenda.
- Confirmación y gestión de citas.
- Registro de fichas clínicas.
- Mediciones antropométricas.
- Creación de planes alimentarios.

### Paciente

- Gestión del perfil.
- Reserva y consulta de citas.
- Cancelación y reprogramación.
- Comprobantes y recordatorios.
- Consulta de mediciones y evolución nutricional.
- Consulta de planes alimentarios.

## Instalación

Clonar el repositorio:

    git clone https://github.com/abbecerra/NutriVida-Frontend.git
    cd NutriVida-Frontend
    npm ci

Iniciar previamente el backend en el puerto 3001.

Ejecutar:

    npm run dev

Abrir la dirección indicada por Vite.

El proxy de Vite dirige las solicitudes /api
hacia http://127.0.0.1:3001.

## Scripts

- npm run dev: servidor de desarrollo.
- npm run build: compilación de producción.
- npm run preview: vista previa de la compilación.
- npm test: ejecución de pruebas unitarias.
- npm run test:watch: pruebas en modo observación.
- npm run test:coverage: informe de cobertura.

## Pruebas

Se utiliza Vitest para ejecutar pruebas unitarias
de validaciones y lógica del frontend.

La cobertura puede consultarse mediante:

    npm run test:coverage

## Seguridad

La aplicación utiliza JWT, persistencia de sesión,
rutas protegidas y autorización por roles.
Las solicitudes se validan también en el backend.

## Enlaces

Repositorio frontend:
https://github.com/abbecerra/NutriVida-Frontend

Repositorio backend:
https://github.com/abbecerra/NutriVida-Backend

Repositorio de origen:
https://github.com/matias-nu/NutriVida.P2

Swagger:
http://54.243.53.206:3001/api-docs/
