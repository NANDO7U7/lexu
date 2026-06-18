# 🛍️ luxe_commerce

Un e-commerce premium de electrodomésticos de lujo diseñado con un enfoque minimalista moderno (**Modern Minimalism Premium**). Construido utilizando **Next.js** en su arquitectura de App Router, **Vanilla CSS** para un diseño responsivo y optimizado, y **Supabase** como backend en tiempo real para bases de datos, autenticación y notificaciones.

---

## ✨ Características Principales

*   **Catálogo Exclusivo**: Filtrado dinámico e inteligente por categorías, rangos de precio interactivos y selección de marcas.
*   **Detalle de Productos**: Ficha técnica completa, selección de cantidades y verificación en tiempo real del stock.
*   **Gestión de Stock**: Indicadores interactivos de "Disponible" y "Agotado" para mejorar la experiencia de compra del cliente.
*   **Panel de Administración Protegido**:
    *   **Envío de Promociones**: Campañas de correo electrónico masivo combinadas con notificaciones en tiempo real integradas en la plataforma.
    *   **Directorio de Usuarios**: Vista consolidada de perfiles de usuario registrados (clientes y administradores).
    *   **Gestión de Inventario (CRUD)**: Creación, lectura, edición y eliminación de productos en el catálogo directo con autogeneración de slugs y carga de imágenes.
*   **Flujo de Compra**: Carrito persistente, cálculo automático de envíos de lujo (con cobro adicional de $25 para compras menores de $300 o gratis a partir de $500) y proceso de checkout fluido.

---

## 🛠️ Tecnologías y Arquitectura

*   **Framework**: Next.js (App Router, componentes de cliente y servidor).
*   **Estilos**: Vanilla CSS con variables personalizadas (`globals.css`) basadas en una paleta cromática sofisticada (Navy, Orange y Green).
*   **Base de Datos y Auth**: Supabase (PostgreSQL, políticas RLS para seguridad de administrador y autenticación con contraseña).
*   **Notificaciones por Correo**: API de envío integrada mediante Nodemailer.

---

## 🚀 Instalación y Desarrollo

### Prerrequisitos

Tener instalado Node.js (v18 o superior) y npm.

### Clonar y Configurar

1.  Asegura las variables de entorno en un archivo `.env.local` en la raíz del proyecto:
    ```env
    NEXT_PUBLIC_SUPABASE_URL=https://hgrjrdyjimqdbjxkpagj.supabase.co
    NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_anon_key
    ```

2.  Instala las dependencias:
    ```bash
    npm install
    ```

3.  Inicia el servidor de desarrollo:
    ```bash
    npm run dev
    ```

### Compilar para Producción

Para compilar y verificar el estado óptimo de la aplicación:
```bash
npm run build
npm start
```
