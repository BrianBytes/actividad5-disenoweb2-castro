

ACTIVIDAD 5 – INTEGRACIÓN DE INTELIGENCIA ARTIFICIAL LOCAL CON OLLAMA

1. Descripción del proyecto

El proyecto consiste en la integración de un modelo de inteligencia artificial local mediante Ollama en el proyecto base Lumina, una aplicación web de chat desarrollada con Vue 3 y JavaScript.

El objetivo principal es utilizar un modelo de lenguaje ejecutado localmente, permitiendo que el usuario pueda mantener conversaciones con una inteligencia artificial sin depender de servicios externos en la nube.

El proyecto conserva las funcionalidades originales de Lumina, como el historial de conversaciones, la creación de nuevos chats, la selección de modelos, la generación de respuestas y la visualización de mensajes.

Adicionalmente, se realizaron configuraciones para ejecutar el proyecto desde una máquina Linux, acceder desde Windows y preparar una versión compilada mediante Docker y Nginx.

2. Proyecto base elegido

Nombre: Lumina

Tecnologías principales:

Vue 3.

JavaScript.

VUE.

Tailwind CSS.

Node.js.

SQLite mediante sql.js.

Ollama.

Repositorio original:
https://github.com/Vice-108/Lumina.git

El proyecto original se utilizó como base para realizar la integración de Ollama y conservar la estructura y funcionalidades principales de la aplicación.

3. Modelo de inteligencia artificial utilizado

Para la integración se utilizó el modelo:

Nombre: qwen2.5-coder:1.5b

Herramienta: Ollama.

Este modelo permite generar respuestas relacionadas con programación y consultas generales mediante ejecución local.

Descargar el modelo

Primero se debe instalar Ollama. Posteriormente, abrir una terminal y ejecutar:

ollama pull qwen2.5-coder:1.5b

Para comprobar los modelos instalados:

ollama list

Para ejecutar el modelo:

ollama run qwen2.5-coder:1.5b

4. Integración de Ollama en Lumina

La integración se realizó utilizando el SDK de Ollama para JavaScript desde el frontend.

La conexión permite consultar los modelos disponibles y enviar mensajes al modelo seleccionado para obtener respuestas.

Configuración de Ollama

Ollama utiliza por defecto el puerto 11434.

En este proyecto se configuró para escuchar únicamente en la dirección IP de la máquina Linux:

172.25.4.217:11434

Esta configuración evita que Ollama escuche en todas las interfaces de red.

Las variables de entorno utilizadas en el frontend son:

VITE_API_URL=http://172.25.4.217:8000
VITE_OLLAMA_HOST=http://172.25.4.217:11434

La dirección IP debe adaptarse a la máquina donde se ejecute el proyecto.

También se configuró el origen permitido para el navegador mediante OLLAMA_ORIGINS, necesario para permitir la comunicación entre Lumina y Ollama.

Comunicación con Ollama

El frontend utiliza el SDK ollama/browser para comunicarse directamente con el servidor local de Ollama.

La integración permite:

Consultar los modelos instalados.

Seleccionar el modelo que utilizará el chat.

Enviar mensajes al modelo seleccionado.

Recibir respuestas mediante generación en streaming.

Detener la generación de respuestas.

Mostrar el contenido generado en la conversación.

Componentes relacionados con la integración

Se trabajó sobre los componentes existentes de Lumina, principalmente:

ModelSelector.vue: selección de modelos disponibles.

ChatInput.vue: ingreso y envío de mensajes.

ChatRoom.vue: visualización de la conversación y controles de generación.

ChatStore.js: administración del estado de las conversaciones y mensajes.

Estados manejados

Durante la integración se conservaron y utilizaron los estados necesarios para controlar el funcionamiento del chat:

Modelo seleccionado.

Mensajes de la conversación.

Estado de generación de respuestas.

Recepción progresiva de contenido mediante streaming.

Detención de la generación.

Estado de conexión y disponibilidad de modelos.

Historial de conversaciones.

5. Backend y almacenamiento de información

Lumina utiliza un backend desarrollado con Node.js y Express.

Su función principal es administrar las conversaciones y los mensajes almacenados en una base de datos SQLite mediante la biblioteca sql.js.

Archivos principales

backend/
├── server.js
├── db.js
├── package.json
├── package-lock.json
└── chat.db

server.js: contiene las rutas de la API para crear, consultar, renombrar y eliminar conversaciones, además de guardar y recuperar mensajes.

db.js: administra la conexión con SQLite, la creación de tablas y el almacenamiento de información.

chat.db: archivo donde se conserva el historial de conversaciones.

El backend utiliza el puerto 8000.

6. Modificaciones visuales

Se realizaron ajustes en la interfaz para facilitar el uso del chatbot y mantener una presentación coherente con el diseño original de Lumina.

Entre las modificaciones y revisiones realizadas se encuentran:

Traducción de los textos de la interfaz al español.

Traducción de botones, títulos, mensajes y notificaciones.

Adaptación de los textos del selector de modelos.

Traducción de los diálogos de confirmación y eliminación.

Ajustes de los textos de entrada y envío de mensajes.

Revisión de los controles para detener y regenerar respuestas.

Conservación de los estilos y estructura visual originales.

Los cambios se realizaron procurando mantener las funcionalidades originales del proyecto.

7. Instrucciones de instalación y ejecución

Para ejecutar correctamente Lumina se deben iniciar tres servicios: Ollama, el backend y el frontend.

7.1. Requisitos previos

Linux o un sistema compatible.

Node.js y npm.

Ollama instalado.

Modelo qwen2.5-coder:1.5b descargado.

Dependencias del frontend y backend instaladas.

7.2. Instalar las dependencias del frontend

Ingresar a la carpeta del proyecto original:

cd vue-p0/Lumina

Instalar las dependencias:

npm install

7.3. Instalar las dependencias del backend

Ingresar a la carpeta backend:

cd backend

Instalar las dependencias:

npm install

7.4. Configurar las variables de entorno

En la raíz del frontend crear un archivo .env:

VITE_API_URL=http://172.25.4.217:8000
VITE_OLLAMA_HOST=http://172.25.4.217:11434

La IP debe coincidir con la dirección de la máquina Linux donde se ejecutan los servicios.

7.5. Iniciar Ollama

Comprobar que Ollama esté instalado:

ollama --version

Comprobar los modelos disponibles:

ollama list

Si el modelo todavía no está instalado:

ollama pull qwen2.5-coder:1.5b

Iniciar Ollama:

ollama serve

Si Ollama ya está funcionando como servicio de Linux mediante systemd, no es necesario ejecutar nuevamente ollama serve.

7.6. Iniciar el backend

Abrir una segunda terminal:

cd vue-p0/Lumina/backend

Ejecutar:

node server.js

El backend estará disponible en:

http://localhost:8000

Para comprobar su funcionamiento:

http://localhost:8000/health

La respuesta esperada es un estado ok.

7.7. Iniciar el frontend

Abrir una tercera terminal:

cd vue-p0/Lumina

Ejecutar:

npm run dev -- --host 0.0.0.0

El frontend estará disponible en:

http://localhost:5173

Si se accede desde otra computadora de la red, utilizar la IP de Linux:

http://172.25.4.217:5173

Una vez iniciados los tres servicios, se puede utilizar Lumina y enviar mensajes al modelo de inteligencia artificial.

8. Compilación del proyecto

Para generar la versión de producción del frontend, ingresar a la carpeta original de Lumina:

cd vue-p0/Lumina

Ejecutar:

npm run build

Vite generará una carpeta llamada dist, que contiene los archivos HTML, JavaScript y CSS optimizados.

Estos archivos se copiaron a la carpeta web, conservando la siguiente estructura:

web/
├── index.html
└── assets/
    ├── archivos JavaScript
    └── archivos CSS

Esta carpeta representa la versión compilada que será publicada mediante Nginx.

9. Ejecución mediante Docker Compose

También se preparó una configuración para ejecutar la versión compilada utilizando Docker.

La estructura de despliegue es:

proyectos/
├── compose.yml
├── web/
│   ├── index.html
│   └── assets/
└── vue-p0/
    └── Lumina/
        └── backend/
            ├── Dockerfile
            ├── server.js
            ├── db.js
            ├── package.json
            └── chat.db

El archivo compose.yml administra dos servicios:

Nginx: publica el frontend compilado mediante el puerto 8080.

Backend: ejecuta Node.js y Express mediante un contenedor Docker.

Ollama continúa ejecutándose directamente en Linux y mantiene su puerto 11434.

Iniciar los servicios

Desde la carpeta donde se encuentra compose.yml ejecutar:

docker compose up -d --build

Comprobar los contenedores:

docker compose ps

Acceder desde Windows:

http://172.25.4.217:8080

Otros comandos útiles

Apagar los contenedores:

docker compose down

Reiniciar los servicios:

docker compose restart

Consultar los registros del backend:

docker compose logs -f backend

Consultar los registros de Nginx:

docker compose logs -f nginx

Importante: para ejecutar la versión compilada, Ollama debe permitir el origen del navegador utilizado. En este caso:

http://172.25.4.217:8080

Además, las variables VITE_API_URL y VITE_OLLAMA_HOST deben estar configuradas antes de generar la compilación.

10. Dificultades encontradas y soluciones

Durante el desarrollo se presentaron diferentes dificultades técnicas:

1. Conexión entre Windows y Ollama en Linux

Inicialmente, Ollama escuchaba únicamente en 127.0.0.1, lo que impedía que Windows pudiera consultar los modelos instalados en Linux.

Solución: se configuró OLLAMA_HOST para escuchar específicamente en la IP 172.25.4.217:11434, evitando utilizar 0.0.0.0.

2. Restricción de acceso mediante CORS

Al acceder desde el navegador de Windows, la comunicación con Ollama podía ser rechazada por el origen utilizado.

Solución: se configuró OLLAMA_ORIGINS con la dirección correspondiente al frontend.

3. Configuración de las direcciones del frontend

El proyecto inicialmente utilizaba localhost, que desde Windows apuntaba a la propia computadora y no a la máquina Linux.

Solución: se configuraron las variables de entorno para utilizar la IP de Linux.

4. Conflicto con el puerto 8080

Al iniciar Docker se presentó un error porque el puerto 8080 ya estaba siendo utilizado por otro proceso.

Solución: se identificó el proceso que ocupaba el puerto y se liberó antes de iniciar Nginx.

5. Separación del frontend y backend

La versión compilada del frontend no incluía el servidor Node.js, por lo que era necesario iniciar ambos servicios de forma independiente.

Solución: se preparó una configuración con Docker Compose para administrar Nginx y Node.js mediante contenedores.

