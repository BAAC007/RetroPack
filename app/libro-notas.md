## Paso 1: Maquetado HTML de la tienda retro.

**Añadí 4 productos** con atributos data- y el formulario completo con todos los name y for/id vinculados. Todo correcto, listo para el Paso 2 (Eventos).

## Paso 2 y 3: Añadir y pintar el carrito

**Qué pedí:** Delegación en el catálogo para añadir productos a un array `carrito` (sumando cantidades si ya existe). Función `pintarCarrito` que genere el HTML del carrito desde el array, con botones +/−/eliminar y delegación en la lista.

**Qué generó:** Código con `e.target.closest()` para detectar clics, `Number()` para convertir `data-precio`, y `map().join("")` para repintar el DOM. 

**Qué estaba mal o no entendía:** 
- Al principio no usaba `Number()` y los precios se sumaban como strings ("59.99" + "59.99" = "59.9959.99").
- Pensaba que tenía que modificar el DOM línea por línea al sumar/restar, lo cual era un lío.

**Qué cambié y por qué:** 
- Añadí `Number()` porque los atributos `data-` siempre son texto.
- Usé una función `pintarCarrito()` que borra y regenera todo el HTML del carrito desde el array. Es más fácil de mantener y evita bugs de sincronización entre el array y el DOM.

## Paso 4: Procesar el pedido

**Qué pedí:** Escuchar el evento `submit` del formulario, cancelar la recarga con `preventDefault`, recoger todos los datos con `FormData`, calcular el total con los gastos de envío y mostrar un resumen con el texto de la provincia.

**Qué generó:** Un listener en `#formulario-pedido` que usa `Object.fromEntries(new FormData(form))` para obtener un objeto limpio. Calcula el envío según el radio `checked` y usa `select.options[select.selectedIndex].text` para mostrar el nombre de la provincia en mayúsculas o formato legible.

**Qué estaba mal o no entendía:** 
- Al principio intentaba leer los campos uno a uno con `document.getElementById().value`, lo cual es muy largo y propenso a errores si cambia el HTML.
- No sabía cómo obtener el texto visible de un `<select>` en lugar de su `value`.

**Qué cambié y por qué:** 
- Usé `FormData` porque es la forma nativa y más robusta de recoger todos los campos con `name` de una vez, tal como lo haría el navegador al enviar.
- Usé `selectProvincia.options[selectProvincia.selectedIndex].text` porque el PDF exige mostrar el nombre de la provincia, no su valor interno (ej: "Valencia" en vez de "valencia").

## Paso 5: Ayudas mientras se escribe

**Qué pedí:** Formateo automático de tarjeta (grupos de 4), barra automática en caducidad MM/AA, solo dígitos en móvil/CVV, contador de notas en tiempo real y botón de pagar desactivado hasta aceptar condiciones.

**Qué generó:** Listeners de tipo `input` para la tarjeta, caducidad, CVV, móvil y notas. Un listener `change` para el checkbox de condiciones que alterna la propiedad `disabled` del botón de pagar.

**Qué estaba mal o no entendía:** 
- Al principio usaba el evento `keydown` para bloquear teclas, pero el PDF advierte que no detecta cuando el usuario pega texto con el ratón.
- No sabía cómo agrupar los números de la tarjeta automáticamente.

**Qué cambié y por qué:** 
- Cambié a `input` porque cubre teclado, pegar y autocompletar.
- Usé `replace(/\D/g, "")` para eliminar cualquier cosa que no sea dígito de forma inmediata.
- Para la tarjeta, usé una RegExp con `replace(/(\d{4})(?=\d)/g, "$1 ")` que inserta un espacio cada 4 dígitos de forma elegante.

## Paso 6: Validar antes de pagar

**Qué pedí:** Una función `validar()` que devuelva un array de errores. Mostrar todos los errores a la vez junto a cada campo con una clase CSS. Foco en el primer campo incorrecto. Que los errores desaparezcan al corregir el campo.

**Qué generó:** Función `validar(form)` que comprueba cada campo según su tipo (texto con `trim()`, select con `value === ""`, checkbox con `!checked`). Función `mostrarErrores(errores)` que crea elementos `<span>` con la clase `.mensaje-error` junto a cada campo. Listeners de `input` y `change` para limpiar errores al corregir.

**Qué estaba mal o no entendía:**
- Al principio intentaba validar campo por campo con `if` anidados y mostrar alertas, pero el PDF dice que hay que mostrar todos los errores a la vez.
- No sabía cómo insertar un mensaje justo después de un campo sin modificar el HTML.

**Qué cambié y por qué:**
- Usé un array de errores `{ campo, msg }` para poder recorrerlos con `forEach` y mostrarlos todos de golpe.
- Usé `campo.parentNode.insertBefore(mensaje, campo.nextSibling)` para insertar el mensaje dinámicamente sin tocar el HTML.
- Añadí listeners de `input` en campos de texto y `change` en select/checkbox para limpiar errores en tiempo real.

## Paso 7: Formatos con expresiones regulares

**Qué pedí:** Patrones RegExp para validar email, móvil español, CP, DNI (con letra), tarjeta (16 dígitos), caducidad (MM/AA no vencida) y nombre (letras con tildes y ñ). Tabla de casos válidos e inválidos.

**Qué generó:** Objeto `patrones` con las expresiones regulares. Funciones `validarDNI()` que calcula la letra con `% 23`, `validarCaducidad()` que compara mes/año con la fecha actual, y `validarTarjeta()` que elimina espacios antes de contar dígitos. Modificación de `validar()` para usar `test()` y mostrar errores específicos de formato.

**Qué estaba mal o no entendía:**
- Al principio usaba `match()` en vez de `test()`, pero `test()` es más simple para validar (devuelve true/false).
- No sabía cómo validar la letra del DNI: hay que calcular el resto de dividir el número entre 23 y buscar la letra en la tabla "TRWAGMYFPDXBNJZSQVHLCKE".
- No entendía cómo comprobar si la caducidad estaba vencida: hay que comparar mes y año con `new Date()`.

**Qué cambié y por qué:**
- Usé `test()` porque solo necesito saber si el formato es válido, no extraer la coincidencia.
- Creé funciones separadas para DNI, caducidad y tarjeta porque requieren lógica adicional más allá de la RegExp.
- Para la tarjeta, uso `replace(/\s/g, "")` para eliminar espacios antes de contar los 16 dígitos.
- Para la caducidad, comparo `anio < anioActual` o `anio === anioActual && mes <= mesActual` para detectar si está vencida.

## Paso 8: Toques finales

**Qué pedí:** Guardar el carrito en localStorage y recuperarlo al cargar. Pantalla de confirmación tras pagar con número de pedido. README documentando el proyecto.

**Qué generó:** Funciones `guardarCarrito()` y `cargarCarrito()` usando `JSON.stringify()` y `JSON.parse()`. Modificación del listener de submit para ocultar el main y mostrar una pantalla de confirmación dinámica. Vaciado del carrito con `carrito.length = 0` y eliminación de localStorage con `removeItem()`. README.md con descripción, características, estructura y casos de prueba.

**Qué estaba mal o no entendía:**
- Al principio intentaba guardar el carrito directamente en localStorage, pero solo acepta strings, no arrays.
- No sabía cómo vaciar un array completamente: `carrito = []` crea uno nuevo, pero `carrito.length = 0` vacía el existente manteniendo la referencia.
- No entendía por qué los datos de la tarjeta no debían guardarse en localStorage (seguridad).

**Qué cambié y por qué:**
- Usé `JSON.stringify()` para convertir el array a string antes de guardarlo, y `JSON.parse()` para convertirlo de vuelta al cargar.
- Llamé a `guardarCarrito()` al final de cada función que modifica el array (añadir, sumar, restar, eliminar) para mantenerlo siempre actualizado.
- Usé `carrito.length = 0` en vez de `carrito = []` para vaciar el array existente sin perder la referencia.
- No guardé los datos de la tarjeta en localStorage por seguridad: solo el carrito con productos, cantidades y precios.

## Paso extra: Estilos CSS con temática retro-arcade

**Qué pedí:** Un CSS completo con paleta synthwave (oscuro + neones) que encaje con la temática de videojuegos retro. Variables CSS, grid para el catálogo, efectos glow en hover, responsive y scrollbar personalizado para Firefox.

**Qué generó:** Archivo `css/style.css` con 11 secciones: variables, reset, header, catálogo, botones, carrito, formulario, errores, confirmación, responsive y scrollbar. Uso de `radial-gradient` para el fondo y `box-shadow` para los efectos neón.

**Qué estaba mal o no entendía:**
- Al principio ponía los colores directamente en cada selector, lo que hacía difícil cambiar la paleta.
- No sabía cómo hacer que un elemento "brillara" al pasar el ratón.

**Qué cambié y por qué:**
- Usé variables CSS (`--color-primario`, etc.) para tener toda la paleta centralizada. Si quiero cambiar el rojo por otro, solo toco una línea.
- Usé `box-shadow` con colores semitransparentes para crear el efecto glow neón sin necesidad de imágenes.
- Moví el CSS a una carpeta `css/` para seguir la convención de separar estilos del HTML.