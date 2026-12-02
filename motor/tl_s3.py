import sys, json
from autotl import auto, script_of
D = {
 'b13': ('textos_basica_v3.txt','B13',["Fue el terremoto más","¿Por qué justo en Chile?","Para entenderlo,","Frente a la costa","Pero las placas no","En 1960, el trozo","Ahora, el giro:","Y por vivir con","Te dejo una pregunta:","Chile tiembla porque"]),
 'b14': ('textos_basica_v3.txt','B14',["Eso quiere decir","Eratóstenes tiene una idea","El mismo día,","¿Por qué en una ciudad","Eratóstenes mide esa","Solo faltaba esa","Ahora, el giro:","Te dejo una pregunta:","Para medir el mundo,"]),
 'b15': ('textos_basica_v3.txt','B15',["¿Cómo podría la sal","La historia empieza","Al gastarlas,","En el mar pasa","Hoy, un litro","En Chile se aprovecha","Ahora, el giro:","Te dejo una pregunta:","Cada ola trae"]),
 'm7': ('textos_videos_media_v7.txt','M07',["Durante décadas,","La respuesta tardó","Allí hicieron una","¿Por qué? Muchos metales","Y había más:","Era uno de los mejores","Ahora, el giro:","Te dejo una pregunta:","El Titanic no se hundió"]),
 'm8': ('textos_videos_media_v7.txt','M08',["Y encuentra algo","¿Casualidad? Un año","Nuestra intuición nos","Contemos las parejas.","Hay una forma más","Por lo tanto,","Ahora, el giro:","Y esta paradoja","Te dejo una pregunta:","La intuición es rápida."]),
 'm9': ('textos_videos_media_v7.txt','M09',["Tiene un teléfono","El 14 de septiembre,","¿Cómo puede alguien","Los registros mostraron","A ese reloj","Entonces, ¿por qué Siffre","Décadas después,","Ahora, el giro:","Te dejo una pregunta:","Siffre bajó a una"]),
 'p7': ('textos_paes_v2.txt','P07',["Después anotó","¿Por qué olvidamos","Ebbinghaus vio","Pero descubrió algo","De ahí nace","Y la forma de repasar","Ahora, el giro:","Para la PAES,","Te dejo una pregunta:","No se trata de estudiar"]),
 'p8': ('textos_paes_v2.txt','P08',["¿Cómo se decide","No postulas con","Cada carrera decide","Lo interesante es","Después viene la","Ahora, el giro:","Antes de postular,","Te dejo una pregunta:","Tu puntaje abre"]),
 'p9': ('textos_paes_v2.txt','P09',["Playfair tuvo una idea.","Desde entonces,","Antes de mirar","Después, revisa dónde","Fíjate también","Y cuidado con","Ahora, el giro:","Una buena costumbre:","Te dejo una pregunta:","Un gráfico se mira"]),
}
for c in sys.argv[1:]:
    f, lab, st = D[c]
    auto(c, f'{c}.wav', script_of(f, lab), st, min_seg=.36)
    tl = json.load(open(f'tl_{c}.json')); sc = tl['scenes']
    out = [f'== {c} total {tl["total"]}']
    for s in tl['subs']:
        i = max(k for k in range(len(sc)) if sc[k]['t0'] <= s['s']); out.append(f"S{i} +{s['s']-sc[i]['t0']:5.1f} {s['text'][:70]}")
    out.append('dur ' + str([round(s['t1']-s['t0'],1) for s in sc]))
    open(f'tlinfo_{c}.txt','w').write('\n'.join(out))
