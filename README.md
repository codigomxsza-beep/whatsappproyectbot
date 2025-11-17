# WhatsApp ChatGPT Bot (ready for Render)

Proyecto mínimo para conectar WhatsApp Cloud API + OpenAI (ChatGPT) y recibir/responder mensajes 24/7.

## Archivos incluidos
- `server.js` - servidor Express que verifica webhook, llama a OpenAI y envía respuestas por WhatsApp Cloud API.
- `package.json` - dependencias y script start.
- `.env.example` - variables de entorno a configurar en Render.
- `README.md` - este archivo.

## Configuración (Render)
1. Crea un repo en GitHub con estos archivos.
2. Conecta el repo en Render y crea un **Web Service**.
   - Start Command: `npm start`
3. En Render -> Environment, agrega las variables (copiar de .env.example):
   - `OPENAI_API_KEY` (tu clave OpenAI)
   - `WABA_ACCESS_TOKEN` (token system user o temporal)
   - `PHONE_NUMBER_ID` (Phone Number ID de Meta)
   - `WHATSAPP_VERIFY_TOKEN` (cualquier cadena secreta que eliges)
   - `LLM_MODEL` (opcional, por defecto gpt-4o-mini)
4. Deploy y copia la URL pública `https://<tu-app>.onrender.com`.
5. En Meta Developers (WhatsApp app) -> Webhooks configura:
   - URL: `https://<tu-app>.onrender.com/webhook`
   - Verify token: el mismo valor `WHATSAPP_VERIFY_TOKEN`
   - Suscripciones: selecciona `messages`, `message_reads`, etc.
6. Prueba: envía un mensaje al número de prueba o al número verificado. El bot debe responder.

## Notas de seguridad
- No subas `.env` a GitHub.
- Usa tokens de System User para producción (long-lived).
- Revisa límites de uso y costos de OpenAI.

Si quieres, te creo el repo en GitHub y lo conecto a Render (necesito acceso a tu GitHub) o te doy el zip listo para descargar.
