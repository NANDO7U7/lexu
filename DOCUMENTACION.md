# 📚 Documentación del Proyecto: LUXE E-Commerce

Bienvenido a la documentación oficial del proyecto **LUXE E-Commerce**, una plataforma de comercio electrónico de alta gama para electrodomésticos de lujo. Este documento detalla la arquitectura, el sistema de diseño, la estructura de la base de datos, el flujo de datos y las guías de desarrollo de la aplicación.

---

## 🛠️ Arquitectura y Stack Tecnológico

El proyecto está diseñado bajo una arquitectura web moderna, priorizando el rendimiento, la interactividad en tiempo real y una estética premium refinada.

*   **Frontend**: [Next.js](https://nextjs.org/) (versión 16) con **App Router** para un renderizado híbrido eficiente (componentes de servidor y de cliente).
*   **Base de datos y Backend**: [Supabase](https://supabase.com/) (PostgreSQL) para almacenamiento relacional, autenticación y notificaciones en tiempo real (Websockets/Postgres Changes).
*   **Manejo de Estados**: React Context API (`AuthContext`, `CartContext`, `NotificationContext`).
*   **Diseño y Estilos**: **Vanilla CSS** estructurado en un sistema de variables globales (`globals.css`) basado en los principios de diseño *Modern Minimalism Premium*.
*   **Servicio de Correo**: Integración híbrida con **Nodemailer** para envíos SMTP reales o simulados en desarrollo.

---

## 🎨 Sistema de Diseño: Modern Minimalism Premium

La interfaz visual se basa en variables CSS definidas en [globals.css](file:///c:/Users/Acer/OneDrive%20-%20Universidad%20Gerardo%20Barrios/Escritorio/Negocios/luxe-commerce/src/app/globals.css), estructurada de la siguiente manera:

### 1. Paleta de Colores
*   **Primary Container (`#131b2e`)**: Color azul oscuro sofisticado que sirve de fondo para secciones principales y el Hero.
*   **Secondary Container (`#fd761a`) / Secondary (`#9d4300`)**: Acentos naranja premium para llamadas a la acción (CTAs) y estados destacados.
*   **Tertiary Container (`#002113`) / Tertiary (`#009668`)**: Acentos verdes para estados de éxito, disponibilidad positiva y confirmaciones.
*   **Surface (`#f8f9ff`)**: Fondo general limpio y frío que realza los productos.

### 2. Tipografía y Fuentes
*   **Inter**: Fuente principal del proyecto que aporta legibilidad y un toque tecnológico.
*   **Material Symbols Outlined**: Para iconografía uniforme y estilizada.

### 3. Animaciones y Efectos
*   Efectos de transición suaves (`cubic-bezier(0.4, 0, 0.2, 1)`) en botones y tarjetas.
*   Clases utilitarias de animación (`.fade-in`, `.slide-up`, `.scale-in`) para la entrada fluida de contenidos.

---

## 📁 Estructura del Directorio `src`

La estructura lógica de la aplicación se divide de la siguiente manera:

```bash
src/
├── app/                  # Rutas principales y APIs (Next.js App Router)
│   ├── admin/            # Panel de control protegido para administradores
│   ├── api/              # Rutas de API del servidor (ej. send-email)
│   ├── auth/             # Vistas de inicio de sesión y registro
│   ├── carrito/          # Página del carrito de compras
│   ├── checkout/         # Flujo de pago y facturación
│   ├── cuenta/           # Perfil de usuario y órdenes
│   ├── envio/            # Página informativa de envíos y tarifas
│   ├── sostenibilidad/   # Sección del compromiso ecológico de LUXE
│   ├── tienda/           # Catálogo con filtros de productos
│   ├── globals.css       # Configuración global del Design System
│   ├── layout.js         # Contenedor raíz con proveedores globales
│   └── page.js           # Página de inicio (Landing Page)
├── components/           # Componentes modulares y reutilizables
│   └── layout/           # Componentes estructurales (Header, Footer)
├── context/              # Contextos globales de la aplicación
│   ├── AuthContext.js    # Manejo de sesión de usuario y perfil de Supabase
│   ├── CartContext.js    # Lógica del carrito de compras y persistencia local
│   └── NotificationContext.js # Lógica de notificaciones y toasts en tiempo real
└── lib/                  # Clientes de servicios y funciones utilitarias
    ├── supabase.js       # Inicialización del cliente Supabase
    └── utils.js          # Funciones de ayuda (formato de precio, slugs, etc.)
```

---

## 🗄️ Modelo de Base de Datos (Supabase)

La base de datos se aloja en Supabase (PostgreSQL) y consta de las siguientes tablas principales:

### 1. Tabla `profiles`
Almacena la información de los usuarios registrados. Está enlazada directamente con `auth.users` mediante triggers en Supabase.
*   `id` (UUID, PK): Identificador único ligado a la autenticación de Supabase.
*   `full_name` (Text): Nombre completo del usuario.
*   `email` (Text): Correo electrónico.
*   `role` (Text): Rol del usuario (`customer` o `admin`).
*   `created_at` (Timestamp): Fecha de registro.

### 2. Tabla `products`
Almacena el catálogo de productos disponibles.
*   `id` (UUID, PK): Identificador del producto.
*   `name` (Text): Nombre comercial.
*   `slug` (Text): URL amigable autogenerada.
*   `description` (Text): Detalles técnicos y descripción.
*   `price` (Numeric): Precio en USD.
*   `category_id` (UUID, FK a `categories`): Categoría asignada.
*   `images` (Text[]): Array de URLs de imágenes del producto.
*   `badge` (Text): Etiqueta visual (ej. *Nuevo*, *Destacado*, *Agotado*).
*   `stock` (Integer): Cantidad disponible en inventario.
*   `active` (Boolean): Indica si se muestra públicamente en la tienda.
*   `created_at` (Timestamp): Fecha de creación.

### 3. Tabla `categories`
Organiza los productos en colecciones lógicas.
*   `id` (UUID, PK): Identificador de la categoría.
*   `name` (Text): Nombre (ej. *Refrigeración*, *Cocción*).
*   `slug` (Text): URL amigable.
*   `image_url` (Text): Imagen de portada de la categoría.

### 4. Tabla `notifications`
Almacena el historial de avisos de cada usuario.
*   `id` (BigInt, PK): Identificador de la notificación.
*   `user_id` (UUID, FK a `profiles`): Usuario destinatario.
*   `title` (Text): Asunto corto (soporta emojis).
*   `message` (Text): Mensaje descriptivo.
*   `type` (Text): Tipo de aviso (`success`, `info`, `warning`).
*   `read` (Boolean): Estado de lectura (por defecto `false`).
*   `created_at` (Timestamp).

---

## ⚙️ Reglas de Negocio Clave

### 1. Tarifas de Envío de Lujo (`calculateShipping`)
Las tarifas de envío de LUXE en El Salvador se calculan dinámicamente según el subtotal de la compra para incentivar cestas de mayor volumen:
*   **Subtotal >= $500.00**: Envío premium totalmente gratis (`$0.00`).
*   **Subtotal entre $300.00 y $499.99**: Tarifa intermedia de `$15.00`.
*   **Subtotal < $300.00**: Tarifa base de envío de `$25.00`.

### 2. Notificaciones Híbridas
Al registrarse o completar una orden, el sistema ejecuta dos acciones automatizadas controladas por `NotificationContext.js`:
1.  **Notificación Interna**: Se guarda en la tabla `notifications` de Supabase, lo cual activa un canal WebSocket en tiempo real en la aplicación del cliente mostrando un elegante Toast flotante.
2.  **Correo Electrónico**: Se realiza una llamada HTTP `POST` a `/api/send-email` enviando un correo con diseño HTML premium mediante Nodemailer. Si no hay credenciales SMTP configuradas en `.env.local`, el sistema simula el envío y escribe el HTML en los logs del servidor para facilitar el desarrollo.

### 3. Reglas de Stock
*   Si el inventario de un producto (`stock`) es igual a `0`, se renderiza automáticamente una insignia de **Agotado**.
*   Los administradores pueden modificar el stock o desactivar el producto del catálogo de inmediato desde el panel administrativo.

---

## 👮 Panel de Administración Protegido (`/admin`)

Ubicado en `src/app/admin/page.js`, este panel está protegido por la sesión y rol de usuario del `AuthContext`. Si el usuario activo no es administrador, se le redirige automáticamente a la página principal.

### Secciones del Panel:
1.  **Enviar Promociones**: Permite redactar campañas de mercadeo y enviarlas simultáneamente a las bandejas de entrada de todos los usuarios registrados (vía Nodemailer) y a sus notificaciones dentro de la app (vía Supabase).
2.  **Directorio de Usuarios**: Muestra una tabla detallada con todos los perfiles registrados en la plataforma.
3.  **Gestionar Productos**: Formulario completo (CRUD) para añadir nuevos artículos o editar los existentes, permitiendo alternar la disponibilidad en inventario con un solo clic.

---

## 🚀 Guía de Desarrollo Local

### Variables de Entorno Obligatorias (`.env.local`)
Debes crear un archivo `.env.local` en la raíz del proyecto con la siguiente configuración:

```env
# Configuración del Cliente Supabase
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-clave-anonima-aqui

# URL Base del Sitio
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Configuración SMTP para Correos (Opcional en desarrollo)
SMTP_USER=tu-correo@gmail.com
SMTP_PASS=tu-contraseña-de-aplicacion
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
```

### Comandos Útiles

*   **Instalar dependencias**: `npm install`
*   **Iniciar en desarrollo**: `npm run dev`
*   **Compilar para producción**: `npm run build`
*   **Iniciar compilación de producción**: `npm start`
