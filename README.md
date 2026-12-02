# kolegio-render

Renderizador de los videos de Kolegio en GitHub Actions, para no esperar 20 a 25 minutos
en el PC.

Repositorio **público**: los minutos de Actions son ilimitados y gratuitos, y el runner
tiene 4 núcleos.

## Medido el 2-12-2026

- Fotos de control: 1m36s.
- Video completo de 3:52 (M10): **18m36s**, 1920×1080 a 30 fps, 54,7 MB, con voz y música.
  Son unos 12,5 segundos de video por minuto de render.
- Para un video de 2 minutos: unos 9 a 10 minutos.

## Cómo se usa

Se lanza a mano con `gh workflow run render.yml` (o desde la pestaña Actions) y se descarga
el resultado como artefacto. El artefacto se borra solo al día siguiente; conviene borrarlo
apenas se descarga.

## Límites de gasto

- **Solo a pedido**: no hay disparadores por push ni por horario.
- **Un render a la vez** (`concurrency`), para no duplicar trabajo.
- **Tope duro de 45 minutos** por ejecución (`timeout-minutes`): si algo se cuelga, se corta solo.
- **Artefactos con retención de 1 día**.
- `guardar_minutos.ps1` deja el registro mensual; en repositorio público no hay nada que bloquear.

## Contenido

- `motor/`: el kit v5 de gráficos (Three.js + Playwright + ffmpeg), sin `node_modules`.
- `trabajo/`: los archivos del video que se va a renderizar (escenas, línea de tiempo,
  voz y música). Se reemplazan por los del video nuevo.
- `guardar_minutos.ps1`: mide los minutos usados en el mes.

Los videos finales no se quedan en el repositorio: se descargan al PC y el artefacto
se borra.

## Pendiente

- Agregar el motor de material real (fotos y clips) cuando se haga el primer video Libre
  con material descargado.
- El primer guion nuevo no debe reutilizar el archivo de prueba `trabajo/`.
