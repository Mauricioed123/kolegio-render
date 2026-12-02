from tl_build import build
V = {}
V['b1'] = [
 ["¿Por qué el cielo es azul?", "Es una de las preguntas de ciencia que más se buscan en internet."],
 ["Mucha gente cree que el cielo es azul porque refleja el color del mar.", "Pero no es así: el cielo también es azul sobre el desierto,", "lejos de cualquier océano.", "La verdadera razón está en la luz y en el aire."],
 ["Primero, la luz del Sol. Parece blanca, pero es una mezcla de todos los colores.", "Lo ves cuando aparece un arcoíris:", "rojo, naranja, amarillo, verde, azul y violeta.", "Cada color viaja como una onda.", "El rojo tiene ondas largas, y el azul, ondas cortas."],
 ["Segundo, el aire.", "Está formado por partículas diminutas, mucho más pequeñas que un grano de polvo. Cuando la luz choca con ellas, se desvía en todas direcciones.", "A eso se le llama dispersión."],
 ["Tercero, el secreto: las ondas cortas se dispersan varias veces más que las largas.", "Por eso la luz azul rebota por todo el cielo y nos llega desde todas partes.", "¿Y el violeta? También se dispersa, pero nuestros ojos son más sensibles al azul."],
 ["Ahora, un dato sorprendente:", "al atardecer, la luz atraviesa mucho más aire.", "El azul se dispersa antes de llegar a nosotros, y quedan los rojos y naranjos.", "Y en Marte ocurre al revés:", "su cielo de día es rojizo, y sus atardeceres, azulados, por el polvo de su atmósfera."],
 ["Te dejo una pregunta para pensar:", "si el aire dispersa el azul, ¿por qué las nubes son blancas?"],
 ["Cada vez que miras el cielo, estás viendo la luz del Sol rebotando en el aire que respiras."]]
V['b2'] = [
 ["¿Por qué se extinguieron los dinosaurios?", "Durante millones de años fueron los dueños de la Tierra,", "y de pronto,", "todo cambió."],
 ["Hay dos ideas muy comunes que no son correctas.", "La primera:", "que los humanos convivieron con los dinosaurios.", "La segunda: que todos los dinosaurios desaparecieron.", "Vamos por partes."],
 ["Primero,", "su reinado.", "Los dinosaurios aparecieron hace unos 230 millones de años y dominaron la Tierra durante más de 150 millones de años.", "Había gigantes de cuello largo, cazadores veloces y otros cubiertos de placas."],
 ["Segundo,", "el impacto.", "Hace 66 millones de años, un asteroide de unos 10 kilómetros de ancho chocó contra la Tierra,", "en lo que hoy es la península de Yucatán, en México.", "Hubo incendios y olas gigantes.", "Pero lo peor vino después:", "el polvo cubrió el cielo y bloqueó la luz del Sol."],
 ["Tercero,", "la cadena.", "Sin luz,", "muchas plantas murieron.", "Sin plantas, los herbívoros no tuvieron qué comer.", "Y sin herbívoros,", "los carnívoros tampoco sobrevivieron.", "Desapareció cerca de tres cuartas partes de las especies."],
 ["¿Y los humanos?", "Aparecimos hace unos 300 000 años.", "Es decir, más de 65 millones de años después."],
 ["Ahora,", "el dato sorprendente:", "no todos los dinosaurios se extinguieron.", "Un grupo sobrevivió", "y siguió evolucionando.", "Hoy los ves todos los días:", "son las aves."],
 ["Te dejo una pregunta para pensar:", "si miras con atención a una gallina,", "¿qué detalles te recuerdan a sus antepasados?"],
 ["La próxima vez que veas un gorrión,", "recuerda:", "estás mirando", "a un dinosaurio."]]
V['b3'] = [
 ["¿Por qué son tan importantes las abejas?", "¿Y qué pasaría si se extinguieran?", "La respuesta está, literalmente, en tu plato."],
 ["Mucha gente cree que las abejas son importantes solo porque producen miel.", "Pero su trabajo más valioso es otro, y casi nunca lo vemos."],
 ["Primero,", "la búsqueda.", "Las abejas visitan las flores para alimentarse.", "Toman el néctar, que es dulce,", "y el polen,", "un polvo lleno de proteínas.", "Mientras lo hacen, el polen se pega a los pelitos de su cuerpo."],
 ["Segundo,", "el viaje.", "Cuando la abeja vuela a otra flor, deja caer parte de ese polen.", "Así, sin saberlo, ayuda a la planta a formar semillas y frutos.", "Esto se llama polinización."],
 ["Tercero,", "el resultado.", "Gracias a los polinizadores tenemos manzanas, frutillas, paltas, almendras y muchos otros alimentos.", "Tres de cada cuatro cultivos alimentarios del mundo dependen, al menos en parte, de ellos."],
 ["¿Y si desaparecieran?", "No nos quedaríamos sin comida:", "el trigo, el arroz y el maíz se polinizan con el viento.", "Pero habría muchas menos frutas y verduras, y nuestra alimentación sería más pobre."],
 ["Ahora, un dato sorprendente:", "las abejas se comunican bailando.", "Con un baile en forma de ocho, le indican a sus compañeras hacia dónde y a qué distancia están las flores."],
 ["Hoy las abejas enfrentan amenazas,", "como los pesticidas y la pérdida de flores silvestres."],
 ["Te dejo una pregunta para pensar:", "¿qué alimentos de tu desayuno existen gracias a un polinizador?"],
 ["Pequeñas y trabajadoras, las abejas sostienen gran parte de lo que comemos."]]
V['b4'] = [
 ["¿Por qué me suena el estómago?", "Casi siempre pasa en el peor momento:", "en plena clase,", "en silencio."],
 ["La mayoría cree que el estómago suena solo cuando tienes hambre.", "Pero también puede sonar después de comer.", "Veamos qué está pasando realmente."],
 ["Primero, el movimiento. Tu estómago y tus intestinos son tubos cubiertos de músculos. Esos músculos se contraen en ondas, una tras otra, para empujar la comida, los líquidos y el aire que tragas. Este movimiento se llama peristaltismo."],
 ["Segundo, el ruido.", "Cuando esa mezcla de líquidos y gases es empujada por los tubos, se producen gorgoteos y retumbos. Esos sonidos tienen un nombre curioso:", "borborigmos."],
 ["Tercero, el hambre.", "Cuando pasan varias horas sin comer, tu intestino hace una especie de limpieza:", "ondas fuertes que barren los restos de comida.", "Y como el estómago está casi vacío,", "no hay nada que amortigüe el sonido.", "Por eso se escucha más fuerte."],
 ["Ahora,", "un dato sorprendente:", "tu intestino suena", "casi todo el tiempo.", "Los médicos incluso escuchan esos ruidos con un estetoscopio, porque indican que el sistema digestivo está funcionando bien.", "Lo raro sería que no sonara."],
 ["Y si quieres que suene menos, ayuda comer a tus horas y masticar despacio,", "para tragar menos aire."],
 ["Te dejo una pregunta para pensar:", "si los ruidos vienen del aire y los líquidos,", "¿por qué crees que las bebidas con gas hacen sonar más tu estómago?"],
 ["Ese ruido no es un problema:", "es tu cuerpo trabajando."]]
V['b5'] = [
 ["¿Por qué a veces se ve la Luna de día?", "Si la Luna es de la noche,", "¿qué hace en el cielo a plena luz del Sol?"],
 ["Mucha gente cree que la Luna solo sale de noche,", "y que el día", "le pertenece al Sol. Pero no es así:", "la Luna está en el cielo de día", "casi con la misma frecuencia que de noche."],
 ["Primero,", "la luz.", "La Luna no produce luz propia.", "Es una gran roca que refleja la luz del Sol,", "como un espejo gris.", "Y refleja tanta luz que podemos verla incluso con el cielo iluminado."],
 ["Segundo,", "su recorrido.", "La Luna da una vuelta alrededor de la Tierra en casi un mes. Por eso sale cada día unos 50 minutos más tarde que el anterior.", "A veces sale de noche,", "pero otras veces sale en la mañana", "o en la tarde."],
 ["Tercero,", "las fases. Según dónde esté la Luna en su recorrido, vemos una parte distinta iluminada.", "En cuarto creciente,", "es fácil verla en las tardes.", "Y en cuarto menguante,", "en las mañanas."],
 ["Ahora,", "un dato sorprendente:", "la Luna llena es la única que casi nunca verás de día.", "¿La razón?", "Está justo al lado opuesto del Sol: sale cuando el Sol se pone, y se oculta cuando el Sol sale."],
 ["Y mientras se aleja de la Tierra unos 4 centímetros cada año, la Luna sigue acompañándonos", "de día", "y de noche."],
 ["Te dejo una pregunta para pensar:", "si mañana ves la Luna en la tarde,", "¿en qué fase crees que estará?"],
 ["Mira hacia arriba,", "de día:", "la Luna podría estar esperándote."]]
V['b6'] = [
 ["6 dividido por un medio.", "¿Cuánto da?", "Si dijiste 3,", "no estás solo. Pero la respuesta correcta es", "12."],
 ["Muchas personas creen que dividir siempre achica un número.", "Y con números enteros parece cierto.", "Pero con las fracciones ocurre algo sorprendente.", "Vamos a descubrir por qué."],
 ["Primero,", "qué significa dividir.", "6 dividido por 2 es preguntar:", "¿cuántos grupos de 2 caben en 6?", "Caben 3.", "Dividir es contar cuántas veces cabe un número dentro de otro."],
 ["Segundo,", "hagamos la misma pregunta con un medio.", "6 dividido por un medio es preguntar:", "¿cuántas mitades caben en 6?", "Imagina 6 pizzas.", "Cada pizza tiene 2 mitades.", "En total,", "hay 12 mitades.", "Por eso, 6 dividido por un medio", "es 12."],
 ["Tercero,", "la regla.", "Cuando divides por un número menor que 1,", "cada parte es pequeña, así que caben muchas.", "Y el resultado crece.", "Cuando divides por un número mayor que 1,", "caben menos,", "y el resultado se achica."],
 ["Ahora, un dato sorprendente:", "dividir por un medio da lo mismo que multiplicar por 2.", "Y dividir por un tercio", "es igual que multiplicar por 3.", "Por eso existe la regla de dar vuelta la fracción y multiplicar.", "No es un truco mágico: es contar cuántas partes caben."],
 ["Esto lo usas más de lo que crees.", "Si tienes 3 litros de jugo y sirves vasos de un cuarto de litro,", "llenas 12 vasos."],
 ["Te dejo una pregunta para pensar:", "¿qué pasa si divides un número por 1?"],
 ["Entender por qué funciona una regla es la mejor forma de no olvidarla."]]
import sys
for k in (sys.argv[1:] or V):
    tl = build(k, k + '.wav', V[k])
    sc = tl['scenes']; print(k, tl['total'], [round(s['t1'] - s['t0'], 1) for s in sc])
