# kolegio-render

Renderizador de los videos de Kolegio en GitHub Actions, para no esperar 20 a 25 minutos
en el PC.

## Cómo se usa

Se lanza a mano con `gh workflow run render.yml` (o desde la pestaña Actions) y se descarga
el resultado como artefacto. El artefacto se borra solo al día siguiente.

## Límites de gasto

- **Solo a pedido**: no hay disparadores por push ni por horario.
- **Un render a la vez** (`concurrency`), para no duplicar gasto.
- **Tope duro de 45 minutos** por ejecución (`timeout-minutes`).
- **Artefactos con retención de 1 día**, para no llenar los 500 MB de almacenamiento.
- Antes de cada lanzamiento se corre `guardar_minutos.ps1`: si el mes ya pasó el 80 % de
  los 2.000 minutos incluidos, no deja lanzar.

## Contenido

- `motor/`: el kit v5 de gráficos (Three.js + Playwright + ffmpeg), sin `node_modules`.
- `trabajo/`: los archivos del video que se va a renderizar (escenas, línea de tiempo,
  voz y música). Se reemplazan por los del video nuevo.
- `guardar_minutos.ps1`: mide los minutos usados en el mes y bloquea si se llega al 80 %.

Los videos finales no se quedan en el repositorio: se descargan al PC y el artefacto
se borra solo.
