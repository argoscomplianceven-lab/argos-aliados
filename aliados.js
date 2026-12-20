function enlazarCalculadora() {
  const ids = ["clientes", "mensualidad", "instalaciones", "altas-seguros"];
  const controles = ids.map(id => document.getElementById(id));
  const [cartera, tarifa, nuevas, seguros] = controles;
  const desglose = document.getElementById("desglose");
  const moneda = cantidad => new Intl.NumberFormat("es-VE", {
    style: "currency", currency: "USD", maximumFractionDigits: 0
  }).format(cantidad);

  function actualizar() {
    nuevas.max = cartera.validity.valid && cartera.value ? cartera.value : "0";
    const incluir = nuevas.valueAsNumber > 0;
    document.getElementById("tipo-instalacion").style.display = incluir ? "block" : "none";
    if (!incluir) seguros.value = "0";
    seguros.max = incluir ? nuevas.value : "0";
    const completos = controles.every(campo => campo.value !== "" && campo.validity.valid);
    const idsResultado = ["comision-mes", "comision-anual", "comision-altas", "comision-total"];
    if (!completos) {
      desglose.textContent = nuevas.validity.rangeOverflow ? "Las instalaciones no pueden superar el número de clientes." :
        seguros.validity.rangeOverflow ? "Revise cuántas instalaciones corresponden a Compañías de Seguros." : "Revise los valores ingresados.";
      idsResultado.forEach(id => document.getElementById(id).textContent = "Revise los valores");
      return;
    }
    const mensual = cartera.valueAsNumber * tarifa.valueAsNumber * .3;
    const altasSeguros = seguros.valueAsNumber;
    const altasOtros = nuevas.valueAsNumber - altasSeguros;
    desglose.textContent = incluir ? [
      altasSeguros && altasSeguros + " × US$ 300 (Compañías de Seguros)",
      altasOtros && altasOtros + " × US$ 150 (demás empresas)"
    ].filter(Boolean).join(" + ") : "";
    const instalaciones = altasSeguros * 300 + altasOtros * 150;
    [mensual, mensual * 12, instalaciones, mensual * 12 + instalaciones].forEach((valor, indice) => {
      document.getElementById(idsResultado[indice]).textContent = moneda(valor);
    });
  }
  controles.forEach(campo => campo.addEventListener("input", actualizar));
  actualizar();
}

function enlazarFormulario() {
  const formulario = document.getElementById("perfil");
  formulario.addEventListener("submit", evento => {
    evento.preventDefault();
    if (!formulario.reportValidity()) return;
    const perfiles = [...formulario.querySelectorAll('input[name="perfil"]:checked')];
    if (!perfiles.length) {
      document.getElementById("estado").textContent = "Seleccione al menos un perfil profesional.";
      return;
    }
    if (formulario.elements["sitio-web"].value) return;
    const datos = new FormData(formulario);
    const solicitud = {
      nombre: datos.get("nombre").trim(),
      correo: datos.get("correo").trim(),
      telefono: datos.get("telefono").trim(),
      organizacion: datos.get("organizacion").trim(),
      perfil: perfiles.map(campo => campo.value),
      sector: datos.get("sector"),
      potencial: datos.get("potencial"),
      interes: datos.get("interes")
    };
    const mensaje = [
      "Diagnóstico de aliado comercial",
      "",
      "Nombre: " + solicitud.nombre,
      "Correo: " + solicitud.correo,
      "Teléfono: " + solicitud.telefono,
      "Organización o actividad: " + (solicitud.organizacion || "No indicada"),
      "Perfil: " + solicitud.perfil.join(", "),
      "Sector: " + solicitud.sector,
      "Empresas que podría presentar en 90 días: " + solicitud.potencial,
      "Siguiente paso: " + solicitud.interes,
      "Consentimiento de seguimiento: Sí"
    ].join("\n");
    const estado = document.getElementById("estado");
    estado.replaceChildren();
    const aviso = document.createElement("p");
    aviso.textContent = "Su diagnóstico está listo. Puede enviarlo a Argos por WhatsApp.";
    const enlace = document.createElement("a");
    enlace.className = "boton";
    enlace.href = "https://wa.me/584241250468?text=" + encodeURIComponent(mensaje);
    enlace.target = "_blank";
    enlace.rel = "noreferrer";
    enlace.textContent = "Enviar diagnóstico a Argos";
    const copia = document.createElement("button");
    copia.type = "button";
    copia.className = "boton";
    copia.textContent = "Copiar para enviar";
    copia.onclick = async () => {
      await navigator.clipboard.writeText(mensaje);
      copia.textContent = "Datos copiados";
    };
    estado.append(aviso, enlace, document.createTextNode(" "), copia);
    enlace.focus();
  });
}
enlazarCalculadora();
enlazarFormulario();

const cantidad = document.getElementById("cantidad");
const ingreso = document.getElementById("ingreso");
const numero = document.getElementById("numero");

function mostrarEjemplo() {
  const clientes = cantidad.valueAsNumber;
  numero.textContent = clientes;
  ingreso.value = "US$ " + (clientes * 60).toLocaleString("es-VE");
}

cantidad.addEventListener("input", mostrarEjemplo);
mostrarEjemplo();
