# Página Homenaje — Primer Aniversario
# Página de aniversario — Proyecto

Este repositorio contiene una página estática (HTML/CSS/JS) personalizada para celebrar un aniversario. Incluye galería, cronología, mensajes persistentes y un generador de "Memory Movie".

Características principales
- Hero animado con efecto de escritura y capas parallax.
- Galería en estilo polaroid con lightbox y navegación por teclado.
- Cronología vertical con añadir/editar/borrar, e import/export JSON.
- Mensajes persistentes en `localStorage` con reacciones (corazón/estrella), export y limpieza.
- Dark mode persistente.
- Memory Movie MVP: reproducción en modal con Ken‑Burns, subtítulos y narración TTS (Web Speech API). Exportación a WebM opcional (no implementada por defecto).

Archivos importantes
- `index.html` — Estructura y elementos principales.
- `css/styles.css` — Variables de tema y estilos.
- `js/script.js` — Lógica: galería, timeline, mensajes, dark mode, Memory Movie.
- `assets/` — Coloca aquí tus fotos y archivo de música (`.mp3`).

Prueba local (recomendado)
1. Abre PowerShell en la carpeta del proyecto.
2. Ejecuta:

```powershell
python -m http.server 8000
Start-Process http://localhost:8000
```

3. Abre `http://localhost:8000` en un navegador moderno (Chrome, Edge o Firefox).

Notas técnicas y compatibilidad
- TTS: usa `SpeechSynthesis` configurado a `es-ES`. La voz disponible depende del navegador y del sistema.
- Export WebM: no está habilitado por defecto. Requiere mezclar audio (música + TTS) con WebAudio y grabar `canvas.captureStream()` con `MediaRecorder`. Puedo implementar esto si lo deseas, pero el comportamiento varía entre navegadores.
- Canvas & CORS: para poder exportar o usar `canvas.toDataURL()` las imágenes deben provenir del mismo origen o permitir CORS (`crossOrigin='anonymous'`). Servir vía `python -m http.server` evita este problema si las imágenes están en `assets/`.

Keys en `localStorage`
- `anniv_messages_v1` — array de mensajes con timestamps y reacciones.
- `anniv_timeline_v1` — array de eventos de la cronología.
- `anniv_music_volume_v1` — número, 0..1.
- `anniv_music_muted_v1` — '1' = muted, '0' = unmuted.
- `anniv_dark_v1` — '1' = dark mode activado, '0' = desactivado.

Próximos pasos disponibles (puedo implementarlos)
- `Export` — Implementar exportación WebM (grabar canvas + audio mezclado). Requiere WebAudio + MediaRecorder; puede necesitar ajustes cross-browser.
- `Polish` — Pulir modal de película: barra de progreso, controles de velocidad, mejorar estilos/legibilidad de subtítulos.
- `README` — Ampliar con checklist de accesibilidad y comandos de despliegue.

Si quieres que implemente alguno de los puntos anteriores responde exactamente `Export`, `Polish` o `README`.

— Listo para lo que quieras que haga a continuación.
