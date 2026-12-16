https://github.com/Vice-108/Lumina.git
# Lumina — Chatbot local con Ollama

Lumina es un chatbot de inteligencia artificial que funciona localmente mediante Ollama. Permite conversar con modelos instalados en el equipo, guardar conversaciones y consultar el historial sin depender de servicios en la nube.

## Tecnologías utilizadas

- **Frontend:** Vue 3, Vite, Tailwind CSS, Pinia y shadcn-vue.
- **Backend:** Node.js y Express.
- **Base de datos:** SQLite mediante sql.js.
- **Inteligencia artificial:** Ollama.
- **Servicios adicionales:** Axios, Markdown-it y Shiki.

## Modificaciones realizadas

Se realizó la traducción al español de los principales elementos visibles del proyecto, manteniendo su funcionamiento original.

Entre los cambios realizados se encuentran:

- Traducción de los textos de la interfaz, botones, títulos, mensajes y notificaciones.
- Traducción de los comentarios dentro del código para facilitar su comprensión.
- Adaptación de los mensajes de error y confirmación del backend.
- Traducción de los botones para copiar fragmentos de código.
- Adaptación de los textos utilizados para generar títulos de conversaciones.
- Conservación de las funciones, variables, rutas API, tablas y estructuras necesarias para el funcionamiento del proyecto.

También se mantuvieron las funcionalidades originales, como el historial de conversaciones, la selección de modelos, la generación de respuestas en tiempo real, el modo oscuro y claro, y el almacenamiento local.

## Instalación y ejecución

El proyecto está dividido en dos partes: frontend y backend. Cada una tiene sus propias dependencias y necesita instalarse por separado.

### 1. Instalación del frontend

Desde la carpeta principal del proyecto, ejecutar:

```bash
npm install
```

**¿Para qué sirve npm install?**

Este comando instala todas las dependencias necesarias que están declaradas en el archivo `package.json`, como Vue, Vite, Pinia y las demás bibliotecas utilizadas por la aplicación.

Al ejecutarlo se crea la carpeta `node_modules`, donde se almacenan los paquetes necesarios para que el proyecto funcione.

Para iniciar el frontend:

```bash
npm run dev
```

Vite inicia el servidor de desarrollo y permite acceder a la aplicación desde:

http://localhost:5173

### 2. Instalación del backend

Ingresar a la carpeta del backend:

```bash
cd backend
```

Instalar sus dependencias:

```bash
npm install
```

**¿Para qué sirve npm install en el backend?**

Instala los paquetes necesarios para ejecutar el servidor, como Express, CORS, sql.js y UUID. Estas dependencias son independientes de las del frontend, por eso se deben instalar nuevamente dentro de la carpeta `backend`.

Para iniciar el backend:

```bash
node server.js
```

El servidor estará disponible en:

http://localhost:8000

### 3. Ollama

Para utilizar Lumina también es necesario tener Ollama instalado y en ejecución, además de contar con al menos un modelo descargado.

Algunos modelos de ejemplo:

```bash
ollama pull llama3.2
```

```bash
ollama pull mistral
```

```bash
ollama pull deepseek-r1
```

Ollama utiliza por defecto la dirección:

http://localhost:11434

## Almacenamiento de conversaciones

Las conversaciones y los mensajes se guardan localmente mediante SQLite.

La base de datos se encuentra en:

`backend/chat.db`

El archivo almacena información como:

- Identificador y título de cada conversación.
- Modelo utilizado.
- Mensajes enviados y respuestas recibidas.
- Fecha de creación y actualización.
- Métricas de generación de respuestas.

## Estructura general

```text
Lumina/
│
├── src/
│   ├── components/
│   ├── composables/
│   ├── service/
│   │   └── api.js
│   ├── stores/
│   │   └── ChatStore.js
│   ├── views/
│   ├── router/
│   ├── App.vue
│   └── main.js
│
├── backend/
│   ├── server.js
│   ├── db.js
│   ├── package.json
│   └── chat.db
│
├── package.json
└── README.md
```

## Consideraciones

Para utilizar Lumina correctamente deben estar en ejecución los tres servicios necesarios:

1. Ollama, para procesar las solicitudes de inteligencia artificial.
2. Backend, para gestionar las conversaciones y almacenarlas.
3. Frontend, para mostrar la interfaz y permitir la interacción con el chatbot.

La instalación de dependencias se realiza una sola vez, salvo que se agreguen o actualicen paquetes. Para trabajar con el proyecto, se deben iniciar los servicios correspondientes en sus respectivas terminales.