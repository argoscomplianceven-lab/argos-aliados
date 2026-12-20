function enlazarCalculadora() {
  const ids = ["clientes", "mensualidad", "altas-seguros", "altas-otros"];
  const controles = ids.map(id => document.getElementById(id));
  const moneda = cantidad => new Intl.NumberFormat("es-VE", {
    style: "currency", currency: "USD", maximumFractionDigits: 0
  }).format(cantidad);

  function actualizar() {
    const completos = controles.every(campo => campo.value !== "" && campo.validity.valid);
    const [clientes, mensualidad, altasSeguros, altasOtros] = controles.map(campo => campo.valueAsNumber);
    const idsResultado = ["comision-mes", "comision-anual", "comision-altas", "comision-total"];
    if (!completos) {
      idsResultado.forEach(id => document.getElementById(id).textContent = "Revise los valores");
      return;
    }
    const mensual = clientes * mensualidad * .3;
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
      contactos: datos.get("contactos"),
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
      "Contactos habituales: " + solicitud.contactos,
      "Potenciales organizaciones: " + solicitud.potencial,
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

const ventanaVideo = document.getElementById("video-argos");
const reproductor = ventanaVideo.querySelector("video");
const abrirVideo = document.querySelector(".ver-video");
abrirVideo.hidden = false;
abrirVideo.addEventListener("click", () => {
  ventanaVideo.showModal();
  reproductor.play().catch(() => {
    reproductor.focus();
  });
});
ventanaVideo.addEventListener("close", () => reproductor.pause());
