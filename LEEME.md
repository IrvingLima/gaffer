# Gaffer — Modo Carrera (v10.2)

Abre **`index.html`** con doble clic en cualquier navegador (también en móvil). Se guarda solo en tu dispositivo (IndexedDB), **se instala como app (PWA) y abre sin conexión** (tras la primera visita) y no tiene anuncios ni pagos. Hay **6 ranuras por modo** (entrenador y La Jaula) para llevar partidas simultáneas.

## Novedades de la 10.2
- **Dinero del dueño (`js/v18-dinero.js`):** si el club es tuyo, tú decides a dónde va cada euro. «Mover dinero» pasa la cantidad exacta que quieras entre tus ahorros, la caja y fichajes, y enseña cómo quedaría antes de confirmar.
- **Límite de sueldos:** lo pones tú con una barra, hasta lo que la caja aguanta un año. Avisa de cuánto duraría la caja.
- Nadie mueve tu caja sin ti: ni a mitad de curso ni al acabar la temporada.

## Novedades de la 10.1
- **Captación:** fichar chicos ya no congela el juego en partidas largas. La partida se guarda comprimida y por trozos (`pack:'gz'`; al salir de la app, `pack:'part'`). Con la cantera llena, el botón lleva a hacer sitio.
- **Portada:** muestra el mismo escudo que se ve dentro del juego, también al abrir en frío y con clubes renombrados.
- **Actualizaciones:** la portada y Ajustes enseñan la versión; si hay una nueva, sale el botón para actualizar.
- El nivel del rival juvenil ya no cambia al repintar la pantalla.

## Novedades de la 10.0
- **Sin bloqueos (`js/v17-estable.js`):** la partida ya no se copia entera tras cada toque, sino cuando dejas de tocar o sales. Si algo falla, la ventana se cierra y el juego sigue; el fallo queda anotado en Ajustes → Informe de fallos. Recupera los toques que se pierden al cerrar el teclado.
- **Nombre del club:** se guarda tal como lo escribes y conserva escudo (también en la portada), historial, logros y títulos.
- **Premios (`js/v17-historia.js`), Liga → Premios:** mejor jugador, goleador, asistente, portero, joven y once ideal en todas las ligas; jugador del mes en la tuya; carrera en vivo.
- **Historial de cada jugador:** pestaña en su ficha con valor de mercado, palmarés, temporadas por club y traspasos.
- **Club (`js/v17-club.js`):** nuevo Despacho, Staff plegado, movimientos por mes, quién cobra más y pestaña Dueño.
- **Fin de temporada:** pantalla nueva, que se puede volver a ver en Mi carrera → Historial.
- Imágenes opcionales en `recursos/premios/`: `mvp`, `goleador`, `asistente`, `guante`, `once` y `mes` (.webp, añadidas a `js/recursos.js`).

## Novedades de la 9.5 (La Jaula)
- **Aprende a jugar (`js/lj-escuela.js`):** once lecciones cortas en el campo, sin reloj: correr, regatear, pasar, pedir, tirar, defender y parar. Se abren al empezar, antes de la primera jugada y desde «Cómo se juega».
- **Botones en el campo:** PASAR/PEDIR, TIRAR (mantener y soltar) y ENTRADA. Los gestos de antes siguen funcionando.
- **Campo más claro:** tú en amarillo, compañeros en blanco, rivales en cuadrados rojos, portería rotulada y calidad del tiro.
- Una frase de guía durante la jugada y, si sale mal, el motivo. Ritmo tranquilo, normal o rápido.
- Corregido: con trazos rápidos el jugador se quedaba parado a mitad de la ruta.
- «Cómo se juega» explica todo el camino de La Jaula y marca dónde estás.

## Novedades de la 9.4
- **Economía de todos los clubes (`js/v16-economia.js`):** cada club ingresa según su nivel, su división y su puesto, no según lo que gasta. Los sueldos nuevos tienen que caber en los ingresos y se guarda una reserva antes de fichar. Los grandes pueden pagar a plazos.
- Un club que va justo rebaja sueldos altos, no renueva a quien le sobra y pone jugadores en venta; si nadie los compra, rescinde. Si llega a números rojos, refinancia a tres años y tiene que vender. Los ricos invierten lo que les sobra en el estadio.
- La ficha de cada club enseña sus cuentas y a quién vende. En Club → Finanzas está **Cuentas de tu liga**.
- Las partidas guardadas se ponen al día solas.

## Novedades de la 9.3
- **9.3.1 (`js/v15-titulos.js`):** logros, trofeos, celebraciones e historial llevan la división en la que se ganaron, no la que tiene el club tras ascender. Hay un logro de campeón y de ascenso por división. En ligas con Liguilla el campeón es quien la gana, no el líder de la tabla. Las ligas cerradas ya no anotan ascensos ni descensos. El resumen de temporada muestra los ascensos de tu división. Las partidas guardadas se corrigen solas.
- **Plan individual (`js/morale.js`):** los jugadores con plan llevan una marca en tarjetas y tabla, y la plantilla muestra quién ocupa las 5 plazas. Con todas llenas se puede pasar una plaza desde la ficha de cualquier jugador. Avisa cuando el plan no sirve (mayor de 29 o en su techo) y ya no aparece en la cantera, donde no hacía nada.

## Novedades de la 9.2
- **9.2.1:** el ojeador trae solo chicos nacidos en el país del encargo; antes se colaban extranjeros de sus clubes. Los informes de región llevan el nombre de la región, y con el mercado cerrado solo salen chicos que puedes fichar.
- **Ojeo para la cantera (`js/v14-ojeo.js`):** los ojeadores buscan chicos de 15 a 18 años. Encuentran chavales sin club en cada país, además de juveniles de otros clubes que vendrían. Los informes comparan con tu cantera y se fichan directo. El Ojeo pasa a Equipo, junto a Cantera; para el primer equipo está Mercado.
- El plan intensivo y los viajes de los ojeadores cuestan según el tamaño del club; antes eran €10k y hasta €6k fijos por semana.
- Un joven libre de 18 años o menos ya puede ir a la cantera.

## Novedades de la 9.1
- **9.1.1:** en 2ª, 3ª y 4ª división el centro médico de inicio restaba recuperación solo a tu club; el equipo acababa la temporada agotado. Las instalaciones se comparan ahora con lo normal de cada división.
Auditoría general (`js/v13-ajustes.js`):
- **Mercado:** los clubes endeudados ya no fichan sin fin; antes algunos grandes pasaban de €300M en rojo.
- **Estadísticas:** al cambiar de país el jugador empieza de cero, así que ya no salen temporadas de más de 100 partidos.
- **Presupuesto:** si te sobra mucho dinero de un año a otro, la directiva pone menos; lo ahorrado no se toca.
- **Sueldos:** se quitó el tope único de €650k; las estrellas piden según su nivel.
- **Comprar clubes:** baja la prima por el control (60 % en los más grandes, antes 100 %).
- **Sin club:** la ficha de jugador ya no enseña botones que no hacían nada.
- **La Jaula:** los partidos de selección muestran los países, la frase del rival se lee completa, ordinales correctos y todo el texto en «ustedes».

## Novedades de la 9.0
- **9.0.2:** la ficha de jugador y las demás ventanas anchas vuelven a verse bien (una regla `.wide` de botones las rompía). Tablas nuevas en Equipo (`js/v13-equipo.js`).
- **Portada nueva (`js/v12-inicio.js`):** 6 ranuras para entrenador y 6 para La Jaula, con el escudo de cada partida.
- **Inicio de carrera por pasos:** nacionalidad, nombre, apellido y edad; liga; club con sus objetivos y finanzas reales; y firma del contrato con animación. La edad y el país influyen en tu reputación.
- **Mundo más grande (`js/data6.js`, `js/names2.js`, `js/v12-mundo.js`):** 18 países nuevos con 2 divisiones y 456 clubes. Los 2.000 clubes tienen escudo, y las 41 ligas emblema y trofeo; si faltara uno, sale con iniciales y colores. Las partidas anteriores reciben los países nuevos al abrirlas.
- **Dinero del entrenador (`js/v12-dt.js`):** sueldo y primas que se ahorran, acciones de clubes y compra del 51 %. Con un club en propiedad se abre la gestión: cuentas, política de fichajes, entradas, obras, entrenador e imprevistos de despacho. Hasta 3 clubes, uno por país.
- **Escuelas y cantera (`js/v12-cantera.js`):** escuelas en ciudades, semillero de 12 a 16 años que se va conociendo poco a poco, becas, torneos juveniles, soplos y métodos de trabajo de los ojeadores.
- **La Jaula:** nombres acordes al país elegido y apodo que te ponen los compañeros según cómo juegas (`js/lj-apodo.js`).

## Novedades de la 8.0
- **La Jaula, rehecha desde cero:** cada ocasión se juega con el dedo en el campo (correr, pasar, apuntar, defender, parar), historia en actos con 17 personajes propios, 21 armas, 29 fórmulas por descubrir, liga de celdas, La Torre, academias y carrera profesional hasta la retirada. Archivos `js/lj-*.js` y `css/lj.css`. Las partidas anteriores se convierten solas y la original no se borra.
- **Mercado (`js/v11-mercado.js`):** los clubes grandes buscan refuerzos en todas las ligas, el precio baja según los meses de contrato, se puede fichar ya a quien acaba contrato, cesiones de tus jugadores con opción de compra, y negociaciones que se retoman donde quedaron. Se quitó la prueba de una semana.
- **Club y carrera (`js/v11-club.js`):** habilidades que se desarrollan, staff que renueva, sube de nivel y se repone, objetivos según el club y su momento, ofertas para dirigir e historial separado por club.
- **Vistas (`js/v11-vistas.js`):** filtros nuevos sin recomendaciones y 84 logros con rareza.
- **Imágenes:** 178 ilustraciones en `recursos/` (personajes, viñetas, premios, trofeos, emblemas de liga y logros), listadas en `js/recursos.js`. Si una falta, se usa el icono.

## Novedades de la 7.52
- Agentes libres: se quitó el bloque "Te mejoran hoy"; la lista empieza arriba.

## Novedades de la 7.51
- Corrección: los desplegables se cerraban solos al tocarlos y un toque en cualquier hueco devolvía la pantalla arriba. Lo que abres se mantiene abierto al actualizarse la pantalla.

## Novedades de la 7.50
- **Economía de modo carrera:** curva de precios nueva, caja del club separada del presupuesto de fichajes, reparto de la directiva en invierno y al empezar temporada, y valor de plantilla por temporada (`js/v9-mercado.js`).
- **Fichajes:** interés real del jugador, cláusulas de rescisión, papel prometido (y reclamado si no se cumple), libres que bajan sus pretensiones con los días y pruebas de una semana. Pantallas nuevas en `js/v9-vistas.js`.
- **Cantera y staff:** hornadas con talento diferencial, generación dorada y comparación directa con tu staff.
- **Habilidades:** 54 estilos por posición en Gaffer (con estilo insignia desde 82) y 119 en La Jaula, 43 de ellas exclusivas de una posición.
- **La Jaula:** motor de duelos (`js/jaula-duelo.js`), pantallas (`js/jaula-campo.js`), sueño y capítulos (`js/jaula-historia.js`), uno contra uno, La Torre y un rival para toda la carrera.

## Qué incluye
- **41 países con liga (128 divisiones, 2.000 clubes, ~50.000 jugadores) y más naciones para ojear.** Europa (España, Inglaterra, Alemania, Italia, Francia, Portugal, Rusia, Países Bajos, Turquía, Bélgica, Escocia, Austria, Suiza, Dinamarca, Polonia, Grecia) y América con temporada de año natural (Brasil, Argentina, México, EE. UU.). Los países de siempre tienen 4 divisiones y los añadidos en la 9.0 tienen 2; copa nacional, ventanas de fichajes de fechas reales y, los europeos, plazas continentales.
- **Temporada por país:** los países de año natural cierran su liga en diciembre y arrancan en su pretemporada; el 30 de junio solo cambian contratos y cantera. Las carreras empiezan siempre al principio de la temporada de tu liga.
- **Mercado mundial estilo FIFA:** buscas en todas las ligas, filtras por posición concreta, liga, nacionalidad, edad, nivel, potencial y precio, ordenas por calidad/precio, margen de crecimiento, salario… y ofertas por **cualquier** jugador. Atajos: «Alcanzables ahora», «Promesas baratas», «Fin de contrato», «Veteranos útiles». Indica si el precio y el salario te entran. **Pre-contrato** gratis desde enero a quien acaba contrato en junio.
- **Negociación en dos fases** (club y agente) con contraofertas, cláusulas, rivales que pujan, cesión con opción, **analista A–F** y **medidor del límite salarial** que se mueve con el deslizador.
- **Dificultad** al empezar (Relajado / Equilibrado / Exigente): presupuesto, margen salarial, precios y rivales.
- **Agentes libres con calidad cada verano:** estrellas veteranas, jugadores sólidos, promesas liberadas, más un goteo semanal. La IA tarda en llevárselos. Los recién fichados libres no se revenden con beneficio.
- **Jugadores:** posiciones reales (POR, DFC, LI, LD, CAI, CAD, MCD, MC, MCO, MI, MD, EI, ED, SD, DC) con alternativas, regates y pie malo en estrellas, estilos de juego (PlayStyles), bandera, y **evolución del nivel con flechas ▲▼, gráfica y explicación** de cada cambio. Potencial coherente con la edad y limitado en el precio.
- **Nombres variados:** miles de combinaciones por cultura y control para que los apellidos no se repitan.
- **Ojeo con medias ocultas** (opción para ver las exactas, desactivada), **mapa mundial animado** con zoom por regiones, staff y mercado de entrenadores.
- **Partido:** tres modos — *Simular todo*, *Momentos clave* (juegas solo las ocasiones de más peso) y *Jugar completo* — que puedes cambiar durante el partido; mapa de tiros, posesión y xG en vivo; resumen con los 3 momentos que lo decidieron.
- **Cantera jugable todo el año**, liga juvenil, cesiones con semáforo, mentores y diagnóstico de crecimiento.
- **Decisiones pendientes** con urgencia, datos clave y acciones; **guía «¿Cómo lograrlo?»** en cada objetivo; **retos mensuales** y **pedir fondos** a la directiva.
- **Historia permanente:** temporadas, ascensos, mejor once por temporada, canteranos graduados y su destino. **Carretera a la gloria:** empieza en 4ª división con presupuesto corto.
- **Create-a-Club** con filosofía (cantera / fichajes / equilibrada) que cambia objetivos y presupuesto, y rival histórico (derbi).

## Estructura
`index.html` · `sw.js` y `manifest.webmanifest` (app instalable; al publicar, sube `V` en `sw.js` a la misma versión que `?v=` de `index.html`) · `icons/` · `css/style.css` · `js/`: datos (`data`, `data2`, `data3`, `names`), motor (`core`, `identity`, `roles`, `sim`, `world`, `tourn`, `season`, `user1-3`, `manager`, `game`) e interfaz (`flags`, `ui-base`, `ui-views`, `ui-market`, `ui-map`, `ui-decide`, `ui-neg`, `ui-actions`, `ui-match`, `ui-stats`, `ui-hub`, `ui-deal`, `ui-settings`, `ui-extra`, `ui-season`, `career2`) · `playtest/` (rondas de pruebas CANTERA) · `v2_backup/`, `v3_backup_js/`.

## Pruebas (manual del agente playtester)
`node playtest/cantera.js ronda-N [fast|soak|pt24|all]` ejecuta los escenarios PT-xx con semillas reproducibles y `node playtest/informe.js ronda-N` genera el paquete de entrega. Los usuarios son **simulados**: sirven para detectar fallos, no sustituyen a jugadores reales.

## Del brief de 14 funciones
Implementadas: 1 cantera todo el año, 2 potencial como rango con explicación de cada cambio, 3 Create-a-Club con filosofía y rival, 4 negociación con analista A–F, 5 y 6 simulación interactiva (tres modos) con xG y momentos decisivos, 7 pretemporada (torneo con premio, riesgo y moral) e informe semanal de entrenamiento, 8 gestión internacional **ligera** (convocatorias de tus jugadores en los parones, con efectos visibles), 9 Deadline Day por horas, 10 historia permanente y Carretera a la gloria, 11 patrocinador a elegir + pedir fondos, 13 medias ocultas, 14 retos mensuales y destituciones de entrenadores anunciadas con motivo.
Pendientes: 8 dirigir una selección (calendario y plantilla propios), 12 jugador-mánager (no existe el modo jugador), pulir 14 (fichajes de entrenadores con motivo más detallado). Todas las cifras nuevas son propuestas a validar con CANTERA y con jugadores reales.

## Novedades v4.37
Exportar/importar partida a archivo `.gaffer`; potencial dinámico en el primer equipo; cesión con obligación de compra, canjes (tuyos y de la CPU), operaciones preparadas para el Deadline Day, memoria de ofertas y «no escuchar ofertas»; moral por jugador y plan de entrenamiento individual (hasta 5); liga juvenil jugable con el motor; dirigir una selección (2 partidos por parón).

## Novedades v4.45
- Alineación en móvil: cada posición tiene su altura y banda, etiquetas de color y lista de titulares bajo el campo.
- Partido: pestañas Estadísticas y Jugadores (con notas); "Simular todo" abre el resumen.
- Negociación nueva: importes exactos (escribir, botones y barra), pasos Club / Contrato / Firma, paciencia y comparación con tu titular.
- Mercado: pestaña Centro (balance, negociaciones, ofertas, recomendados, lista corta, acuerdos) y venta en tarjetas.
- Corregido: la tarea pendiente seguía tras renovar; el canje acumulaba la cifra al cambiar de jugador.


## Novedades v4.46
- Identidad de clubes (`js/identity.js`): 5 formas de escudo originales, 11 patrones, estadios ligados a la zona y sufijos geográficos en categorías inferiores. Sin escudos, símbolos ni marcas reales. Las partidas guardadas se actualizan al cargarlas.

## Novedades v4.47
- Ajustes dentro de la partida (engranaje en el móvil, «Ajustes» en el escritorio): nombre del mánager, dificultad, tema, opciones de partido, medias exactas, guardar, exportar y salir al menú.

## Novedades v4.48
- Negociación: lo que piden el club o el agente es un compromiso; al aceptarlo se cierra el trato sin nuevas exigencias.
- Nombres con guiños y apodos propios en todos los clubes (`js/identity.js`); iniciales del escudo editables.
- 33 sistemas de juego, agrupados por línea defensiva.
- Equipo → Estadísticas: partidos, goles, asistencias, tiros, tarjetas, porterías a cero, MVP y nota (`js/pstats.js`).
- Agentes libres que fichan todo el año, reposición del mercado libre y mercado de final de temporada con resumen (`js/market3.js`).
- Ojeo: encargos con más filtros, informes periódicos (también sin resultados), avisos y valoración (`js/scout2.js`, `js/ui-scout.js`).

## Novedades v4.49
- Equilibrio con una sola regla para todos: progresión semanal (`GROW_K`), moral, racha y convocatorias se aplican también a los rivales; `playtest/balance.js` lo mide.
- Cambios de once y del descanso solo con jugadores de la misma línea; selector de divisiones completo en móvil vertical.
- Escudos con símbolo según el apodo, 10 formas y 4 composiciones (`js/ui-crest.js`); símbolo elegible para tu club.
- Partido rediseñado para móvil vertical: marcador fijo, contenido con su propio desplazamiento y controles abajo.
- Fecha y momento de la temporada siempre visibles en Inicio.

## Novedades v4.51 (informe de playtest del 28-nov-2026)
- Guardado con reintento, copia de seguridad comprimida y mensaje con la causa; arreglado un bloqueo del once con plantillas cortas.
- Copas europeas con fechas en orden, vuelta jugable y final; ningún partido tuyo se simula solo.
- xG por ocasión (su suma es el total) y lista de todas las ocasiones.
- Decisiones de contrato que no reaparecen; crecimiento juvenil proporcional a mentor, plan y minutos; cesiones con porcentajes reales y compensación.
- Economía: reventa limitada, patrocinio proporcional, estimación del analista basada en el precio pedido.
- Pantalla de campeón, presión baja/normal/alta, aviso al saltar al final, ayuda «Cómo se juega» y correcciones de textos y datos.

## Novedades v4.54
- Avance del tiempo a tu ritmo (1 día, 3 días, semana, hasta aviso, partido o fecha) que se detiene ante ofertas y decisiones (`js/ui-season.js`).
- Progreso por rendimiento y estadísticas de liga; los minutos se comparan con los partidos de tu equipo (`js/career2.js`).
- Economía: balance semanal positivo con taquilla incluida, primas, dotación por temporada y reparto entre fichajes y salarios.
- El mercado solo muestra a quien puedes fichar; pre-contratos desde enero; ofertas por tus mejores jugadores.

## Novedades v4.57
- **Reputación del mánager con rangos** (Aspirante → Leyenda del banquillo), ventajas reales (confianza inicial de la directiva al llegar a un club) y registro de lo que la mueve (`js/rep.js`, panel en Carrera → Perfil).
- **Rueda de prensa** antes de derbis, copas, duelos por el título/permanencia y recta final: humilde, ambicioso, polémico o sin declaraciones; mueve moral, confianza de la directiva y reputación según el resultado.
- **Capitán y vestuario** (Carrera → Vestuario): el capitán contagia su moral cada semana; si se va un veterano de peso, el grupo lo nota.
- **24 logros** en la vitrina (Carrera → Logros) con aviso al desbloquearlos.

## Novedades v7.30
- Mundo estable: los agentes libres con nombre salen de los clubes, el nivel de la élite no se infla y los retirados sin historia contigo se olvidan (la partida no engorda).
- Historias del banquillo (`js/v7-mundo.js`): decisiones con nombres de tu plantilla, consecuencias y continuaciones. Balón de Oro, Bota de Oro y once del año en Liga → Mundo.

## Novedades v7.40
- Cabina compacta en el celular (`js/v8-ui.js`): el contenido empieza a la mitad de altura que antes y el próximo rival viaja junto al botón de avanzar.
- Portada con tus dos modos, continuar de un toque y escudo de cada carrera. Tipografías incluidas en `tipos/` (sin depender de internet).
- Partido: dominio minuto a minuto y colores que nunca chocan. Los partidos simulados cuentan en resultados y estadísticas.
