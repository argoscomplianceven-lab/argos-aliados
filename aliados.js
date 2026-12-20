const moneda = cantidad => new Intl.NumberFormat("es-VE", {
  style: "currency", currency: "USD", maximumFractionDigits: 0
}).format(cantidad);
function enlazarCalculadora() {
  const controles = ["clientes", "mensualidad", "altas-seguros", "altas-otros"].map(id => document.getElementById(id));
  const [clientes, mensualidad, seguros, otros] = controles;
  const actualizar = () => {
    const valores = controles.map(campo => campo.valueAsNumber);
    const validos = controles.every(campo => campo.value !== "" && campo.validity.valid) &&
      valores.every(valor => Number.isFinite(valor) && Number.isInteger(valor));
    if (!validos) {
      ["comision-mes", "comision-anual", "comision-altas", "comision-total"].forEach(id => {
        document.getElementById(id).textContent = "Revise los valores";
      });
      return;
    }
    const recurrente = clientes.valueAsNumber * mensualidad.valueAsNumber * 0.3;
    const instalacion = seguros.valueAsNumber * 300 + otros.valueAsNumber * 150;
    document.getElementById("comision-mes").textContent = moneda(recurrente);
    document.getElementById("comision-anual").textContent = moneda(recurrente * 12);
    document.getElementById("comision-altas").textContent = moneda(instalacion);
    document.getElementById("comision-total").textContent = moneda(recurrente * 12 + instalacion);
  };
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
      interes: datos.get("interes"),
      consentimiento: true,
      origen: "diagnostico-aliados-argos"
    };
    const mensaje = [
      "Diagnóstico de aliado Argos",
      "",
      "Nombre: " + solicitud.nombre,
      "Correo: " + solicitud.correo,
      "Teléfono: " + solicitud.telefono,
      "Organización: " + (solicitud.organizacion || "No indicada"),
      "Perfil: " + solicitud.perfil.join(", "),
      "Sector: " + solicitud.sector,
      "Relación habitual: " + solicitud.contactos,
      "Organizaciones interesadas potenciales: " + solicitud.potencial,
      "Interés: " + solicitud.interes,
      "Consentimiento de contacto: Sí"
    ].join("\n");
    document.getElementById("estado").textContent =
      "Diagnóstico listo. Se abrirá WhatsApp para enviarlo a Argos. También puede copiarlo si WhatsApp no está disponible.";
    const enlace = document.createElement("a");
    enlace.className = "boton";
    enlace.href = "https://wa.me/584241250468?text=" + encodeURIComponent(mensaje);
    enlace.target = "_blank";
    enlace.rel = "noreferrer";
    enlace.textContent = "Enviar diagnóstico por WhatsApp";
    enlace.setAttribute("aria-label", "Enviar su diagnóstico de aliado a Argos por WhatsApp");
    const contenedor = document.getElementById("estado");
    contenedor.append(document.createElement("br"), enlace);
    const copia = document.createElement("button");
    copia.type = "button";
    copia.className = "boton secundario";
    copia.textContent = "Copiar datos";
    copia.onclick = async () => {
      await navigator.clipboard.writeText(mensaje);
      copia.textContent = "Datos copiados";
    };
    contenedor.append(" ", copia);
    enlace.focus();
  });
}
enlazarCalculadora();
enlazarFormulario();
