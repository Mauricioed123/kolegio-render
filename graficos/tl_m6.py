import tl_build
_ss = tl_build.speech_segments
def _f(f):
    s, d = _ss(f); return [x for x in s if x[1] - x[0] >= .45], d
tl_build.speech_segments = _f
from tl_build import build
P = [
 ["Una noche de 2016, en un acuario de Nueva Zelanda,", "todos se fueron a casa.", "A la mañana siguiente,", "uno de los estanques estaba vacío. Su habitante, un pulpo llamado Inky, había desaparecido."],
 ["Los cuidadores siguieron la única pista:", "un rastro húmedo en el suelo.", "Inky había aprovechado que la tapa de su estanque quedó apenas abierta. Salió,", "cruzó el piso a oscuras, encontró un desagüe y se deslizó por una tubería de cincuenta metros… directo al mar.", "Nunca más lo vieron."],
 ["¿Cómo un animal sin huesos, pariente de los caracoles, logra una fuga así?", "La respuesta es que el pulpo tiene una de las mentes más extrañas del planeta."],
 ["Empecemos por el cuerpo.", "Su única parte dura es el pico, por eso puede pasar por cualquier agujero un poco más grande que ese pico. Tiene tres corazones,", "sangre azul, y puede cambiar de color en menos de un segundo para confundirse con una roca."],
 ["Pero lo más raro es su cerebro.", "Un pulpo tiene unos quinientos millones de neuronas, casi tantas como un perro.", "Y dos de cada tres no están en la cabeza:", "están repartidas en sus ocho brazos. Cada brazo puede tocar, saborear y decidir pequeñas acciones por su cuenta, mientras el cerebro central da las órdenes generales.", "Es como un equipo de ocho jugadores con un capitán."],
 ["Y vaya que lo usa.", "En los laboratorios, los pulpos aprenden a abrir frascos con tapa rosca, incluso desde adentro. En un acuario de Estados Unidos, los pulpos distinguían a cada cuidador, aunque todos usaran el mismo uniforme, y al que los molestaba le lanzaban chorros de agua.", "Y en Alemania, un pulpo llamado Otto se hizo famoso por apagar una lámpara del acuario a chorros de agua."],
 ["Ahora, el giro:", "nuestro último antepasado común con el pulpo vivió hace unos seiscientos millones de años, y era un animalito parecido a un gusano,", "con un cerebro diminuto. Eso significa que la inteligencia apareció dos veces en la historia de la vida, por caminos completamente distintos:", "una en nuestra rama y otra en la del pulpo."],
 ["Por eso, algunos científicos dicen que estudiar al pulpo es lo más parecido a conocer una mente extraterrestre, sin salir de la Tierra."],
 ["Te dejo una pregunta:", "si un brazo de pulpo puede decidir por su cuenta, ¿dónde está realmente su mente?"],
 ["Inky sigue en algún lugar del océano.", "Y nos recuerda que la inteligencia puede tener formas que ni imaginamos."]]
tl = build('m6', 'm6.wav', P)
print(tl['total'], [round(s['t1'] - s['t0'], 1) for s in tl['scenes']])
for i, s in enumerate(tl['scenes']):
    print(i, ' | '.join(f"{x['s']-s['t0']:.1f} {x['text'][:20]}" for x in tl['subs'] if x['p'] == i))
