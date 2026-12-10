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