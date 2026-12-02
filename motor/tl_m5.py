from tl_build import build
P = [
 ["Martes 25 de febrero de 2025,", "tres y cuarto de la tarde.", "En casi todo Chile, desde Arica hasta Los Lagos, la luz se corta al mismo tiempo.", "Se apagan los semáforos. El metro se detiene en los túneles. Más de diecinueve millones de personas quedan sin electricidad, y esa noche se decreta toque de queda."],
 ["Lo más increíble vino después.", "Al investigar, se descubrió que en la línea donde partió todo, entre Vallenar y Coquimbo, no había una falla real.", "Un sistema de protección se activó cuando no debía, durante unos trabajos.", "Un solo error, y un país entero a oscuras.", "¿Cómo es posible?"],
 ["Para entenderlo, hay que olvidar una idea muy común: que la electricidad se guarda en algún lado, como el agua en un estanque. En la red", "casi no hay estanque. La electricidad se produce en el mismo instante en que la usas."],
 ["Piensa en su viaje.", "En una central, el agua, el viento o el vapor hacen girar un generador; los paneles solares transforman la luz directamente.", "Después, la energía viaja cientos de kilómetros por las torres de alta tensión, a quinientos mil volts.", "Cerca de tu casa, los transformadores bajan ese voltaje hasta el de tus enchufes."],
 ["Y aquí está el secreto:", "en cada segundo, la electricidad que se produce debe ser igual a la que se consume. Es como una balanza que nunca puede inclinarse. Si a la hora de la once millones de personas encienden el hervidor, las centrales deben responder al instante."],
 ["Ese día, la línea que se desconectó llevaba energía desde el norte, donde está gran parte de la energía solar, hacia el centro y el sur.", "De golpe, esa energía dejó de llegar.", "La balanza se inclinó, y las protecciones del resto del sistema empezaron a desconectar centrales y líneas, una tras otra, como fichas de dominó. Es su forma de evitar daños mayores."],
 ["Volver a encender un país tampoco es apretar un botón. Muchas centrales necesitan electricidad para partir,", "como un auto necesita batería.", "Por eso se usan centrales capaces de arrancar solas, y desde ahí la red se reconecta por partes, con cuidado, para no provocar otro corte.", "Para muchos, la luz volvió recién en la noche o al día siguiente."],
 ["El futuro está en guardar energía: grandes baterías que acumulan la luz del sol de día y la entregan de noche."],
 ["Te dejo una pregunta: si un solo error puede apagar un país,", "¿cómo diseñarías tú una red más segura?"],
 ["Cada vez que enciendes la luz, una red de miles de kilómetros responde en ese mismo segundo. Y casi siempre, sin que lo notes."]]
tl = build('m5', 'm5.wav', P)
print(tl['total'], [round(s['t1'] - s['t0'], 1) for s in tl['scenes']])
for i, s in enumerate(tl['scenes']):
    print(i, ' | '.join(f"{x['s']-s['t0']:.1f} {x['text'][:20]}" for x in tl['subs'] if x['p'] == i))
