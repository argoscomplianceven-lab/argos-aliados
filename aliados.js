const campo = id => document.getElementById(id);
const dinero = valor => "US$ " + valor.toLocaleString("es-VE", {maximumFractionDigits: 2});

function iniciar({porcentaje, mensualidad, aseguradora, general}) {
  const seguros = campo("seguros");
  const otros = campo("otros");
  campo("condiciones").textContent = "Por cada cliente referido con contrato activo, la comisión es del " +
    porcentaje + " % de la facturación mensual sin impuestos. Con un plan de " + dinero(mensualidad) +
    " al mes, corresponden " + dinero(mensualidad * porcentaje / 100) + " mensuales por cliente.";
  campo("tarifas").textContent = "Por instalación se reconocen " + dinero(aseguradora) +
    " por aseguradora y " + dinero(general) + " por cada una de las demás empresas.";

  function actualizar() {
    const valido = [seguros, otros].every(control => control.validity.valid && control.value !== "");
    const cantidad = seguros.valueAsNumber + otros.valueAsNumber;
    const mes = cantidad * mensualidad * porcentaje / 100;
    const alta = seguros.valueAsNumber * aseguradora + otros.valueAsNumber * general;
    const importes = {mes, anual: mes * 12, alta, total: mes * 12 + alta};
    for (const [id, valor] of Object.entries(importes)) {
      campo(id).textContent = valido ? dinero(valor) : "—";
    }
    campo("aviso").hidden = valido;
    campo("aviso").textContent = "Ingrese cantidades enteras entre 0 y 999 en ambos campos.";
  }

  seguros.oninput = otros.oninput = actualizar;
  campo("reiniciar").onclick = () => {
    seguros.value = seguros.defaultValue;
    otros.value = otros.defaultValue;
    actualizar();
  };
  actualizar();
  campo("simulador").hidden = false;
}

async function abrirInvitacion() {
  const codigo = new URLSearchParams(location.hash.slice(1)).get("acceso");
  if (!codigo) return;
  const bytes = texto => Uint8Array.from(atob(texto), letra => letra.charCodeAt(0));
  const clave = await crypto.subtle.importKey("raw", bytes(codigo), "AES-GCM", false, ["decrypt"]);
  const datos = bytes("fRkvKSL7iX+dM2mfceGPoEHLFsf0DS9tSGO9Ix9EYmI7cMK4mrAVk6up9hhBHaeMKzgt5zHWrhplghP9mLSHJKkUMpB6OshN6CRoeh7SzYwI39mj6AAqSlXypSbR1SI=");
  const contenido = await crypto.subtle.decrypt(
    {name: "AES-GCM", iv: datos.slice(0, 12)}, clave, datos.slice(12)
  );
  iniciar(JSON.parse(new TextDecoder().decode(contenido)));
  for (const enlace of document.querySelectorAll('a[href^="#"]')) {
    enlace.onclick = evento => {
      evento.preventDefault();
      document.querySelector(enlace.hash).scrollIntoView();
    };
  }
}
abrirInvitacion().catch(() => {
  campo("aviso").textContent = "Revise que el enlace de invitación esté completo o pida uno nuevo a Rafael.";
});
