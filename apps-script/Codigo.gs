/* ==========================================================================
   Organically · Chef privado — agenda y opiniones de Jorge
   Proyecto de Apps Script de la cuenta organicallychefprivado@gmail.com,
   conectado a la hoja "Agenda Organically" por HOJA_ID.
   La página lo usa para tres cosas:
     1. ?accion=agenda      -> fechas ocupadas y pendientes (fecha, franja, estado)
     2. ?fecha=...&franja=... -> página donde Jorge acepta o rechaza una reserva con su clave
     3. ?accion=opiniones (y POST) -> opiniones de clientes que Jorge aprueba
   La clave de Jorge se guarda en Configuración del proyecto > Propiedades
   de la secuencia de comandos, con el nombre CLAVE. No se escribe aquí.
   ========================================================================== */

// Hoja "Agenda Organically" de la cuenta organicallychefprivado@gmail.com
const HOJA_ID = "1Z-I0A7qEWaQAusJm6PG0X0buoQqUdhMx-F7iqMJncl0";
const ZONA = "America/Bogota";
const FRANJAS = { desayuno: "Desayuno", almuerzo: "Almuerzo", cena: "Cena" };
// Franjas que no caben el mismo día por los traslados (igual que en la página)
const CHOQUES = { desayuno: ["almuerzo"], almuerzo: ["desayuno", "cena"], cena: ["almuerzo"] };
const CAB_AGENDA = ["fecha", "franja", "estado", "codigo", "paquete", "menu", "personas", "actualizado", "cliente", "whatsapp"];
const MARCA = "Organically · Chef privado";
const WEB = "organicallychef.github.io";
const CAB_OPINIONES = ["fecha", "nombre", "ciudad", "estrellas", "comentario", "aprobada"];

/* ---------- Ayudas ---------- */
function hoja_(nombre, cabecera) {
  const libro = SpreadsheetApp.openById(HOJA_ID);
  let h = libro.getSheetByName(nombre);
  if (!h) {
    h = libro.insertSheet(nombre);
    h.appendRow(cabecera);
    h.setFrozenRows(1);
    h.getRange("A:A").setNumberFormat("@"); // la fecha se guarda como texto AAAA-MM-DD
  } else if (h.getLastColumn() < cabecera.length) {
    h.getRange(1, 1, 1, cabecera.length).setValues([cabecera]); // agrega columnas nuevas a la cabecera
  }
  return h;
}
function textoFecha_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, ZONA, "yyyy-MM-dd");
  return String(v || "").trim();
}
function ahora_() { return Utilities.formatDate(new Date(), ZONA, "yyyy-MM-dd HH:mm"); }
function esc_(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}
function csv_(s) {
  s = String(s == null ? "" : s);
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}
function corto_(s, n) { return String(s == null ? "" : s).trim().slice(0, n); }
const DIAS_ = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const MESES_ = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
function fechaLarga_(fecha) {
  const [y, m, dia] = fecha.split("-").map(Number), f = new Date(y, m - 1, dia);
  return `${DIAS_[f.getDay()]} ${dia} de ${MESES_[m - 1]} de ${y}`;
}
function celular_(v) { const d = String(v || "").replace(/\D/g, ""); return d.length >= 11 && d.length <= 15 ? d : ""; }

/* Mensaje para el cliente, listo para enviar por WhatsApp */
function mensajeCliente_(d, estado) {
  const quien = d.nombre ? `Hola ${d.nombre}` : "Hola";
  const cuando = `${fechaLarga_(d.fecha)} · ${FRANJAS[d.franja]}`;
  if (estado === "ocupado") {
    return `${quien}, ¡tu reserva con ${MARCA} está confirmada! ✅\n\n📅 ${cuando}\n` +
      (d.paquete ? `🍽️ ${d.paquete}\n` : "") + (d.personas ? `👥 ${d.personas} invitados\n` : "") +
      `Código: ${d.codigo}\n\nPronto te escribo para afinar el menú y los detalles. ¡Gracias por elegirnos!\nJorge Jaramillo, chef`;
  }
  return `${quien}, gracias por escribirnos. 🙏\n\nLamentablemente no podemos atender tu reserva del ${cuando} (código ${d.codigo}).\n\n` +
    `Si quieres, mira otras fechas libres en ${WEB} o respóndeme por aquí y buscamos otra opción.\nJorge Jaramillo, chef`;
}

/* ---------- Entrada por enlace (GET) ---------- */
function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.accion === "agenda") return agendaCSV_();
  if (p.accion === "opiniones") return opinionesJSON_();
  if (p.fecha && p.franja) return paginaReserva_(p);
  return HtmlService.createHtmlOutput("<p style='font-family:sans-serif'>Organically · agenda del chef.</p>");
}

/* 1. Agenda para el calendario de la página: solo fecha, franja y estado (nada personal) */
function agendaCSV_() {
  const filas = hoja_("Agenda", CAB_AGENDA).getDataRange().getValues();
  const salida = ["fecha,franja,estado"];
  for (let i = 1; i < filas.length; i++) {
    const fecha = textoFecha_(filas[i][0]), franja = String(filas[i][1] || "").trim(), estado = String(filas[i][2] || "").trim();
    if (!fecha) continue;
    salida.push([fecha, franja, estado].map(csv_).join(","));
  }
  return ContentService.createTextOutput(salida.join("\n")).setMimeType(ContentService.MimeType.CSV);
}

/* 2. Página para aceptar o rechazar (llega por el enlace del WhatsApp) */
function paginaReserva_(p) {
  const fecha = /^\d{4}-\d{2}-\d{2}$/.test(p.fecha) ? p.fecha : "";
  const franja = FRANJAS[p.franja] ? p.franja : "";
  if (!fecha || !franja) return HtmlService.createHtmlOutput("<p style='font-family:sans-serif'>Este enlace de reserva no es válido.</p>");
  const d = {
    fecha: fecha, franja: franja, codigo: corto_(p.codigo, 12),
    paquete: corto_(p.paquete, 120), menu: corto_(p.menu, 120), personas: corto_(p.personas, 6),
    nombre: corto_(p.nombre, 60), cel: celular_(p.cel)
  };
  const fechaLarga = fechaLarga_(fecha);
  const html = `<!DOCTYPE html><html lang="es"><head><meta name="viewport" content="width=device-width, initial-scale=1">
<style>
  body{font-family:system-ui,sans-serif;background:#13261d;color:#f4efe2;margin:0;padding:24px;}
  .caja{max-width:420px;margin:auto;background:#1d3a2c;border:1px solid #c9a45c;border-radius:14px;padding:22px;}
  h1{font-size:20px;margin:0 0 12px;color:#e2c47f} p{margin:6px 0} b{color:#e2c47f}
  input{width:100%;box-sizing:border-box;padding:12px;font-size:16px;border-radius:8px;border:1px solid #c9a45c;margin:14px 0}
  button{width:100%;padding:14px;font-size:16px;border:0;border-radius:8px;margin-top:8px;cursor:pointer}
  .si{background:#3f9b6e;color:#fff} .no{background:#a8473a;color:#fff}
  #msg{margin-top:14px;font-weight:600}
  .avisar{display:block;text-align:center;background:#25d366;color:#0b2416;font-weight:700;text-decoration:none;padding:14px;border-radius:8px;margin-top:10px}
</style></head><body><div class="caja">
<h1>Reserva ${esc_(d.codigo)}</h1>
<p><b>Fecha:</b> ${esc_(fechaLarga)}</p>
<p><b>Franja:</b> ${esc_(FRANJAS[franja])}</p>
${d.paquete ? `<p><b>Paquete:</b> ${esc_(d.paquete)}</p>` : ""}
${d.menu ? `<p><b>Menú:</b> ${esc_(d.menu)}</p>` : ""}
${d.personas ? `<p><b>Invitados:</b> ${esc_(d.personas)}</p>` : ""}
${d.nombre ? `<p><b>Cliente:</b> ${esc_(d.nombre)}</p>` : ""}
${d.cel ? `<p><b>WhatsApp:</b> +${esc_(d.cel)}</p>` : ""}
<input id="clave" type="password" placeholder="Tu clave" autocomplete="current-password">
<button class="si" onclick="enviar('aceptar')">Aceptar reserva</button>
<button class="no" onclick="enviar('rechazar')">Rechazar</button>
<p id="msg"></p>
<a id="avisar" class="avisar" target="_blank" rel="noopener" hidden>Avisar al cliente por WhatsApp</a></div>
<script>
  const datos = ${JSON.stringify(d).replace(/</g, "\\u003c")};
  function enviar(decision) {
    const msg = document.getElementById('msg');
    msg.textContent = 'Guardando…';
    google.script.run
      .withSuccessHandler(function (r) {
        msg.textContent = r.texto;
        const a = document.getElementById('avisar');
        if (r.aviso) { a.href = r.aviso; a.hidden = false; } else { a.hidden = true; }
      })
      .withFailureHandler(function (e) { msg.textContent = 'Error: ' + e.message; })
      .responder(Object.assign({}, datos, { decision: decision, clave: document.getElementById('clave').value }));
  }
</script></body></html>`;
  return HtmlService.createHtmlOutput(html).setTitle("Reserva " + d.codigo);
}

/* Lo llama la página de arriba cuando Jorge toca Aceptar o Rechazar */
function responder(d) {
  const clave = PropertiesService.getScriptProperties().getProperty("CLAVE");
  const no = (texto) => ({ texto: texto, aviso: "" });
  if (!clave) return no("Falta configurar la clave (propiedad CLAVE del proyecto).");
  if (!d || String(d.clave) !== clave) { Utilities.sleep(1500); return no("Clave incorrecta."); }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d.fecha) || !FRANJAS[d.franja]) return no("Datos de la reserva no válidos.");
  const estado = d.decision === "aceptar" ? "ocupado" : d.decision === "rechazar" ? "rechazado" : "";
  if (!estado) return no("Acción no válida.");
  d.nombre = corto_(d.nombre, 60); d.cel = celular_(d.cel); d.codigo = corto_(d.codigo, 12);

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const h = hoja_("Agenda", CAB_AGENDA);
    const filas = h.getDataRange().getValues();
    let filaMia = -1;
    for (let i = 1; i < filas.length; i++) {
      const mismoDia = textoFecha_(filas[i][0]) === d.fecha;
      const otra = String(filas[i][1]).trim().toLowerCase(); // vacía = día completo
      const ocupada = String(filas[i][2]).trim().toLowerCase() === "ocupado";
      if (d.codigo && String(filas[i][3]).trim() === d.codigo) { filaMia = i + 1; continue; }
      if (estado !== "ocupado" || !mismoDia || !ocupada) continue;
      if (!otra || otra === d.franja) return no("No se aceptó: esa franja ya está ocupada por otra reserva.");
      if ((CHOQUES[d.franja] || []).indexOf(otra) >= 0)
        return no("No se aceptó: ese día ya hay " + ({ desayuno: "un desayuno", almuerzo: "un almuerzo", cena: "una cena" }[otra] || otra) + " y no alcanza el tiempo de traslado.");
    }
    const valores = [d.fecha, d.franja, estado, d.codigo, corto_(d.paquete, 120), corto_(d.menu, 120), corto_(d.personas, 6), ahora_(), d.nombre, d.cel ? "+" + d.cel : ""];
    if (filaMia > 0) h.getRange(filaMia, 1, 1, valores.length).setValues([valores]);
    else h.appendRow(valores);
  } finally {
    lock.releaseLock();
  }
  const aviso = d.cel ? "https://wa.me/" + d.cel + "?text=" + encodeURIComponent(mensajeCliente_(d, estado)) : "";
  const fin = aviso ? " Toca el botón verde para avisarle al cliente." : " Este enlace no trae el WhatsApp del cliente: avísale desde su chat.";
  return {
    texto: (estado === "ocupado" ? "Reserva aceptada. La franja ya sale ocupada en la página." : "Reserva rechazada. La franja sigue libre en la página.") + fin,
    aviso: aviso
  };
}

/* 3. Opiniones: la página las envía aquí y Jorge escribe "sí" en la columna aprobada */
function doPost(e) {
  let d = {};
  try { d = JSON.parse(e.postData.contents); } catch (err) { return ContentService.createTextOutput("error"); }
  if (d.accion !== "opinion" || d.web || d.acepta !== true) return ContentService.createTextOutput("ignorado");
  const estrellas = Math.round(Number(d.estrellas));
  const nombre = corto_(d.nombre, 60), comentario = corto_(d.comentario, 500);
  if (!(estrellas >= 1 && estrellas <= 5) || !nombre || !comentario) return ContentService.createTextOutput("incompleto");
  hoja_("Opiniones", CAB_OPINIONES).appendRow([ahora_(), nombre, corto_(d.ciudad, 60), estrellas, comentario, ""]);
  return ContentService.createTextOutput("ok");
}
function opinionesJSON_() {
  const filas = hoja_("Opiniones", CAB_OPINIONES).getDataRange().getValues();
  const ok = [];
  for (let i = 1; i < filas.length; i++) {
    if (!/^s/i.test(String(filas[i][5]).trim())) continue; // "sí", "si", "S"
    ok.push({ nombre: filas[i][1], ciudad: filas[i][2], estrellas: Number(filas[i][3]), comentario: filas[i][4] });
  }
  return ContentService.createTextOutput(JSON.stringify(ok)).setMimeType(ContentService.MimeType.JSON);
}

/* Ejecuta esto una vez desde el editor para crear las pestañas Agenda y Opiniones */
function prepararHoja() {
  hoja_("Agenda", CAB_AGENDA);
  hoja_("Opiniones", CAB_OPINIONES);
}
