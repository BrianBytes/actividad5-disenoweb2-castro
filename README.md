# DOCUMENTACIÓN – ACTIVIDAD 5
## Integración de inteligencia artificial local mediante Ollama en Lumina

### 1. Proyecto base elegido

Para el desarrollo de esta actividad se eligió **Lumina**, un proyecto desarrollado con Vue 3 que permite interactuar con modelos de inteligencia artificial mediante una interfaz de chat.

Se utilizó el repositorio original como base y se realizaron modificaciones para integrar Ollama de manera local, traducir la interfaz al español y adaptar su diseño.

- **Repositorio original:** https://github.com/Vice-108/Lumina
- **Repositorio de la actividad:** https://github.com/BrianBytes/actividad5-disenoweb2-castro

### 2. Modelo de Ollama utilizado

Para la integración se utilizó el modelo **qwen2.5-coder:1.5b**, una versión de 1.5 mil millones de parámetros orientada a tareas de programación y generación de código.

Para descargarlo se ejecutó el siguiente comando:

```bash
ollama pull qwen2.5-coder:1.5b
```

Una vez descargado, se puede comprobar su disponibilidad mediante:

```bash
ollama list
```

### 3. Instrucciones de ejecución

Para ejecutar el proyecto después de descargarlo o descomprimirlo, es necesario instalar nuevamente las dependencias del frontend y del backend, ya que las carpetas `node_modules` no se incluyen en la entrega.

**Paso 1. Iniciar Ollama**

```bash
ollama serve
```

Si Ollama ya está funcionando como servicio del sistema, no es necesario iniciar otra instancia.

**Paso 2. Instalar las dependencias del frontend**

Ingresar a la carpeta principal de Lumina:

```bash
cd Lumina
npm install
```

**Paso 3. Instalar las dependencias del backend**

```bash
cd backend
npm install
```

**Paso 4. Iniciar el backend**

Desde la carpeta `backend` ejecutar:

```bash
node server.js
```

**Paso 5. Iniciar el frontend**

Abrir otra terminal, regresar a la carpeta principal de Lumina y ejecutar:

```bash
cd Lumina
npm run dev -- --host 0.0.0.0
```

Finalmente, acceder a la dirección local que proporciona Vite en la terminal.

### 4. Descripción de la integración con Ollama

La integración se realizó mediante la comunicación directa entre el frontend y la API de Ollama, utilizando la biblioteca `ollama/browser`.

Se modificó la lógica del servicio de comunicación con la inteligencia artificial para permitir seleccionar el modelo instalado y enviar los mensajes del usuario, recibiendo las respuestas de manera progresiva mediante streaming.

También se incorporó el almacenamiento de conversaciones mediante el backend desarrollado con Node.js y Express, utilizando una base de datos SQLite a través de `sql.js`.

Durante el funcionamiento se manejan diferentes estados, entre ellos:

- **Mensajes:** almacena las intervenciones del usuario y las respuestas del modelo.
- **Modelo seleccionado:** identifica el modelo de Ollama que se utilizará.
- **Estado de carga:** indica cuándo se está procesando una solicitud.
- **Streaming:** permite mostrar progresivamente la respuesta generada.
- **Métricas:** registra información como el tiempo de respuesta, cantidad de palabras y velocidad de generación.

### 5. Modificaciones visuales

Se realizaron modificaciones en la interfaz original de Lumina para adaptar el proyecto al idioma español y mejorar la experiencia de uso.

Entre los principales cambios se encuentran:

- Traducción de los textos, botones, mensajes y opciones de la interfaz.
- Ajustes visuales en el área de conversación y presentación de mensajes.
- Adaptación de los elementos del chat para mantener una apariencia uniforme.
- Mejoras en la presentación de las respuestas generadas por Ollama.
- Conservación de la estructura general del proyecto original.

### 6. Dificultades encontradas y soluciones

Durante el desarrollo se presentaron algunas dificultades técnicas que fueron solucionadas mediante ajustes en la configuración del proyecto.

- **Conexión con Ollama:** se configuró la dirección IP y el puerto del servicio para permitir la comunicación entre el frontend y el modelo local.
- **Dependencias del proyecto:** se identificó que frontend y backend tienen archivos `package.json` independientes, por lo que fue necesario ejecutar `npm install` en ambas carpetas.
- **Configuración del backend:** se verificó la conexión con el servicio y el funcionamiento de las rutas utilizadas para almacenar y recuperar conversaciones.
- **Compilación del frontend:** se ejecutó `npm run build` para generar los archivos estáticos que posteriormente se sirven mediante Nginx.
- **Docker Compose:** se configuró el servicio Nginx para facilitar la publicación del frontend mediante el puerto 8080.

## 7. Eje transversal: Tecnologías emergentes y adaptabilidad digital

Esta actividad permitió conocer y aplicar tecnologías emergentes mediante la integración de un modelo de inteligencia artificial local utilizando Ollama en una aplicación desarrollada con Vue. Durante el proceso se fortalecieron habilidades de adaptabilidad digital al trabajar con nuevas herramientas, configurar servicios locales, comprender el funcionamiento de una API y modificar un proyecto existente para incorporar nuevas funcionalidades.

## 8. ODS vinculado: ODS 8 – Trabajo decente y crecimiento económico

La integración de inteligencia artificial local se relaciona con el Objetivo de Desarrollo Sostenible 8, ya que demuestra cómo herramientas como Ollama pueden reducir la dependencia de servicios externos en la nube y facilitar el acceso a tecnologías de IA con menores costos operativos.

Asimismo, el desarrollo de esta actividad permitió adquirir conocimientos prácticos sobre la integración de modelos de lenguaje (LLM) en aplicaciones web, fortaleciendo competencias tecnológicas que pueden contribuir a mejorar las oportunidades de formación y empleabilidad en el sector tecnológico.

### Conclusión

La actividad permitió integrar un modelo de inteligencia artificial local mediante Ollama en el proyecto Lumina, incorporando comunicación con el modelo, generación progresiva de respuestas y almacenamiento de conversaciones. Además, se realizaron modificaciones visuales, traducciones y configuraciones para facilitar su ejecución y despliegue. De esta manera, se obtuvo una aplicación de chat funcional que utiliza inteligencia artificial sin depender de servicios externos de generación de respuestas.
