from tl_build import build
P = [
 ["Septiembre de 1990.", "Una mujer responde un acertijo en su columna de una revista.", "En los meses siguientes le llegan cerca de diez mil cartas diciéndole que se equivocó.", "Casi mil vienen de personas con doctorado. Uno le escribe:", "usted es la cabra."],
 ["La mujer era Marilyn vos Savant, conocida por tener uno de los coeficientes intelectuales más altos registrados. Y el acertijo parecía facilísimo.", "Juzga tú."],
 ["Estás en un concurso de televisión.", "Hay tres puertas.", "Detrás de una hay un auto.", "Detrás de las otras dos,", "una cabra. Eliges la puerta uno.", "El animador, que sabe dónde está el auto, abre la puerta tres.", "Cabra.", "Y te pregunta:", "¿te quedas con la uno", "o te cambias a la dos?"],
 ["Si pensaste que da igual, cincuenta y cincuenta, estás en buena compañía:", "eso pensaron casi todos los que le escribieron.", "Ella respondió que convenía cambiarse. Que así se gana dos de cada tres veces.", "¿Quién tenía razón?", "Pensemos con calma."],
 ["Cuando elegiste, tenías una posibilidad entre tres de acertar.", "O sea, dos de cada tres veces el auto estaba en otra puerta.", "Y aquí está la clave:", "el animador no abre al azar. Sabe dónde está el auto y nunca lo muestra.", "Siempre abre una cabra.", "Por eso, esas dos posibilidades no desaparecen: se juntan en la única puerta que él dejó cerrada."],
 ["¿Todavía no te convence?", "Imagina cien puertas. Eliges una.", "El animador abre noventa y ocho,", "todas con cabras,", "y deja", "una sola cerrada.", "¿De verdad acertaste a la primera entre cien? ¿O esa puerta que él evitó abrir esconde algo?"],
 ["Marilyn tenía razón.", "Y la historia no terminó ahí.", "Paul Erdős, uno de los matemáticos más brillantes del siglo veinte, tampoco lo creyó al principio.", "Solo aceptó la respuesta cuando vio una simulación por computador.", "Cursos enteros hicieron el experimento en clases, y los resultados le dieron la razón una y otra vez."],
 ["¿Por qué nos engaña tanto?", "Porque nuestro cerebro ve dos puertas y piensa en mitades.", "Olvida algo importante:", "lo que sabe el animador.", "En matemática,", "eso se llama probabilidad condicional:", "la información nueva cambia las probabilidades."],
 ["Compruébalo tú:", "tres vasos, una moneda", "y un amigo que haga de animador.", "Juega veinte veces quedándote y veinte cambiándote."],
 ["Te dejo una pregunta:", "¿en qué momentos de tu vida lo que sabe otra persona cambia tus probabilidades?"],
 ["A veces la respuesta más obvia es la equivocada.", "Y la única forma de saberlo", "es hacer el cálculo."]]
tl = build('m3', 'm3.wav', P)
print(tl['total'], [round(s['t1'] - s['t0'], 1) for s in tl['scenes']])
for i, s in enumerate(tl['scenes']):
    print(i, ' | '.join(f"{x['s']-s['t0']:.1f} {x['text'][:22]}" for x in tl['subs'] if x['p'] == i))
