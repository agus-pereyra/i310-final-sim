# Simulador del examen final de I310 (Redes y Comunicación)

Práctica y simulacro del final de las clases 5a a 9b, armado a partir de las teóricas, el Examen Final Muestra y consignas de finales anteriores.

**Usarlo:** https://agus-pereyra.github.io/i310-final-sim/

## Qué tiene

- **Práctica por temas**: cada tema es un puerto del panel. Se arman entre 5 y 10 ejercicios priorizando los que menos viste. El botón "Sólo EJERCICIO-FINAL" deja sólo las consignas con el formato de los finales.
- **Simulacro de final**: la estructura y la grilla del Examen Final Muestra. En las unidades 1 a 7, textos, tablas y diagramas para completar con una sola ayuda memoria por unidad. En la 8 y la 9, un ejercicio de IP/ICMP sobre una topología con tablas de ruteo y uno de sockets UDP vs TCP. Hay imperativas y un cronómetro de 150 minutos.
- **Repaso de errores**: vuelven los ejercicios que la última vez quedaron por debajo del 60%.
- **Simulacro de repaso**: el formato del simulacro, pero sólo con los incisos (y ejercicios 8 y 9) que la última vez quedaron por debajo del 60%. Cada unidad conserva su ayuda memoria común y vale la parte proporcional de sus puntos.
- Cada inciso del simulacro tiene varias variantes: otros textos sobre el mismo tema y consignas con datos aleatorios (tablas de ruteo, fragmentación, subnetting, STP, switching, etc.).
- Los ejercicios numéricos (subnetting, fragmentación, ruteo, topologías, sockets) cambian de valores cada vez.
- Cada ejercicio (o unidad, en el simulacro) se puede corregir en el momento con su botón "Corregir": muestra su nota, lo que está bien, los errores y la corrección, y queda bloqueado mientras seguís con el resto.

## Perfiles

Al entrar, cada uno elige su nombre o crea uno nuevo, sin contraseña. El progreso de cada perfil se guarda en el `localStorage` del navegador donde se creó, así que no se comparte entre dispositivos.

## Archivos

Es un sitio estático sin dependencias: `index.html` carga `core.js` (motor y corrección), `equiv.js` (respuestas equivalentes al corregir), los bancos `bank-*.js` y `app.js` (interfaz).

Al corregir se aceptan las formas equivalentes de una respuesta (TTL = time to live, source address = source ip address, plural/singular, masculino/femenino, guiones y espacios). Los grupos están en `equiv.js`.
