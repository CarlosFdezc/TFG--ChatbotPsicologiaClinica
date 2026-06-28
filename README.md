# Simulación Clínica de Pacientes Virtuales - TFG Chatbot Psicología Clínica

Este proyecto es una plataforma web desarrollada en Next.js (App Router) diseñada para el entrenamiento de estudiantes de psicología. Permite simular entrevistas clínicas con pacientes virtuales y realizar una posterior evaluación diagnóstica.

## 🚀 Características
* **Autenticación y Registro**: Gestionados mediante Supabase Auth con control de accesos por middleware.
* **Integración con Flowise Cloud**: Simulación conversacional en tiempo real con memoria persistente (`sessionId`).
* **Dos Modos de Simulación**:
  * **Modo Guiado**: El alumno selecciona el trastorno del paciente.
  * **Modo Ciego**: El trastorno se asigna aleatoriamente (`depression`, `anxiety`, o `tlp`) para evaluar la capacidad de diagnóstico.
* **Evaluación y Feedback**: Los alumnos registran su diagnóstico y justificación, comprobando si han acertado con feedback instantáneo.
* **Historial de Sesiones**: Acceso al historial completo de entrevistas y diagnósticos realizados.

---

## 💻 Desarrollo Local

### 1. Configuración de Variables de Entorno
Crea un archivo `.env.local` (o `.env`) en la raíz del proyecto y añade las variables que encontrarás en el archivo [.env.example](.env.example):
```bash
NEXT_PUBLIC_SUPABASE_URL=tu-url-de-supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-clave-publica-anon-key
DATABASE_URL="tu-connection-string-de-prisma-con-pgbouncer"
DIRECT_URL="tu-connection-string-de-prisma-directa"
```

> [!NOTE]
> **Compatibilidad con IPv6 en Supabase (DIRECT_URL):**
> Supabase utiliza IPv6 por defecto para las conexiones directas a la base de datos (puerto 5432). Si tu red local no soporta IPv6 o utilizas VPNs que interfieran con la resolución (como Hamachi), la migración de Prisma fallará con el error `Can't reach database server`.
> Para solucionarlo, cambia la URL de `DIRECT_URL` para que apunte al pooler de Supabase en **modo sesión (puerto 5432)**, el cual cuenta con direccionamiento IPv4 compatible:
> `DIRECT_URL="postgresql://postgres.[PROYECTO_REF]:[PASSWORD]@aws-1-eu-north-1.pooler.supabase.com:5432/postgres"`

### 2. Instalación y Ejecución
1. Instala las dependencias:
   ```bash
   npm install
   ```
2. Genera el cliente de Prisma:
   ```bash
   npx prisma generate
   ```
3. Ejecuta el servidor de desarrollo:
   ```bash
   npm run dev
   ```
4. Abre [http://localhost:3000](http://localhost:3000) en tu navegador. El proyecto está configurado para redirigir directamente a la pantalla de `/login`.

---

## ☁️ Despliegue en Vercel

Sigue estos sencillos pasos para desplegar tu aplicación en producción:

### Paso 1: Crear el Proyecto en Vercel
1. Ve a tu panel de [Vercel](https://vercel.com/) y haz clic en **Add New** > **Project**.
2. Conecta tu cuenta de GitHub e importa el repositorio de este proyecto: `TFG--ChatbotPsicologiaClinica`.

### Paso 2: Configurar las Variables de Entorno en Vercel
En la sección **Environment Variables** del proceso de creación del proyecto en Vercel, debes introducir exactamente las siguientes variables (puedes copiarlas y pegarlas directamente):

| Nombre de la Variable | Tipo | Descripción |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | **Pública** | URL de tu API de Supabase (`https://xxx.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | **Pública** | Clave pública anónima de tu proyecto de Supabase |
| `DATABASE_URL` | **Privada** | URL de conexión PostgreSQL a la base de datos (con transacciones/pooler de Supabase en puerto 6543) |
| `DIRECT_URL` | **Privada** | URL de conexión directa a la base de datos PostgreSQL (puerto 5432) |
| `FLOWISE_API_HOST` | **Privada** | Host de Flowise (Opcional, por defecto: `https://cloud.flowiseai.com`) |
| `FLOWISE_API_KEY` | **Privada** | Clave de API de Flowise Cloud (Opcional, si tu API está protegida) |
| `FLOWISE_FLOW_ID_DEPRESSION`| **Privada** | ID de Flowise para depresión (Opcional, usa el ID preconfigurado) |
| `FLOWISE_FLOW_ID_ANXIETY`   | **Privada** | ID de Flowise para ansiedad (Opcional, usa el ID preconfigurado) |
| `FLOWISE_FLOW_ID_TLP`       | **Privada** | ID de Flowise para TLP (Opcional, usa el ID preconfigurado) |

### Paso 3: Configurar URL de Redirección en Supabase (Muy Importante)
Para que el registro y login mediante enlaces de correo o OAuth funcionen correctamente en el dominio de producción:
1. Ve a tu **Supabase Dashboard** > **Authentication** > **URL Configuration**.
2. En **Site URL**, introduce la URL de producción proporcionada por Vercel (ej. `https://tu-proyecto.vercel.app`).
3. En **Redirect URLs**, añade la ruta de callback: `https://tu-proyecto.vercel.app/api/auth/callback`.

---

## 🔍 Verificación post-despliegue

Una vez que Vercel termine la compilación y el despliegue (la app compilará automáticamente ejecutando `prisma generate` antes del build), comprueba lo siguiente:

1. **Acceso Inicial**: Abre la URL pública de Vercel. Debe redirigirte automáticamente a `/login`.
2. **Registro de Usuario**: Haz clic en "Crear cuenta", rellena los datos y regístrate.
3. **Inicio de Sesión**: Inicia sesión con el usuario creado. Deberías ser redirigido directamente a `/dashboard`.
4. **Prueba de Chat (Flowise Cloud)**:
   * Ve a **Nueva Sesión**, crea una simulación en modo guiado o ciego.
   * Entra al chat, envía un mensaje. La IA debe responder basándose en el trastorno asignado.
   * La sesión mantendrá la memoria de la conversación en cada mensaje gracias a la persistencia del `sessionId`.
5. **Evaluación de Diagnóstico**:
   * Termina la entrevista manualmente.
   * Selecciona el diagnóstico e introduce una justificación.
   * Valida la comprobación para ver la retroalimentación y verificar que se guarda en el historial.
