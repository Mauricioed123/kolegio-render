from tl_build import build
P = [
 ["Octubre de 2016.", "Un avión está a punto de despegar en Estados Unidos.", "De pronto, el celular de un pasajero empieza a crujir y a echar humo.", "Lo suelta,", "cae al suelo y quema la alfombra.", "Hay que evacuar a todos."],
 ["Lo más extraño: ese teléfono estaba apagado.", "Y era un reemplazo, entregado porque el modelo original ya tenía problemas."],
 ["Era un Galaxy Note 7.", "Ese año, tantos se calentaron hasta incendiarse que las aerolíneas los prohibieron a bordo y la empresa terminó retirándolo del mercado.", "¿Qué puede tener un celular adentro para convertirse en un peligro? La respuesta empieza con algo que conoces:", "el calor que sientes cuando juegas."],
 ["Todo celular produce calor, y es normal. La energía no se crea ni se destruye: se transforma. La batería guarda energía química y la entrega como electricidad.", "Esa electricidad enciende la pantalla, busca señal y mueve el procesador, donde miles de millones de transistores se encienden y se apagan sin parar. Cada vez que la corriente pasa,", "choca con una resistencia y se convierte en calor. Al final, casi toda la carga de tu batería termina calentándote la mano."],
 ["Pero el Note 7 no se calentaba por jugar. El problema estaba en la batería misma.", "Por dentro, una batería de litio es como un sándwich muy delgado: una capa positiva, una negativa y, entre ellas, una lámina finísima que las mantiene separadas.", "Si esa lámina se rompe, las capas se tocan y la energía se descarga de golpe, en un solo punto. Es un cortocircuito."],
 ["Y ahí viene lo peor: el calor daña la batería,", "la batería dañada genera más calor, y así sigue, en cadena.", "En segundos puede pasar de tibia a cientos de grados.", "Por eso no importaba que estuviera apagado."],
 ["La investigación encontró dos fallas distintas. En las primeras baterías, la carcasa era demasiado estrecha y apretaba las capas.", "En las de reemplazo, había pequeñas imperfecciones de soldadura que perforaban la lámina separadora.", "Un error de milímetros."],
 ["La buena noticia:", "tu celular tiene defensas. Si se calienta demasiado, baja la velocidad, reduce el brillo o deja de cargar.", "Por eso a veces el juego se pone lento:", "se está cuidando."],
 ["Tú también puedes ayudarlo: no lo cargues bajo la almohada, no lo dejes al sol dentro del auto y, si se hincha o se calienta sin usarlo, llévalo a revisión."],
 ["Te dejo una pregunta: si una lámina más delgada que un pelo separa tu batería de un incendio,", "¿por qué crees que casi nunca pasa?"],
 ["Ese calor en tu mano no es una falla.", "Es energía cambiando de forma.", "El problema empieza cuando pierde el control."]]
tl = build('m1', 'm1.wav', P)
print(tl['total'], [round(s['t1'] - s['t0'], 1) for s in tl['scenes']])
for i, s in enumerate(tl['scenes']):
    print(i, ' | '.join(f"{x['s']-s['t0']:.1f} {x['text'][:26]}" for x in tl['subs'] if x['p'] == i))
