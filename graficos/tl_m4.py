import tl_build
_ss = tl_build.speech_segments
def _f(f):
    s, d = _ss(f); return [x for x in s if x[1] - x[0] >= .3], d
tl_build.speech_segments = _f
from tl_build import build
P = [
 ["Houston, Estados Unidos. Ciento ochenta pacientes con dolor de rodilla entran al quirófano.", "A un tercio le limpian la articulación.", "A otro tercio, se la lavan por dentro. Y al último tercio…", "nada.", "Solo le hacen pequeños cortes en la piel, para que crean que fueron operados."],
 ["Durante dos años, todos cuentan lo mismo: menos dolor,", "mejor movimiento.", "Los operados de verdad no mejoraron más que los que no recibieron nada.", "El estudio se publicó en 2002 y sorprendió a la medicina.", "¿Cómo puede curar algo que no existe?", "Bienvenido al efecto placebo."],
 ["Un placebo es un tratamiento sin ningún efecto propio:", "una pastilla de azúcar, una inyección de agua con sal, una cirugía simulada.", "Mucha gente cree que el placebo es solo imaginación, que el paciente se engaña. Pero los científicos han medido algo más:", "el cuerpo cambia de verdad."],
 ["Cuando esperas que algo te alivie, tu cerebro libera sus propios calmantes naturales, las endorfinas.", "A fines de los años setenta, unos investigadores dieron a pacientes un medicamento que bloquea esas sustancias.", "¿El resultado?", "El placebo dejó de funcionar.", "La mente no estaba imaginando el alivio: lo estaba fabricando."],
 ["Y los detalles importan,", "mucho. Dos pastillas suelen funcionar mejor que una. Una inyección, mejor que una pastilla.", "Y en un experimento, la misma pastilla falsa alivió más el dolor cuando las personas creían que era cara que cuando creían que estaba rebajada."],
 ["Ahora, el giro:", "funciona incluso sabiendo que es falso.", "En 2010, en Harvard, a un grupo de pacientes con problemas digestivos les dijeron la verdad:", "estas son pastillas de azúcar.", "Igual mejoraron más que quienes no tomaron nada."],
 ["Pero existe un lado oscuro: el efecto nocebo.", "Si esperas que algo te haga mal, puedes sentir efectos negativos reales.", "Muchas personas sienten mareos o dolor de cabeza solo por leer los efectos secundarios de un remedio."],
 ["Ojo: el placebo tiene límites. Solo sirve para cosas que el cerebro puede regular,", "como el dolor o el mareo.", "No va a curar una infección ni a encoger un tumor.", "Pero demuestra que la mente y el cuerpo no están tan separados como pensábamos.", "Puede aliviar el dolor, el cansancio o las náuseas, pero no elimina una infección ni sana un hueso roto. Nunca reemplaza un tratamiento médico."],
 ["Te dejo una pregunta: si lo que esperas cambia lo que sientes, ¿cuánto influye tu actitud antes de una prueba, un partido o una presentación?"],
 ["Tu cerebro no solo recibe lo que pasa en tu cuerpo.", "También ayuda a escribirlo."]]
tl = build('m4', 'm4.wav', P)
print(tl['total'], [round(s['t1'] - s['t0'], 1) for s in tl['scenes']])
for i, s in enumerate(tl['scenes']):
    print(i, ' | '.join(f"{x['s']-s['t0']:.1f} {x['text'][:22]}" for x in tl['subs'] if x['p'] == i))
