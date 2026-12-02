from tl_build import build
P = [
 ["Septiembre de 2016.", "En un hospital de Reno, en Estados Unidos, una mujer de setenta años lucha contra una infección.", "Los médicos prueban un antibiótico.", "No funciona.", "Prueban otro.", "Tampoco.", "Al final prueban veintiséis, todos los disponibles en el país.", "Ninguno logra detener a la bacteria."],
 ["¿Cómo puede un ser vivo tan diminuto vencer a toda la medicina moderna?", "La respuesta tiene un nombre que quizás asocias con fósiles y dinosaurios:", "evolución.", "Y no es historia antigua.", "Está pasando ahora mismo."],
 ["Empecemos por un error muy común:", "creer que venimos del mono.", "Seguro has visto la imagen: un mono encorvado que se va enderezando hasta convertirse en humano.", "Es famosa,", "y está equivocada.", "La evolución no es una fila.", "Es un árbol. Los chimpancés y nosotros tenemos un antepasado común que vivió hace unos siete millones de años.", "No somos sus nietos:", "somos sus primos."],
 ["¿Y cómo cambia una especie?", "Mira a tu curso:", "nadie es idéntico. Alturas, colores de pelo, formas de la cara. Algunas diferencias se heredan.", "Si una de ellas ayuda a sobrevivir, quienes la tienen dejan más descendencia,", "y esa característica se vuelve más común.", "Darwin y Wallace lo llamaron selección natural."],
 ["En Inglaterra se pudo ver en vivo.", "Durante la Revolución Industrial, el humo de las fábricas ennegreció los árboles. Las polillas claras quedaron a la vista de los pájaros; las oscuras, escondidas.", "En pocas décadas,", "casi todas eran oscuras."],
 ["Ahora volvamos al hospital.", "Cuando tomas un antibiótico, mueren casi todas las bacterias.", "Pero si alguna tiene, por azar, una pequeña diferencia que la protege,", "sobrevive.", "Y una bacteria puede dividirse cada veinte minutos. En un día, sus descendientes son millones, y todos heredan su defensa.", "Lo que en los animales toma miles de años, en las bacterias puede tomar semanas."],
 ["Por eso es tan peligroso dejar un tratamiento a medias", "o tomar antibióticos sin receta:", "las que sobreviven son justamente las más fuertes.", "Los médicos las llaman superbacterias, y se consideran una de las mayores amenazas para la salud mundial."],
 ["Ojo con un detalle: la bacteria no decide volverse resistente. Nadie evoluciona por querer.", "Simplemente, sobreviven los que ya eran distintos."],
 ["Te dejo una pregunta: si las bacterias evolucionan", "tan rápido, ¿qué crees que debemos hacer para no quedarnos sin antibióticos?"],
 ["La evolución no está solo en los libros.", "Está en tu cuerpo,", "en tu casa y en cada receta médica."]]
tl = build('m2', 'm2.wav', P)
print(tl['total'], [round(s['t1'] - s['t0'], 1) for s in tl['scenes']])
for i, s in enumerate(tl['scenes']):
    print(i, ' | '.join(f"{x['s']-s['t0']:.1f} {x['text'][:24]}" for x in tl['subs'] if x['p'] == i))
