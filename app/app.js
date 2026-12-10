// Array que guarda los productos del carrito
// Cada objeto: { id, nombre, precio, cantidad }
const carrito = [];

// Referencias al DOM
const catalogo = document.querySelector("#catalogo");
const listaCarrito = document.querySelector("#lista-carrito");
const contadorCarrito = document.querySelector("#contador-carrito");
const totalCarrito = document.querySelector("#total-carrito");

// 🔑 DELEGACIÓN: un solo listener en el padre (catálogo)
// Así funciona incluso si añadimos productos dinámicamente después
catalogo.addEventListener("click", (e) => {
  // Buscamos si el clic fue en un botón "Añadir"
  const boton = e.target.closest(".btn-anadir");
  if (!boton) return; // Si no es el botón, salimos

  // Subimos al<article> padre para leer los data-
  const producto = boton.closest(".producto");
  const id = producto.dataset.id;           // equivale a data-id
  const precio = Number(producto.dataset.precio); // ¡Ojo! data- viene como texto
  const nombre = producto.querySelector("h3").textContent;

  // ¿Ya está en el carrito?
  const existente = carrito.find((item) => item.id === id);

  if (existente) {
    existente.cantidad++;
  } else {
    carrito.push({ id, nombre, precio, cantidad: 1 });
  }

  actualizarContador();
  pintarCarrito();
  guardarCarrito();
});

// Función para actualizar el contador de unidades
function actualizarContador() {
  const totalUnidades = carrito.reduce((acc, item) => acc + item.cantidad, 0);
  contadorCarrito.textContent = totalUnidades;
}

// Función que repinta el carrito completo
function pintarCarrito() {
  // Si está vacío, mostramos el mensaje
  if (carrito.length === 0) {
    listaCarrito.innerHTML = `<li id="mensaje-vacio">El carrito está vacío, ¡dale caña!</li>`;
    totalCarrito.textContent = "0.00";
    return;
  }

  // Generamos el HTML de cada línea
  const lineas = carrito.map((item) => {
    const subtotal = (item.precio * item.cantidad).toFixed(2);
    return `
      <li class="linea-carrito" data-id="${item.id}">
        <span class="nombre">${item.nombre}</span>
        <span class="precio-unitario">${item.precio.toFixed(2)} €</span>
        <button class="btn-restar" data-accion="restar">−</button>
        <span class="cantidad">${item.cantidad}</span>
        <button class="btn-sumar" data-accion="sumar">+</button>
        <span class="subtotal">${subtotal} €</span>
        <button class="btn-eliminar" data-accion="eliminar">✕</button>
      </li>
    `;
  }).join("");

  listaCarrito.innerHTML = lineas;

  // Calculamos el total
  const total = carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0);
  totalCarrito.textContent = total.toFixed(2);
}

// 🔑 DELEGACIÓN en la lista del carrito
listaCarrito.addEventListener("click", (e) => {
  const boton = e.target.closest("button");
  if (!boton) return;

  const linea = boton.closest(".linea-carrito");
  const id = linea.dataset.id;
  const accion = boton.dataset.accion;

  const item = carrito.find((i) => i.id === id);
  if (!item) return;

  if (accion === "sumar") {
    item.cantidad++;
  } else if (accion === "restar") {
    item.cantidad--;
    if (item.cantidad === 0) {
      eliminarDelCarrito(id);
    }
  } else if (accion === "eliminar") {
    eliminarDelCarrito(id);
  }

  pintarCarrito();
  actualizarContador();
  guardarCarrito();
});

// Función auxiliar para eliminar
function eliminarDelCarrito(id) {
  const indice = carrito.findIndex((i) => i.id === id);
  if (indice !== -1) {
    carrito.splice(indice, 1);
  }
}

// Referencia al formulario
const formularioPedido = document.querySelector("#formulario-pedido");

formularioPedido.addEventListener("submit", (e) => {
  e.preventDefault();

  // Validamos todo el formulario
  const errores = validar(formularioPedido);

  // Si hay errores, los mostramos y paramos aquí
  if (errores.length > 0) {
    mostrarErrores(errores);
    return;
  }

  // Si no hay errores, limpiamos cualquier error residual y continuamos
  limpiarErrores();

  // 3. Recoger todos los datos del formulario de golpe con FormData
  const datos = new FormData(formularioPedido);
  const pedido = Object.fromEntries(datos);

  // 4. Calcular gastos de envío
  const tipoEnvio = pedido.envio; // "estandar" o "express"
  const gastosEnvio = tipoEnvio === "express" ? 7.50 : 3.99;

  // 5. Calcular total del carrito
  const totalProductos = carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0);
  const totalFinal = totalProductos + gastosEnvio;

  // 6. Obtener el TEXTO de la provincia (no el value)
  const selectProvincia = formularioPedido.elements.provincia;
  const nombreProvincia = selectProvincia.options[selectProvincia.selectedIndex].text;

  // 7. Generar el resumen del pedido
  const resumen = `
    🧾 RESUMEN DEL PEDIDO
    👤 Cliente: ${pedido.nombre}
    📍 Envío a: ${nombreProvincia} (${pedido.cp})
    🚚 Tipo de envío: ${tipoEnvio.toUpperCase()} (${gastosEnvio.toFixed(2)} €)
    💳 Pago con tarjeta terminada en: **** ${pedido.tarjeta.slice(-4)}
    
    🛒 Productos: ${carrito.length} línea(s)
    💰 Total Productos: ${totalProductos.toFixed(2)} €
    💰 TOTAL FINAL: ${totalFinal.toFixed(2)} €
    
    ¿Confirmas el pedido?
  `;

  // 8. Confirmación final (simulación de pago)
  const confirmado = confirm(resumen);

  if (confirmado) {
    // Generamos un número de pedido aleatorio
    const numeroPedido = Math.floor(Math.random() * 100000);

    // Ocultamos el contenido principal
    document.querySelector("main").style.display = "none";
    document.querySelector("header").style.display = "none";

    // Creamos la pantalla de confirmación
    const pantallaConfirmacion = document.createElement("div");
    pantallaConfirmacion.id = "confirmacion";
    pantallaConfirmacion.innerHTML = `
    <div class="caja-confirmacion">
      <h2>✅ ¡Pedido Confirmado!</h2>
      <p class="numero-pedido">Número de pedido: <strong>#${numeroPedido}</strong></p>
      <p class="mensaje-final">
        Tu envío va más rápido que Sonic en Green Hill Zone 🏃💨
      </p>
      <p class="mensaje-email">
        Te hemos enviado un email a <strong>${pedido.email}</strong> con los detalles.
      </p>
      <button id="btn-volver" class="btn-volver">Volver a la tienda</button>
    </div>
  `;
    document.body.appendChild(pantallaConfirmacion);

    // Vaciamos el carrito y lo eliminamos de localStorage
    carrito.length = 0;
    localStorage.removeItem("carritoRetro");

    // Listener para volver a la tienda
    document.querySelector("#btn-volver").addEventListener("click", () => {
      location.reload();
    });
  }
});

// Referencias a los campos de interacción
const inputTarjeta = document.querySelector("#tarjeta");
const inputCaducidad = document.querySelector("#caducidad");
const inputCVV = document.querySelector("#cvv");
const inputMovil = document.querySelector("#movil");
const inputNotas = document.querySelector("#notas");
const contadorNotas = document.querySelector("#contador-notas");
const checkboxCondiciones = document.querySelector("#condiciones");
const btnPagar = document.querySelector("#btn-pagar");

// 1. TARJETA: Solo dígitos y agrupados de 4 en 4
inputTarjeta.addEventListener("input", (e) => {
  // Eliminamos todo lo que no sea dígito
  let valor = e.target.value.replace(/\D/g, "");
  // Limitamos a 16 dígitos
  valor = valor.substring(0, 16);
  // Agrupamos de 4 en 4 con espacios
  e.target.value = valor.replace(/(\d{4})(?=\d)/g, "$1 ");
});

// 2. CADUCIDAD: Formato MM/AA automático
inputCaducidad.addEventListener("input", (e) => {
  let valor = e.target.value.replace(/\D/g, ""); // Solo dígitos
  if (valor.length >= 2) {
    // Insertamos la barra después del segundo dígito
    valor = valor.substring(0, 2) + "/" + valor.substring(2, 4);
  }
  e.target.value = valor;
});

// 3. CVV y MÓVIL: Solo dígitos (el inputmode="numeric" en HTML ya ayuda en móviles)
inputCVV.addEventListener("input", (e) => {
  e.target.value = e.target.value.replace(/\D/g, "").substring(0, 3);
});

inputMovil.addEventListener("input", (e) => {
  e.target.value = e.target.value.replace(/\D/g, "").substring(0, 9);
});

// 4. NOTAS: Contador de caracteres en tiempo real
inputNotas.addEventListener("input", (e) => {
  const longitud = e.target.value.length;
  contadorNotas.textContent = `${longitud} / 200`;

  // Opcional: cambiar color si se acerca al límite
  if (longitud >= 180) {
    contadorNotas.style.color = "red";
  } else {
    contadorNotas.style.color = "inherit";
  }
});

// 5. BOTÓN PAGAR: Habilitar/deshabilitar según el checkbox
checkboxCondiciones.addEventListener("change", (e) => {
  btnPagar.disabled = !e.target.checked;
});

// Inicializar el estado del botón al cargar la página
btnPagar.disabled = !checkboxCondiciones.checked;

// ============================================
// PASO 6: VALIDACIÓN ANTES DE PAGAR
// ============================================

// Función que valida todo el formulario y devuelve un array de errores
function validar(form) {
  const errores = [];
  const { nombre, email, movil, dni, direccion, cp, provincia, condiciones, tarjeta, caducidad, cvv } = form.elements;

  // Validación de texto: obligatorio y formato
  if (nombre.value.trim() === "") {
    errores.push({ campo: "nombre", msg: "El nombre es obligatorio" });
  } else if (!patrones.nombre.test(nombre.value.trim())) {
    errores.push({ campo: "nombre", msg: "Solo letras, tildes, ñ y espacios" });
  }

  if (email.value.trim() === "") {
    errores.push({ campo: "email", msg: "El email es obligatorio" });
  } else if (!patrones.email.test(email.value.trim())) {
    errores.push({ campo: "email", msg: "Formato de email incorrecto" });
  }

  if (movil.value.trim() === "") {
    errores.push({ campo: "movil", msg: "El móvil es obligatorio" });
  } else if (!patrones.movil.test(movil.value.trim())) {
    errores.push({ campo: "movil", msg: "Debe empezar por 6 o 7 y tener 9 dígitos" });
  }

  if (dni.value.trim() === "") {
    errores.push({ campo: "dni", msg: "El DNI es obligatorio" });
  } else if (!patrones.dni.test(dni.value.trim())) {
    errores.push({ campo: "dni", msg: "Formato: 8 dígitos + letra" });
  } else if (!validarDNI(dni.value.trim())) {
    errores.push({ campo: "dni", msg: "La letra del DNI no es correcta" });
  }

  if (direccion.value.trim() === "") {
    errores.push({ campo: "direccion", msg: "La dirección es obligatoria" });
  }

  if (cp.value.trim() === "") {
    errores.push({ campo: "cp", msg: "El código postal es obligatorio" });
  } else if (!patrones.cp.test(cp.value.trim())) {
    errores.push({ campo: "cp", msg: "Debe tener 5 dígitos" });
  }

  // Validación de select
  if (provincia.value === "") {
    errores.push({ campo: "provincia", msg: "Elige una provincia" });
  }

  // Validación de datos de pago
  if (tarjeta.value.trim() === "") {
    errores.push({ campo: "tarjeta", msg: "La tarjeta es obligatoria" });
  } else if (!validarTarjeta(tarjeta.value.trim())) {
    errores.push({ campo: "tarjeta", msg: "Debe tener 16 dígitos" });
  }

  if (caducidad.value.trim() === "") {
    errores.push({ campo: "caducidad", msg: "La caducidad es obligatoria" });
  } else if (!patrones.caducidad.test(caducidad.value.trim())) {
    errores.push({ campo: "caducidad", msg: "Formato MM/AA incorrecto" });
  } else if (!validarCaducidad(caducidad.value.trim())) {
    errores.push({ campo: "caducidad", msg: "La tarjeta está caducada" });
  }

  if (cvv.value.trim() === "") {
    errores.push({ campo: "cvv", msg: "El CVV es obligatorio" });
  } else if (!patrones.cvv.test(cvv.value.trim())) {
    errores.push({ campo: "cvv", msg: "Debe tener 3 dígitos" });
  }

  // Validación de checkbox
  if (!condiciones.checked) {
    errores.push({ campo: "condiciones", msg: "Debes aceptar las condiciones" });
  }

  // Validación especial: carrito vacío
  if (carrito.length === 0) {
    errores.push({ campo: "carrito", msg: "El carrito está vacío" });
  }

  return errores;
}

// Función que muestra los errores junto a cada campo
function mostrarErrores(errores) {
  // Primero limpiamos errores anteriores
  limpiarErrores();

  let primerCampoConError = null;

  errores.forEach((error) => {
    const campo = document.querySelector(`#${error.campo}`);
    if (!campo) return;

    // Marcamos el campo con la clase CSS "error"
    campo.classList.add("error");

    // Creamos el mensaje de error junto al campo
    const mensaje = document.createElement("span");
    mensaje.className = "mensaje-error";
    mensaje.textContent = error.msg;

    // Insertamos el mensaje justo después del campo
    campo.parentNode.insertBefore(mensaje, campo.nextSibling);

    // Guardamos el primer campo con error para poner el foco
    if (!primerCampoConError) {
      primerCampoConError = campo;
    }
  });

  // Ponemos el foco en el primer campo incorrecto
  if (primerCampoConError) {
    primerCampoConError.focus();
  }
}

// Función que limpia todos los errores
function limpiarErrores() {
  // Quitamos la clase "error" de todos los campos
  document.querySelectorAll(".error").forEach((campo) => {
    campo.classList.remove("error");
  });

  // Eliminamos todos los mensajes de error
  document.querySelectorAll(".mensaje-error").forEach((msg) => {
    msg.remove();
  });
}

// Función que limpia el error de un campo específico
function limpiarErrorCampo(campo) {
  campo.classList.remove("error");
  const mensaje = campo.parentNode.querySelector(".mensaje-error");
  if (mensaje) {
    mensaje.remove();
  }
}

// Listeners para limpiar errores al escribir o cambiar
const camposFormulario = formularioPedido.querySelectorAll("input, select, textarea");
camposFormulario.forEach((campo) => {
  // En campos de texto, limpiamos al escribir
  if (campo.type === "text" || campo.type === "email" || campo.tagName === "TEXTAREA") {
    campo.addEventListener("input", () => limpiarErrorCampo(campo));
  }
  // En select, checkbox y radio, limpiamos al cambiar
  else {
    campo.addEventListener("change", () => limpiarErrorCampo(campo));
  }
});

// ============================================
// PASO 7: EXPRESIONES REGULARES
// ============================================

// Patrones de validación
const patrones = {
  nombre: /^[a-záéíóúüñ\s]+$/i,
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  movil: /^[67]\d{8}$/,
  cp: /^\d{5}$/,
  dni: /^\d{8}[A-Z]$/i,
  tarjeta: /^\d{4}\s?\d{4}\s?\d{4}\s?\d{4}$/,
  caducidad: /^(0[1-9]|1[0-2])\/\d{2}$/,
  cvv: /^\d{3}$/
};

// Tabla de letras del DNI
const letrasDNI = "TRWAGMYFPDXBNJZSQVHLCKE";

// Función que valida el DNI completo (número + letra)
function validarDNI(dni) {
  const numeros = dni.substring(0, 8);
  const letra = dni.substring(8).toUpperCase();
  const letraCalculada = letrasDNI[numeros % 23];
  return letra === letraCalculada;
}

// Función que valida la caducidad (mes/año y no vencida)
function validarCaducidad(caducidad) {
  const [mes, anio] = caducidad.split("/").map(Number);
  const ahora = new Date();
  const mesActual = ahora.getMonth() + 1; // getMonth() devuelve 0-11
  const anioActual = ahora.getFullYear() % 100; // últimos 2 dígitos

  // Si el año es menor, está vencida
  if (anio < anioActual) return false;
  // Si es el mismo año pero el mes es menor o igual, está vencida
  if (anio === anioActual && mes <= mesActual) return false;

  return true;
}

// Función que valida la tarjeta (16 dígitos sin espacios)
function validarTarjeta(tarjeta) {
  const sinEspacios = tarjeta.replace(/\s/g, "");
  return /^\d{16}$/.test(sinEspacios);
}

// ============================================
// PASO 8: TOQUES FINALES
// ============================================

// 1. PERSISTENCIA DEL CARRITO CON LOCALSTORAGE

// Función para guardar el carrito en localStorage
function guardarCarrito() {
  localStorage.setItem("carritoRetro", JSON.stringify(carrito));
}

// Función para recuperar el carrito al cargar la página
function cargarCarrito() {
  const datosGuardados = localStorage.getItem("carritoRetro");
  if (datosGuardados) {
    const carritoRecuperado = JSON.parse(datosGuardados);
    // Añadimos cada producto al array usando el mismo método que en el Paso 2
    carritoRecuperado.forEach((item) => {
      carrito.push(item);
    });
    pintarCarrito();
    actualizarContador();
  }
}

// Cargamos el carrito al iniciar la página
cargarCarrito();

// Modificamos las funciones existentes para guardar el carrito tras cada cambio
// (añadimos guardarCarrito() al final de las funciones que modifican el carrito)