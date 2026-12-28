"use strict";
/* La Jaula · contenido: eventos, prensa, origen y nombres (todo inventado). */
JA.NOM=['Bruno','Mateo','Lautaro','Santiago','Emiliano','Kevin','Joaquín','Diego','Franco','Yair','Ramiro','Tadeo','Lucca','Gael','Ian','Maximiliano','Vinícius','Caio','Enzo','Nicolás','Julián','Axel','Cristóbal','Damián','Elías','Facundo','Gonzalo','Hernán','Isaac','Jorge'];
JA.APE=['Aguirre','Barrios','Cardoso','Delgado','Esquivel','Figueroa','Gallardo','Herrera','Ibarra','Juárez','Ledesma','Montes','Navarro','Olvera','Paredes','Quiroga','Rentería','Sosa','Tapia','Urrutia','Valdés','Zamora','Bastos','Ferraz','Oliveira','Brooks','Carter','Molina','Villalba','Coronel'];
/* rivales fijos: nombre, apodo, especialidad (posición), frase */
JA.RIVALES=[['Dante Uribe','El Cuchillo','EXT','No pide el balón: lo arranca.'],['Renzo Paz','Zorro','MED','Sonríe mientras te lee la jugada.'],['Thiago Moura','Relámpago','DEL','Corre como si le debieran algo.'],['Iker Salvatierra','El Muro','DFC','Lleva un cuaderno con tus manías.'],['Caleb Stone','Iceman','POR','Nunca celebra. Nunca.'],['Nahuel Ferreyra','Fiera','MCD','Muerde primero y pregunta después.']];
/* eventos: 'texto|opción>efectos|opción>efectos' · efectos: eN ego, qN química, fN fatiga, pN arma, mN fama, dN técnico, a atributo, t rasgo temporal (+probabilidad un partido) */
JA.EV={};
JA.EV.conv=`{r} dice en el comedor que no vas a durar.|Responderle en la cancha>e6,t3|Sentarte con él>q8|Ignorarlo>q-6,f-5
{r} te pide ayuda para entrenar de noche.|Ir con él>q8,f12,p8|Dejarlo para mañana>q3,f-3|No: es competencia>e5,q-6
Se acaba el agua caliente y hay fila.|Ceder tu turno>q6,e-3|Colarte>e6,q-6|Ducha fría>a temple,f3
{r} no puede dormir y quiere platicar.|Escucharlo>q8,f5|Un consejo rápido>q3,e2|Dormir>f-10,q-6
Carta de casa: te extrañan.|Contestarla>a temple,f-6|Guardarla para después>e3,f2|Contársela a {r}>q8,e-2
Reto de penales por el postre.|Apostar doble>e7,a tiro|Jugar normal>q4,a temple|Pasar>f-6,e-2
{r} te gana la máquina en el gimnasio.|Retarlo ahí mismo>e6,f8,p6|Compartirla>q8,a potencia|Irte a video>a vision,q-3
Día libre en la ciudad.|Salir con {r}>q10,f-10|Quedarte entrenando>f10,p10,e3|Dormir todo el día>f-20,q-3
{r} cocina algo de su país a escondidas.|Probarlo>q8,f-4|Vigilar la puerta>q6,a vision|Reportarlo>d6,q-10
Noche de videojuegos en el cuarto.|Jugar hasta tarde>q9,f8|Una partida y a dormir>q4,f-4|Estudiar mientras juegan>a vision,q-4
{r} te enseña su truco favorito.|Aprenderlo>p12,q5|Enseñarle el tuyo>q9,p4|Decirle que ya lo sabes>e6,q-8
Alguien escondió tus botines.|Reírte y buscarlos>q6|Exigir que aparezcan>e7,q-6|Entrenar descalzo>a control,f6
Te toca limpiar el vestidor con {r}.|Hacerlo bien juntos>q9,f4|Dividirse el trabajo>q3|Escaparte>f-5,q-9,d-4
El cocinero te guarda ración doble.|Compartirla>q8|Comértela>f-8,e3|Pedirle que siga así>f-6,m2
{r} llora en las escaleras.|Quedarte en silencio a su lado>q10|Decirle que espabile>e4,q-5,t2|Avisar al psicólogo>d4,q3
Apuesta de dominadas en el pasillo.|Ir por el récord>e6,a control,f6|Contar las de {r}>q7|No entrar>f-5
El cuarto huele a calcetín. Guerra declarada.|Organizar turnos de limpieza>q7,d3|Tirar los de {r} por la ventana>e5,q-7|Dormir en el pasillo>f5,a temple
{r} quiere ver los videos de sus errores contigo.|Ayudarlo>q9,a vision,f4|Ser brutalmente honesto>e5,q-2,d3|Otro día>f-4,q-3
Torneo de ping pong del edificio.|Jugar a muerte>e6,f6,a temple|Jugar relajado>q6,f-3|Ser árbitro>q4,d3
Te piden posar para la foto oficial.|Poner tu celebración>m9,e4|Foto seria>a temple,d3|Meter a {r} en la foto>q8,m3
{r} te reta a definir a oscuras.|Aceptar>p14,f8|Apostar la cena>e7,p6,q-3|Negarte>q-4,f-4
Un juvenil nuevo no entiende las reglas.|Explicárselas>q6,d5|Dejar que aprenda solo>e4|Presentarlo a {r}>q9
Corte de luz en toda La Jaula.|Contar historias>q10|Salir a entrenar con linternas>p10,f8,e3|Dormir temprano>f-14
{r} y {r2} se pelean por el balón.|Separarlos>q6,d6|Apoyar a {r}>q11,e2|Mirar cómo acaba>e5,q-4
Encuentras una libreta con tus manías anotadas.|Devolverla sin leer>q9|Leerla toda>a vision,q-6|Cambiar tus manías>a regate,e4
Hay una fila para el masajista.|Esperar>f-18|Cederle tu lugar a {r}>q10,f4|Saltártela>f-18,q-8,d-3
Reto de quién aguanta más en hielo.|Aguantar de más>e7,a temple,f-6|Salir a tiempo>f-10|Animar a {r}>q7,f-5
{r} te pide prestados unos botines.|Dárselos>q11,e-2|Cambiarlos por video>q4,a vision|Ni loco>e4,q-7
Cumpleaños de {r}.|Organizarle algo>q14,f5|Felicitarlo>q5|Olvidarlo>q-10,e2
Tiro de esquina con la pelota de calcetines.|Jugar>q6,f2|Inventar una jugada>a vision,p6|Pedir silencio>f-8,q-5
El director observa el comedor.|Sentarte solo y concentrado>d5,e3,q-3|Reír con todos>q7|Preguntarle algo>d8,a vision
{r} te cuenta que piensa rendirse.|Convencerlo>q14,f6|Respetar su decisión>q4,a temple|Uno menos>e8,q-12
Ensayo de himno para la transmisión.|Cantar a todo pulmón>m6,q5|Mover los labios>f-4|Dirigir al coro>e5,m5,q3
Te despiertan los golpes de balón a las cinco.|Unirte>p12,f12,e3|Pedir silencio>q-4,f-6|Tapones y a dormir>f-12
{r} propone entrenar penales con ruido.|Hacer ruido tú>q8,a temple|Patear tú>a temple,a tiro,f6|Pasar>f-6
Encuesta interna: ¿quién debuta primero?|Votar por ti>e8,q-4|Votar por {r}>q12,e-3|No votar>a temple
Hay una sola toalla seca.|Sorteo>q5|Quedártela>e3,q-5,f-3|Partirla en dos>q9,d3
{r} te imita celebrando.|Hacer el baile juntos>q10,m4|Imitarlo peor>q5,e4|Ponerte serio>e3,q-6
Último balón del día en el campo común.|Tres contra tres>q8,f8,p6|Tiros libres solo>a tiro,f6|Guardarlo para mañana>f-8,d3
Se filtra la lista de la siguiente fase.|No mirarla>a temple,f-4|Leerla en voz alta>e5,q4,d-4|Contársela solo a {r}>q11
{r} te pregunta qué harías sin fútbol.|Contestar en serio>q10,a temple|Bromear>q6,f-4|«No existe eso»>e8`;
JA.EV.rival=`{r} publica que tu gol fue suerte.|Contestarle en la red>m8,e6,q-6|Repetirlo en el entrenamiento>p10,e4,f5|No darle cuerda>a temple
{r} pide marcarte en la práctica.|Aceptar el duelo>e8,f8,p8|Pedir ser su compañero>q9|Esquivarlo>e-6,f-5
{r} supera tu marca en el circuito.|Romper la suya hoy>e7,f12,a velocidad|Felicitarlo>q8,e-2|Estudiar cómo lo hizo>a vision
En la cena, {r} ocupa tu silla.|Sacarlo>e8,q-9|Sentarte enfrente y mirarlo>e5,a temple|Compartir mesa>q8
{r} te ofrece un pacto para subir juntos.|Sellarlo>q14,e-3|Con condiciones>q6,d3|Rechazarlo>e9,q-8
El video del día compara tus goles con los de {r}.|Verlo completo>a vision,e3|Salirte de la sala>e-4,f-4|Comentar en voz alta>e6,m5,q-5
{r} falla y todos se ríen.|Defenderlo>q13,e-2|Reírte también>q-10,e4|Practicar con él después>q11,f7
{r} copia tu movimiento.|Inventar uno nuevo>p16,f6|Decírselo en la cara>e7,q-7|Tomarlo como halago>q6,a temple
El técnico solo puede llevar a uno: tú o {r}.|«Yo»>e10,d4,q-10|«El que esté mejor»>d6,q4|Proponer una prueba>f10,d8,e4
{r} llega lesionado y oculta el dolor.|Guardar el secreto>q12,d-5|Avisar al médico>d6,q-8|Convencerlo de avisar>q8,d5
{r} te provoca antes de dormir.|Contestar>e7,f6,q-6|Ponerte audífonos>f-8,a temple|Reírte>q7
Coinciden solos en el campo a medianoche.|Uno contra uno>p14,e6,f10|Hablar>q14,f4|Irte>e-4,f-8
{r} presume su nueva posición en el ranking.|«Disfrútala»>e8,t3|Preguntarle cómo subió>a vision,q5|Cambiar de tema>q2,f-4
La prensa quiere una foto tuya contra {r}.|Posar cara a cara>m12,e6,q-4|Dar la mano>m6,q6|No aparecer>a temple,d3
{r} te deja un balón en la cama con una fecha.|Aceptar la cita>e9,t4,f6|Devolvérselo firmado>q6,m4|Ignorarlo>f-6,q-4
{r} le pregunta al técnico por tus debilidades.|Preguntar por las suyas>a vision,d3|Trabajar las tuyas>a control,f8|Enfrentarlo>e6,q-8
Empatan en la tabla interna.|Desempate ya>f10,e8,p8|Compartir el puesto>q8,e-3|Que lo decida el partido>d5,a temple
{r} te pasa un dato del próximo rival.|Confiar>q9,t4|Verificarlo>a vision,f4|Sospechar>q-9,e4
{r} rompe tu récord de atajadas y pases.|Volver a entrenar>f12,p14|Aplaudir>q9|Cuestionar el conteo>e5,q-8,d-3
Te toca cuarto con {r}.|Poner reglas>d3,q2|Hacer las paces>q14,e-3|Guerra de música>e5,f6,q-6
{r} habla de ti como «el suplente».|Demostrarlo mañana>e8,t4|Pedirle respeto>q4,e3|Usarlo de fondo de pantalla>a temple,e5
{r} te ofrece su cinta de capitán en la práctica.|Aceptarla>e6,d6|Que la siga llevando él>q10|Proponer turnarla>q7,d3
{r} te confiesa que te estudia.|«Yo a ti también»>q9,e5|Cambiar tu rutina>a regate,f5|Pedirle sus notas>a vision,q4
Gritos: {r} dice que no pasas la pelota.|Admitirlo>q11,e-5|Defender tu juego>e8,q-6|Demostrarle en práctica>q6,f7,p6
{r} se queda fuera una jornada y te pide apuntes.|Dárselos>q12,a vision|Dárselos incompletos>e4,q-5|Que vea el video>f-3,q-6
Un ojeador pregunta por {r} delante de ti.|Hablar bien de él>q11,d4,e-3|Hablar de ti>e8,m6,q-6|Callar>a temple
{r} te reta: sin celebrar durante un mes.|Aceptar>a temple,a temple|Celebrar el doble>m9,e7|Cambiar el reto>q7,e3
Coinciden en el baño: «uno de los dos no debuta».|«No seré yo»>e9,t3|«Que sean los dos»>q10,e-2|Salir sin mirar>f-4,a temple
{r} te pide que le pongas un centro extra.|Cien centros>q12,f12,p8|Veinte y ya>q6,f4|Que lo practique solo>e3,q-7
{r} gana el premio de la semana.|Aplaudir de pie>q10|Mirar el trofeo en silencio>e7,t2|Decir que era tuyo>e8,q-10,d-4`;
JA.EV.presion=`El ticker muestra tu nombre en rojo.|Entrenar el doble>f15,p16,e3|Respirar y dormir>f-15,a temple|Hablar con {r}>q10,e-3
El director te llama a su oficina.|Escuchar>d8,a vision|Pedir más minutos>e8,d-4,t3|Aceptar el castigo extra>f10,d6,a resistencia
Cortan a tres juveniles frente a ti.|Despedirlos>q8,e-4|No mirar>e5,a temple|Prometer que no serás tú>e9,t3
Te cambian de cuarto según el ranking.|Ayudar a los de abajo>q9,d3|Disfrutar tu cama>f-10,e4|Exigir más>e8,d-5
Menos comida para los últimos del ranking.|Compartir la tuya>q10,f5|Comer callado>f-6|Protestar>e7,m5,d-6
Te tiemblan las piernas antes de la evaluación.|Contárselo a {r}>q10,a temple|Rutina en silencio>a temple,f-5|Gritar en el vestidor>e9,q-3
El marcador interno te baja de grupo.|Aceptarlo y trabajar>d6,a control,f8|Retar al que subió>e9,f8|Bajar los brazos un día>f-18,e-6
La transmisión muestra tu peor jugada.|Verla diez veces>a vision,f5|Apagar la pantalla>e-3,f-6|Reírte en cámara>m10,q5
Un preparador dice que ya tocaste techo.|Demostrarle que no>f14,p18,e5|Preguntar qué cambiar>d7,a vision|Ignorarlo>e6
Sueñas que te quedas fuera.|Levantarte a entrenar>f10,p12|Escribirlo>a temple,f-4|Despertar a {r}>q8,f4
Aviso: la próxima eliminación es doble.|Concentrarte solo en ti>e8,q-5,t3|Armar plan con {r}>q11,d3|Descansar de todo>f-16
Los de arriba no te saludan.|Saludar igual>a temple,q3|Sentarte en su mesa>e9,m5,q-4|Juntarte con los de abajo>q12,e-4
El técnico te grita delante de todos.|Asumirlo>d8,a temple|Contestarle>e10,d-10,q4|Pedir hablar luego>d5,a vision
Te ofrecen salir de La Jaula con dinero de un patrocinador pequeño.|Rechazarlo>e10,a temple|Guardar la tarjeta>f-8,m4|Contárselo al director>d9,m3
Pierdes seguidores en una noche.|Publicar tu entrenamiento>m10,f5|No mirar el teléfono>a temple,f-5|Responder a todos>m6,f10,e3
Te asignan el turno de las seis de la mañana.|Llegar antes>d9,f10,a resistencia|Llegar justo>f4|Quejarte>e4,d-7
{r} sube y tú no.|Alegrarte por él>q12,e-4|Entrenar con rabia>p15,f12,e6|Pedir explicación>d4,a vision
El psicólogo te pregunta cómo estás.|Hablar de verdad>a temple,f-10,e-3|«Perfecto»>e5|Preguntar cómo ayudar a {r}>q9,d4
Cuenta regresiva en las pantallas.|Mirarla de frente>e7,a temple|Cubrirla con una toalla>f-6,q5|Apostar con {r}>q7,e5
La cama de al lado quedó vacía.|Guardar su camiseta>q4,a temple|Ocupar su casillero>e7|Invitar a otro solitario>q10,d4
Te bajan las horas de video.|Pedirlas prestadas a {r}>q6,a vision|Improvisar>a regate,e4|Reclamar>d-4,a vision,e3
Un rumor: te van a cambiar de posición.|Adaptarte>a pase,d7|Negarte>e10,d-8|Preguntar primero>d4,a vision
El ranking te deja a un puesto del corte.|Jugar sin mirar>a temple,t3|Calcular cada punto>a vision,f6|Ir por todo>e10,f8,t4
Te piden elegir a quién expulsar en un simulacro.|Negarte>q10,d-4,e3|Elegir al peor>d5,q-8|Ofrecerte tú>q14,e-6,m6
Llega la noche antes del corte.|Dormir>f-20|Repasar jugadas>a vision,p8|Vigilar con {r}>q12,f6`;
JA.EV.prensa=`La transmisión quiere una entrevista.|«Voy a ser el mejor»>e8,m10|Hablar del equipo>q6,m4|No salir>f-8,a temple
Un video tuyo se hace viral.|Aprovecharlo>m12,e5|Reírte con todos>q7,m5|Apagar el teléfono>a temple,f-5
Te preguntan por {r} en vivo.|«¿Quién?»>e8,m10,q-10|Elogiarlo>q10,m4|Contestar con una broma>m7,q3
Una marca de botines te escribe.|Posar ya>m11,f5,e3|Esperar a debutar>a temple,d5|Pedir un par para {r}>q11,m5
Un periodista insinúa que tienes mal carácter.|Darle la razón>e8,m8|Desmentir con calma>a temple,m4|Ignorarlo>f-4,d3
La afición te pone un apodo nuevo.|Adoptarlo>m10,e4|Quedarte con el tuyo>e6,a temple|Que lo elija {r}>q9,m5
Te graban discutiendo con {r}.|Publicar un abrazo>q9,m7|Explicar tu versión>m9,q-5,e4|Silencio>a temple,d4
Directo desde tu cuarto.|Mostrar tu rutina>m10,f3|Invitar a {r}>q10,m8|Contestar retos>m12,f8,e5
Un exjugador famoso critica tu estilo.|Contestarle>m12,e9,d-4|Pedirle un consejo>a vision,m5|Demostrarlo jugando>t4,e4
Te piden predecir el marcador.|Goleada>e9,m8|Partido duro>m3,d4|No opinar>a temple
Piden fotos tuyas a la salida.|Firmar todas>m10,f8|Solo a los niños>m6,q4,f3|Salir por atrás>f-6,e3
Tu pueblo cuelga una manta con tu cara.|Mandar un video>m9,a temple|Pensar en ellos en la cancha>t4,e4|Que no te distraiga>e6,f-4
La encuesta te da como el más sobrevalorado.|Guardar la captura>e8,t4|Bromear sobre ello>m9,q5|Dejar las redes>f-10,a temple
Te ofrecen un documental.|Aceptar>m15,f10,e5|Solo si sale el cuarto entero>q12,m9,f8|Ahora no>d6,f-5
Declaración tuya sacada de contexto.|Aclararla>m4,d4|Sostenerla>e9,m10,q-5|Que hable el director>d7,f-3`;
JA.EV.vida=`Sientes una molestia en la pierna.|Avisar al médico>f-18,e-3|Aguantar>e5,f10,t-3|Vendarte y entrenar suave>f-6,a resistencia
Llamada de casa: alguien está enfermo.|Hablar toda la noche>a temple,f8|Jugar por ellos>e8,t4|Contárselo a {r}>q11,f-3
Fiebre leve antes del entrenamiento.|Reposar>f-20,d-2|Entrenar igual>f14,e5,d4|Avisar y ver video>f-12,a vision
Tu familia manda un paquete.|Compartirlo>q12|Guardarlo>f-10,a temple|Regalar algo a {r}>q9,e-2
Golpe en el tobillo en un choque.|Hielo y reposo>f-16|Seguir>e6,f12,t-4|Pedir revisión>f-10,d4
Te ofrecen un masaje extra.|Tomarlo>f-22|Cederlo a {r}>q11|Cambiarlo por cancha>p10,f8
Tu hermano pregunta si de verdad vas a lograrlo.|«Sí»>e10,a temple|«No lo sé»>a temple,e-5,q4|Prometerle tu camiseta>e6,t3
Calambres a media noche.|Estirar>f-10,a resistencia|Despertar al médico>f-16,d3|Aguantar en silencio>a temple,f6
El parte médico recomienda bajar cargas.|Obedecer>f-25,d5|Bajar a medias>f-10,p6|Ocultarlo>e7,f10,d-8
Nace tu sobrina el día del partido.|Dedicarle el gol>e8,t4|Videollamada corta>f-8,a temple|Celebrar con el cuarto>q10,f4`;
/* eventos de la vida profesional */
JA.EV.pro=`El capitán te pide que organices la cena del plantel.|Organizarla>q10,f4,d3|Ir y ya>q4|No ir>f-10,q-8
El técnico te pide jugar fuera de tu posición.|Aceptar>d10,a vision|Negarte>e9,d-10|Aceptar si es temporal>d4,a pase
Un juvenil del club te pide consejo.|Adoptarlo>q9,d5,m4|Un par de frases>q3|Que aprenda como tú>e6
Tu rival de puesto se lesiona.|Visitarlo>q10,d4|Aprovechar y entrenar>p14,f10,e4|Publicar ánimo>m7
Rumor de fichaje por un grande.|Desmentir>d8,q5|No decir nada>e6,m8|Coquetear con la idea>m12,d-9,e8
La afición te canta por primera vez.|Acercarte a la grada>m10,a temple|Saludar de lejos>m5|Meterte al vestidor>e4,d3
Cena benéfica en la ciudad.|Asistir>m12,f6|Donar sin ir>m8,d3|Descansar>f-14
Discusión fuerte en el vestidor.|Poner calma>q10,d6,e-3|Tomar partido>e8,q-6|Salir>f-6,q-4
Te ofrecen el brazalete mientras el capitán está lesionado.|Aceptarlo>d9,q4,e5|Compartirlo con un veterano>q10,d4|Rechazarlo>a temple,d-3
La afición rival corea tu nombre para burlarse.|Contestar en la cancha>e7,a temple|Ignorarlos>a temple,q3|Hacerles un gesto>m10,d-7,e8
El preparador te propone un plan para alargar tu carrera.|Seguirlo al pie>a resistencia,f-6|A tu manera>e5,a potencia|No hace falta>e7,f8
Un compañero filtra cosas del vestidor.|Hablarlo de frente>q7,d5|Contárselo al técnico>d8,q-7|Dejarlo pasar>e-3,f-4
Te invitan a un programa la víspera del partido.|Ir>m14,f10,d-6|Grabarlo otro día>m6,d3|Decir que no>d6,f-6
El club cambia de sistema y tu sitio peligra.|Aprender el nuevo rol>d9,a vision|Pedir explicaciones>e8,d-5|Entrenar el doble>p16,f14
Un niño te espera dos horas bajo la lluvia.|Bajar a saludarlo>m9,e-3,a temple|Mandarle una camiseta>m6|Seguir de largo>f-5,m-4
Segunda derrota seguida y todos callan.|Hablar tú>q8,d5,e4|Trabajar en silencio>a temple,p10|Señalar el error>e9,q-9,d-4`;
/* rueda de prensa: pregunta|respuesta>efectos x3 */
JA.PRENSA=['¿Esto te lo ganaste solo?|«Sí, y habrá más»>e9,m10,q-6|«Sin mi equipo no hay nada»>q9,m3,e-3|«Pregúntenle al marcador»>e4,m6,q-2',
 '¿Qué le dices a tus rivales?|«Que se preparen»>e8,m9,q-5|«Que los respeto»>q8,m2|«Nada todavía»>a temple,m3',
 '¿Sentiste la presión?|«La presión soy yo»>e10,m10,q-6|«Mucha, y la usamos»>q7,m5|«Solo quiero descansar»>f-10,e-3',
 '¿Te ves en un grande?|«Me veo mandando en uno»>e9,m11,d-4|«Primero termino aquí»>d7,q5,m2|«Que hable mi agente»>m8,q-4,e3',
 'El gol, ¿ensayado?|«Puro instinto»>e8,m8|«Lo trabajamos todos»>q10,m3|«Secreto del cuarto»>q5,m7'];
/* parse */
JA.leerEv=s=>s.split('\n').map(l=>{const [t,...o]=l.split('|');return {t,o:o.map(x=>x.split('>'))};});
JA.EVENTOS={};for(const k in JA.EV)JA.EVENTOS[k]=JA.leerEv(JA.EV[k]);
