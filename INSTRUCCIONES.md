# Puesta en marcha

## Paso 1. Crear una clave de Gemini
1. Abre https://aistudio.google.com/apikey
2. Inicia sesión y crea una clave de API.
3. Copia la clave y guárdala en un lugar privado.
4. No la escribas en el archivo HTML ni la envíes a nadie.

Google explica cómo crear la clave en su guía oficial: https://ai.google.dev/gemini-api/docs/get-started

## Paso 2. Preparar Cloudflare
1. Crea una cuenta en https://dash.cloudflare.com/
2. Instala Node.js desde https://nodejs.org/ si vas a desplegar desde tu computador.
3. En una terminal, entra a la carpeta del proyecto.
4. Ejecuta `npm install -g wrangler`
5. Ejecuta `npx wrangler login`

## Paso 3. Guardar la clave como secreto
Desde la carpeta donde está `worker.js`, ejecuta:
`npx wrangler secret put GEMINI_API_KEY`
Pega la clave cuando la terminal la solicite. No aparecerá en el código.

## Paso 4. Publicar el backend
Ejecuta:
`npx wrangler deploy`
Cloudflare mostrará una dirección parecida a `https://planificapro-api.<tu-cuenta>.workers.dev`.
Copia esa dirección.

## Paso 5. Conectar la interfaz
Abre `PlanificaPro_IA.html` con un editor de texto y busca:
`const API_URL = "PEGA_AQUI_LA_URL_DE_TU_WORKER/api/plan";`
Reemplaza el texto entre comillas por la dirección real del Worker seguida de `/api/plan`.

Ejemplo ilustrativo:
`const API_URL = "https://planificapro-api.tucuenta.workers.dev/api/plan";`

Guarda el archivo. Para probarlo, ábrelo desde un servidor web o súbelo a un hosting estático HTTPS. Configura `ALLOWED_ORIGIN` en Cloudflare con el origen exacto del sitio publicado.

## Importante
Si el navegador muestra un error de CORS, revisa `ALLOWED_ORIGIN`. Si la IA responde con error de modelo, comprueba en AI Studio qué modelos están habilitados para tu clave y actualiza `GEMINI_MODEL` en `wrangler.toml`.

No publiques ni vendas el servicio hasta implementar inicio de sesión, límites de consumo, protección contra abuso, privacidad y control de costos.
