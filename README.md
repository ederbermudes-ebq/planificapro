# PlanificaPro – conexión inicial con IA (Gemini)

Este paquete es un punto de partida técnico. No es una aplicación publicada ni incluye una clave de API.

## Qué contiene
- `worker.js`: backend Cloudflare Worker. Recibe los datos de la planeación y llama a Gemini desde el servidor.
- `wrangler.toml`: configuración inicial para desplegar el Worker.
- `PlanificaPro_IA.html`: interfaz web que envía los datos al backend.
- `INSTRUCCIONES.md`: pasos de configuración.

## Requisitos
1. Una cuenta de Google AI Studio y una clave Gemini API.
2. Una cuenta de Cloudflare para desplegar el backend.
3. Node.js y Wrangler para despliegue desde computador (o usar el editor web de Cloudflare).

## Seguridad
Nunca pegues la clave Gemini dentro del HTML ni la compartas por WhatsApp o en este chat. Se configura como secreto del Worker:
`npx wrangler secret put GEMINI_API_KEY`

Para producción, configura `ALLOWED_ORIGIN` con el dominio exacto donde publiques el frontend. No dejes CORS abierto.

## Modelo y límites
El modelo se configura con `GEMINI_MODEL` en `wrangler.toml`; puede cambiarse si Google modifica la disponibilidad de modelos. El acceso gratuito, los modelos disponibles y los límites dependen del proyecto y pueden cambiar. Revisa AI Studio antes de usarlo con muchos usuarios.

## Estado
Este kit es un esqueleto funcional de integración, pero requiere configurar la clave, desplegar el Worker y alojar el HTML. No incluye cuentas de usuario, base de datos, pagos, control de consumo por docente ni exportación DOCX. Antes de venderlo, añade autenticación, límites por usuario, registro de uso y política de privacidad.
Primera implementación de PlanificaPro.
PlanificaPro: proyecto en construcción.
