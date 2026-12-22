# Herramientas de producción (funcionan con el PC apagado)

| Qué | Dónde corre | Cómo se usa |
|---|---|---|
| Imágenes, clips y música | GitHub | Pestaña Actions → "buscar material" → Run workflow. O subir `pedidos/pedido.json` a una rama `pedido-<codigo>` |
| Voz principal | Google AI Studio (requiere PC encendido) | La genera Claude en el navegador |
| Voz de respaldo | Espacio de Claude | `python herramientas/voz/narrar.py guion.txt salida` |

El resultado queda en la rama `material-<codigo>`: archivos, créditos con su licencia, candidatos, `hoja_de_miniaturas.jpg`
y `resumen.json`. Se borra sola a las 24 horas.

**Fuentes sin clave:** Openverse, Wikimedia Commons, NASA y música de Openverse.
**Con clave** (Settings → Secrets and variables → Actions): `PIXABAY_API_KEY`, `SMITHSONIAN_API_KEY`,
`FREESOUND_API_KEY`, `JAMENDO_CLIENT_ID`. Si falta una, esa fuente se salta. Las claves nunca se escriben en archivos:
el repositorio es público.

`buscar_material.py`, `buscar_musica.py` y `buscar_rubin.py` son copias sin cambios de
`Productora de Videos\Estructura de producción\2_Buscadores`.
