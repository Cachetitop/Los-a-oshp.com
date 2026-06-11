# Bot de Discord para LOS ÑAÑOS

Este proyecto contiene un bot de Discord que puede contar:
- horas en voz (simuladas cada 5 segundos por usuarios conectados en voz)
- mensajes enviados
- reacciones recibidas
- XP total

## Instalación

1. Instala Node.js 18+.
2. Abre la carpeta `c:\Users\USUARIO\Desktop\los ñaños`.
3. Ejecuta:
   ```bash
   npm install
   ```
4. Copia `.env.example` a `.env` y agrega tu token:
   ```bash
   copy .env.example .env
   ```
5. Abre `.env` y coloca tu `DISCORD_TOKEN`.

## Ejecución

```bash
npm start
```

## Comandos del bot

- `!stats` - muestra tus estadísticas personales.
- `!resumen` - muestra un resumen global de los usuarios con más XP.
- `!help` - muestra los comandos disponibles.

## Notas

- Debes invitar al bot a tu servidor con permisos para leer mensajes y ver reacciones.
- En el portal de desarrolladores de Discord, habilita `MESSAGE CONTENT INTENT` para que el bot pueda responder a comandos basados en mensajes.
