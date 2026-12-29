/* Organically · Chef privado: lógica de la página.
   El contenido se edita en js/datos.js; este archivo normalmente no se toca. */
{
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

  /* Fechas en hora local (nunca toISOString, que usa UTC) */
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const deIso = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const largo = (d) => `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`;
  const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
  const primero = new Date(hoy); primero.setDate(primero.getDate() + (CALENDARIO.anticipacion || 0));
  const sinServicio = new Set(CALENDARIO.sinServicio || []);
  const normal = (t) => String(t || "").trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const fechaDe = (t) => {
    t = String(t || "").trim();
    let m = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (m) return iso(new Date(+m[1], m[2] - 1, +m[3]));
    m = t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/); // día/mes/año, como en Colombia
    if (m) return iso(new Date(+m[3], m[2] - 1, +m[1]));
    return null;
  };

  /* Franjas del día (desayuno, almuerzo, cena) y la agenda: fecha -> { franja: "ocupado" | "pendiente" } */
  const FRANJAS = CALENDARIO.franjas && CALENDARIO.franjas.length ? CALENDARIO.franjas
    : [{ id: "desayuno", nombre: "Desayuno" }, { id: "almuerzo", nombre: "Almuerzo" }, { id: "cena", nombre: "Cena" }];
  const nombreFranja = (id) => (FRANJAS.find((f) => f.id === id) || {}).nombre || id;
  const marcar = (mapa, fecha, franja, estado) => {
    if (!fecha) return;
    const fr = normal(franja);
    const ids = !fr || fr.startsWith("dia") || fr.startsWith("todo") ? FRANJAS.map((f) => f.id)
      : FRANJAS.filter((f) => normal(f.id) === fr || normal(f.nombre) === fr).map((f) => f.id);
    const d = mapa.get(fecha) || {};
    for (const id of ids) if (d[id] !== "ocupado") d[id] = estado;
    mapa.set(fecha, d);
  };
  const agendaLocal = () => {
    const m = new Map();
    for (const t of CALENDARIO.ocupadas || []) { const [f, fr] = String(t).trim().split(/\s+/); marcar(m, fechaDe(f), fr, "ocupado"); }
    for (const t of CALENDARIO.pendientes || []) { const [f, fr] = String(t).trim().split(/\s+/); marcar(m, fechaDe(f), fr, "pendiente"); }
    return m;
  };
  let agenda = agendaLocal();
  /* Anticipación mínima por franja: se cuenta desde la hora de inicio de cada franja.
     Pasado ese límite la franja queda "cerrada" (ya no se puede reservar). */
  const HORAS_ANTES = CALENDARIO.horasAnticipacion ?? 24;
  const INICIO_POR_DEFECTO = { desayuno: 8, almuerzo: 12, cena: 19 };
  const inicioDe = (k, id) => {
    const fr = FRANJAS.find((f) => f.id === id) || {};
    const [h, m] = String(fr.inicio ?? INICIO_POR_DEFECTO[id] ?? 0).split(":").map(Number);
    const d = deIso(k); d.setHours(h || 0, m || 0, 0, 0);
    return d;
  };
  const aTiempo = (k, id) => inicioDe(k, id) - Date.now() >= HORAS_ANTES * 3600 * 1000;
  const franjaEstado = (k, id) => {
    const e = (agenda.get(k) || {})[id];
    if (e) return e;
    return aTiempo(k, id) ? "libre" : "cerrado";
  };
  const libresDe = (k) => FRANJAS.filter((f) => franjaEstado(k, f.id) === "libre");

  const estadoDe = (d) => {
    if (d < primero || sinServicio.has(d.getDay())) return "cerrado";
    const k = iso(d);
    if (FRANJAS.every((f) => !aTiempo(k, f.id))) return "cerrado";
    const n = libresDe(k).length;
    return n === FRANJAS.length ? "libre" : n === 0 ? "ocupado" : "parcial";
  };

  /* ---------- Servicios, platos y pasos ---------- */
  $("lista-servicios").innerHTML = SERVICIOS.map((s) => `
    <article class="servicio">
      ${s.foto ? `<img src="img/fotos/${esc(s.foto)}" alt="" loading="lazy">` : ""}
      <h3>${esc(s.nombre)}</h3>
      ${s.personas ? `<p class="personas">${esc(s.personas)}</p>` : ""}
      <p>${esc(s.texto)}</p>
      <ul>${s.incluye.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>
      <p class="precio${s.precio ? "" : " pend"}">${s.precio ? esc(s.precio) : "Precio a consultar"}</p>
      <a class="btn" href="#reservar" data-servicio="${esc(s.id)}">Reservar este paquete</a>
    </article>`).join("");

  /* ---------- El chef ---------- */
  if (typeof SOBRE_CHEF !== "undefined") {
    $("chef-txt").textContent = SOBRE_CHEF.texto;
    $("chef-nombre").textContent = SOBRE_CHEF.nombre;
    $("chef-servicios").innerHTML = (SOBRE_CHEF.servicios || []).map((x) => `<li>${esc(x)}</li>`).join("");
    if (SOBRE_CHEF.foto) { $("chef-foto").src = `img/fotos/${SOBRE_CHEF.foto}`; $("chef-foto").alt = SOBRE_CHEF.fotoTexto || ""; }
  }

  /* ---------- Menús (pestañas) ---------- */
  let menuVisto = MENUS[0] ? MENUS[0].id : null;
  const linea = (x) => typeof x === "string" ? `<li>${esc(x)}</li>` : `<li><em>${esc(x.t)}:</em> ${esc(x.v)}</li>`;
  const pintarMenus = () => {
    $("menu-tabs").innerHTML = MENUS.map((m) => `<button type="button" role="tab" id="tab-${esc(m.id)}" data-tab="${esc(m.id)}" aria-selected="${m.id === menuVisto}">${esc(m.nombre)}</button>`).join("");
    const m = MENUS.find((x) => x.id === menuVisto);
    if (!m) return;
    $("menu-panel").setAttribute("aria-labelledby", `tab-${m.id}`);
    $("menu-panel").innerHTML = `<div class="opciones">${m.opciones.map((o, i) => `
      <div class="opcion">
        <h3>${esc(o.nombre)}</h3>
        <ul>${o.platos.map(linea).join("")}</ul>
        ${o.acompanantes && o.acompanantes.length ? `<p class="acomp"><em>Acompañado de</em> ${esc(o.acompanantes.join(", "))}</p>` : ""}
        <a href="#reservar" class="btn linea mini-btn" data-menu="${esc(m.id)}|${i}">Elegir este menú</a>
      </div>`).join("")}</div>`;
  };
  $("menu-tabs").addEventListener("click", (e) => { const b = e.target.closest("[data-tab]"); if (b) { menuVisto = b.dataset.tab; pintarMenus(); } });
  $("menu-tabs").addEventListener("keydown", (e) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const i = MENUS.findIndex((x) => x.id === menuVisto), n = (i + (e.key === "ArrowRight" ? 1 : -1) + MENUS.length) % MENUS.length;
    menuVisto = MENUS[n].id; pintarMenus(); $(`tab-${menuVisto}`).focus();
  });
  pintarMenus();
  const nombreMenu = (val) => {
    if (val === "personalizado") return "Menú personalizado (lo armamos con el chef)";
    if (!val) return "";
    const [id, i] = val.split("|"), m = MENUS.find((x) => x.id === id), o = m && m.opciones[+i];
    return m && o ? `${m.nombre}, ${o.nombre.toLowerCase()}` : "";
  };
  $("f-menu").innerHTML = '<option value="">Lo decido con el chef</option>' + MENUS.map((m) =>
    `<optgroup label="${esc(m.nombre)}">${m.opciones.map((o, i) => `<option value="${esc(m.id)}|${i}">${esc(m.nombre)} · ${esc(o.nombre)}</option>`).join("")}</optgroup>`).join("") +
    '<option value="personalizado">Menú personalizado</option>';
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-menu]");
    if (b) { $("f-menu").value = b.dataset.menu; actualizarEnlace(); }
  });

  if (typeof PORTADA !== "undefined" && PORTADA.foto) { $("foto-portada").src = `img/fotos/${PORTADA.foto}`; $("foto-portada").alt = PORTADA.texto || ""; }
  $("lista-galeria").innerHTML = (typeof GALERIA === "undefined" ? [] : GALERIA).map((f) =>
    `<figure><img src="img/fotos/${esc(f.foto)}" alt="${esc(f.texto)}" loading="lazy"></figure>`).join("");

  /* ---------- Para hoteles ---------- */
  if (typeof HOTELES !== "undefined") {
    $("hot-texto").textContent = HOTELES.texto;
    if (HOTELES.foto) { $("hot-foto").src = `img/fotos/${HOTELES.foto}`; $("hot-foto").alt = HOTELES.fotoTexto || ""; }
    if (HOTELES.insignia) $("hot-insignia").innerHTML = `<p class="insignia-et">Experiencia para hoteles campestres</p><h3>${esc(HOTELES.insignia.titulo)}</h3><p>${esc(HOTELES.insignia.texto)}</p>`;
    else $("hot-insignia").hidden = true;
    $("lista-beneficios").innerHTML = HOTELES.beneficios.map((b) => `<div class="beneficio"><h3>${esc(b.titulo)}</h3><p>${esc(b.texto)}</p></div>`).join("");
    $("h-servicio").innerHTML = HOTELES.servicios.map((x) => `<option>${esc(x)}</option>`).join("");
    $("h-franja").innerHTML = [...FRANJAS.map((f) => f.nombre), "Varias"].map((x) => `<option>${esc(x)}</option>`).join("");
  }

  $("lista-pasos").innerHTML = PASOS.map((p) => `<li class="paso"><h3>${esc(p.titulo)}</h3><p>${esc(p.texto)}</p></li>`).join("");

  $("f-servicio").innerHTML = SERVICIOS.map((s) => `<option value="${esc(s.id)}">${esc(s.nombre)}</option>`).join("");
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-servicio]");
    if (b) { $("f-servicio").value = b.dataset.servicio; pista(); actualizarEnlace(); }
  });

  const pista = () => {
    const s = SERVICIOS.find((x) => x.id === $("f-servicio").value);
    $("f-pista").textContent = s && s.personas ? `Para ${s.personas}.` : "";
  };
  $("f-servicio").addEventListener("change", pista);
  pista();

  /* ---------- Contacto ---------- */
  const contacto = [];
  const enlace = (url, txt) => `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(txt)}</a>`;
  const limpio = (t) => String(t || "").trim().replace(/^@/, "");
  contacto.push(`<li>WhatsApp: ${MARCA.whatsapp ? enlace(`https://wa.me/${MARCA.whatsapp}`, `+${MARCA.whatsapp}`) : "por definir"}</li>`);
  contacto.push(`<li>Correo: ${MARCA.correo ? `<a href="mailto:${esc(MARCA.correo)}">${esc(MARCA.correo)}</a>` : "por definir"}</li>`);
  contacto.push(`<li>Instagram: ${limpio(MARCA.instagram) ? enlace(`https://www.instagram.com/${limpio(MARCA.instagram)}`, `@${limpio(MARCA.instagram)}`) : "por definir"}</li>`);
  contacto.push(`<li>Facebook: ${limpio(MARCA.facebook) ? enlace(`https://www.facebook.com/${limpio(MARCA.facebook)}`, limpio(MARCA.facebook)) : "por definir"}</li>`);
  if (limpio(MARCA.tiktok)) contacto.push(`<li>TikTok: ${enlace(`https://www.tiktok.com/@${limpio(MARCA.tiktok)}`, `@${limpio(MARCA.tiktok)}`)}</li>`);
  contacto.push(MARCA.zonaPrincipal
    ? `<li>Zona principal: <b>${esc(MARCA.zonaPrincipal)}</b></li>${MARCA.zonasSecundarias ? `<li>También llegamos a ${esc(MARCA.zonasSecundarias)}</li>` : ""}`
    : `<li>Zona de servicio: ${MARCA.zona ? esc(MARCA.zona) : "por definir"}</li>`);
  contacto.push(`<li>© ${hoy.getFullYear()} ${esc(MARCA.nombre)} · ${esc(MARCA.subtitulo)}</li>`);
  $("contacto").innerHTML = contacto.join("");
  $("aviso-wa").hidden = !!MARCA.whatsapp;
  if (MARCA.zonaPrincipal) {
    $("hero-zona").innerHTML = `Atendemos en todo el <b>${esc(MARCA.zonaPrincipal)}</b>.${MARCA.zonasSecundarias ? ` <span>También llegamos a ${esc(MARCA.zonasSecundarias)}.</span>` : ""}`;
    $("hero-zona").hidden = false;
  } else if (MARCA.zona) { $("hero-zona").textContent = `Atendemos en ${MARCA.zona}.`; $("hero-zona").hidden = false; }
  /* Zona: lista obligatoria. En Risaralda o Quindío se pide además el municipio o la vereda. */
  const opcionesZona = '<option value="">Elige tu zona</option>' + (MARCA.zonas || []).map((z) =>
    `<option value="${esc(z)}">${esc(z)}${z === MARCA.zonaPrincipal ? " (zona principal)" : ""}</option>`).join("");
  const pideMunicipio = (z) => /risaralda|quind/i.test(z);
  for (const pre of ["f", "h"]) {
    $(`${pre}-zona`).innerHTML = opcionesZona;
    $(`${pre}-zona`).addEventListener("change", () => {
      const mostrar = pideMunicipio($(`${pre}-zona`).value);
      $(`${pre}-municipio-campo`).hidden = !mostrar;
      if (!mostrar) $(`${pre}-municipio`).value = "";
    });
  }

  /* ---------- Calendario ---------- */
  let vista = new Date(primero.getFullYear(), primero.getMonth(), 1);
  const limite = new Date(hoy.getFullYear(), hoy.getMonth() + (CALENDARIO.mesesAdelante || 6), 1);
  let visto = null;    // día que se está mirando, "AAAA-MM-DD"
  let elegida = null;  // día reservado, "AAAA-MM-DD"
  let franja = null;   // franja reservada, id de FRANJAS
  let codigo = "";     // código de esta reserva (lo usa el chef para aceptar)

  const nuevoCodigo = () => {
    const a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", r = new Uint32Array(6);
    (self.crypto || window.msCrypto).getRandomValues(r);
    return Array.from(r, (x) => a[x % a.length]).join("");
  };
  const TXT = { libre: "Libre", pendiente: "Pendiente de confirmar", ocupado: "Ocupado", cerrado: `Cerrada (se reserva con ${HORAS_ANTES} h de anticipación)` };
  const DIA = { libre: "libre", parcial: "algunas franjas libres", ocupado: "sin franjas libres", cerrado: "no disponible" };

  const pintar = () => {
    const y = vista.getFullYear(), m = vista.getMonth();
    $("mes-titulo").textContent = `${MESES[m]} ${y}`;
    $("mes-ant").disabled = vista <= new Date(hoy.getFullYear(), hoy.getMonth(), 1);
    $("mes-sig").disabled = vista >= limite;
    const hueco = (new Date(y, m, 1).getDay() + 6) % 7; // semana empieza en lunes
    const total = new Date(y, m + 1, 0).getDate();
    let html = "";
    for (let i = 0; i < hueco; i++) html += '<span class="dia vacio"></span>';
    for (let d = 1; d <= total; d++) {
      const f = new Date(y, m, d), k = iso(f), est = estadoDe(f);
      html += `<button type="button" class="dia ${est}${k === iso(hoy) ? " hoy" : ""}" data-f="${k}" aria-label="${largo(f)}, ${DIA[est]}" aria-pressed="${k === visto}"${est === "cerrado" ? " disabled" : ""}>${d}</button>`;
    }
    $("cal-dias").innerHTML = html;
  };

  const mostrarEstado = (k) => {
    const f = deIso(k), est = estadoDe(f), caja = $("estado");
    if (est === "cerrado") return;
    const titulo = { libre: "El chef está libre todo el día", parcial: "Hay franjas libres", ocupado: "No quedan franjas libres" }[est];
    caja.className = `estado ${est}`;
    caja.innerHTML = `<p class="estado-titulo">${titulo}</p>
      <p class="estado-txt">${esc(largo(f))}. ${est === "ocupado" ? "Elige otro día." : "Elige la franja que quieres reservar."}</p>
      <div class="franjas">${FRANJAS.map((fr) => {
        const e = franjaEstado(k, fr.id), sel = elegida === k && franja === fr.id;
        return `<button type="button" class="franja ${e}" data-franja="${esc(fr.id)}" aria-pressed="${sel}"${e !== "libre" ? " disabled" : ""}>
          <b>${esc(fr.nombre)}</b><span>${fr.hora ? esc(fr.hora) + " · " : ""}${sel ? "Elegida" : TXT[e]}</span></button>`;
      }).join("")}</div>
      ${elegida === k && franja ? '<a href="#reservar" class="btn oro">Seguir con la reserva</a>' : ""}`;
  };

  const elegir = (k, id) => {
    if (franjaEstado(k, id) !== "libre") return;
    elegida = k; franja = id; codigo = nuevoCodigo();
    $("f-fecha").value = largo(deIso(k));
    opcionesFranja();
    $("error").textContent = "";
    actualizarEnlace();
  };

  /* Opciones del campo Franja del formulario: solo las libres del día elegido */
  const opcionesFranja = () => {
    const sel = $("f-franja");
    sel.innerHTML = '<option value="">Elige la franja</option>' + FRANJAS.map((fr) => {
      const e = elegida ? franjaEstado(elegida, fr.id) : "libre";
      return `<option value="${esc(fr.id)}"${e !== "libre" ? " disabled" : ""}>${esc(fr.nombre)}${e !== "libre" ? ` (${TXT[e].toLowerCase()})` : ""}</option>`;
    }).join("");
    sel.value = franja || "";
  };
  $("f-franja").addEventListener("change", () => {
    const id = $("f-franja").value;
    if (!id) { franja = null; actualizarEnlace(); return; }
    if (!elegida) { $("error").textContent = "Elige primero el día en el calendario."; $("f-franja").value = ""; return; }
    elegir(elegida, id);
    if (visto === elegida) mostrarEstado(visto);
  });

  $("cal-dias").addEventListener("click", (e) => {
    const b = e.target.closest(".dia[data-f]");
    if (!b || b.disabled) return;
    visto = b.dataset.f;
    mostrarEstado(visto);
    pintar();
  });
  $("estado").addEventListener("click", (e) => {
    const b = e.target.closest(".franja[data-franja]");
    if (!b || b.disabled || !visto) return;
    elegir(visto, b.dataset.franja);
    mostrarEstado(visto);
  });
  $("mes-ant").addEventListener("click", () => { vista = new Date(vista.getFullYear(), vista.getMonth() - 1, 1); pintar(); });
  $("mes-sig").addEventListener("click", () => { vista = new Date(vista.getFullYear(), vista.getMonth() + 1, 1); pintar(); });
  document.addEventListener("keydown", (e) => {
    if (!e.target.closest?.("#calendario")) return;
    if (e.key === "ArrowLeft" && !$("mes-ant").disabled) $("mes-ant").click();
    if (e.key === "ArrowRight" && !$("mes-sig").disabled) $("mes-sig").click();
  });

  /* ---------- Ubicación del cliente (sin clave de Google: enlace normal de Google Maps) ----------
     "Usar mi ubicación" pide permiso al navegador y guarda las coordenadas.
     Si no hay coordenadas, se usa la dirección escrita para armar la búsqueda en Google Maps. */
  const ubic = { f: null, h: null };
  // Recuadro aproximado de la zona (Quindío, Risaralda, Cartago y Alcalá). Solo sirve para avisar, nunca bloquea.
  const ZONA_CAJA = CALENDARIO.zonaCaja || { latMin: 4.0, latMax: 5.5, lngMin: -76.4, lngMax: -75.35 };
  const enZona = (c) => c.lat >= ZONA_CAJA.latMin && c.lat <= ZONA_CAJA.latMax && c.lng >= ZONA_CAJA.lngMin && c.lng <= ZONA_CAJA.lngMax;
  /* Enlace de Google Maps pegado por el cliente: solo enlaces de Google Maps o coordenadas */
  const leerEnlaceMapa = (t) => {
    t = String(t || "").trim();
    if (!t) return null;
    const c = t.match(/^(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)$/);
    if (c) return { url: `https://www.google.com/maps/search/?api=1&query=${+c[1]},${+c[2]}`, lat: +c[1], lng: +c[2] };
    let u;
    try { u = new URL(t); } catch (e) { return null; }
    const host = u.hostname.toLowerCase(), ruta = u.pathname;
    const valido = u.protocol === "https:" && (
      host === "maps.app.goo.gl" ||
      (host === "goo.gl" && ruta.startsWith("/maps")) ||
      host === "maps.google.com" || host.startsWith("maps.google.") ||
      (/^(www\.)?google\.[a-z.]+$/.test(host) && ruta.startsWith("/maps")));
    if (!valido) return null;
    const m = t.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) || t.match(/[?&](?:q|query|ll)=(-?\d+\.\d+),(-?\d+\.\d+)/);
    return { url: u.href, lat: m ? +m[1] : null, lng: m ? +m[2] : null };
  };
  /* La ubicación de la reserva: la del botón o el enlace pegado */
  const mapa = (pre) => {
    const c = ubic[pre];
    if (c) return `https://www.google.com/maps/search/?api=1&query=${c.lat.toFixed(6)},${c.lng.toFixed(6)}`;
    const l = leerEnlaceMapa($(`${pre}-mapa`).value);
    return l ? l.url : "";
  };
  const lineasLugar = (pre) => {
    const z = $(`${pre}-zona`).value, mun = $(`${pre}-municipio`).value.trim(), dir = $(`${pre}-direccion`).value.trim(), m = mapa(pre);
    return [z && `Zona: ${z}`, mun && `Municipio o vereda: ${mun}`, m && `Ubicación en el mapa: ${m}`, dir && `Dirección o referencia: ${dir}`];
  };
  /* Revisa el enlace pegado mientras se escribe y avisa si no sirve o si queda lejos de la zona */
  const revisarEnlace = (pre) => {
    const campo = $(`${pre}-mapa`), estado = $(`${pre}-ubic-estado`), t = campo.value.trim();
    if (ubic[pre]) return;
    if (!t) { estado.textContent = ""; return; }
    const l = leerEnlaceMapa(t);
    if (!l) { estado.textContent = "Ese enlace no es de Google Maps. Pega el que copias con Compartir en Google Maps."; return; }
    estado.textContent = "Enlace de Google Maps listo.";
    if (l.lat != null && !enZona(l)) estado.insertAdjacentHTML("beforeend", `<span class="ubic-aviso">Parece que el sitio está fuera de nuestra zona (${esc(MARCA.zona || "")}). Puedes enviar la solicitud igual y el chef te confirma.</span>`);
  };
  const faltaUbicacion = (pre) => !mapa(pre);

  const prepararUbicador = (pre, alCambiar) => {
    const estado = $(`${pre}-ubic-estado`), btn = $(`${pre}-ubicar`);
    btn.addEventListener("click", () => {
      if (!navigator.geolocation) { estado.textContent = "Este navegador no comparte la ubicación. Pega abajo el enlace de Google Maps del sitio."; return; }
      estado.textContent = "Buscando tu ubicación…";
      btn.disabled = true;
      navigator.geolocation.getCurrentPosition((pos) => {
        btn.disabled = false;
        ubic[pre] = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        estado.innerHTML = `Ubicación lista. <a href="${mapa(pre)}" target="_blank" rel="noopener">Ver en el mapa</a> · <button type="button" class="ubic-quitar">Quitar</button>`;
        if (!enZona(ubic[pre])) estado.insertAdjacentHTML("beforeend", `<span class="ubic-aviso">Parece que estás fuera de nuestra zona (${esc(MARCA.zona || "")}). Puedes enviar la solicitud igual y el chef te confirma.</span>`);
        alCambiar();
      }, () => {
        btn.disabled = false;
        estado.textContent = "Tu celular o el navegador no dejaron compartir la ubicación. Pega abajo el enlace de Google Maps del sitio.";
      }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
    });
    estado.addEventListener("click", (e) => {
      if (!e.target.closest(".ubic-quitar")) return;
      ubic[pre] = null; estado.textContent = ""; revisarEnlace(pre); alCambiar();
    });
    $(`${pre}-mapa`).addEventListener("input", () => revisarEnlace(pre));
  };

  /* ---------- Reserva por WhatsApp ---------- */
  /* Enlace para el chef: abre su página de Apps Script, donde acepta o rechaza con su clave. */
  const enlaceChef = () => {
    const url = String(CALENDARIO.enlaceAceptar || "").trim();
    if (!url || !elegida || !franja) return "";
    const s = SERVICIOS.find((x) => x.id === $("f-servicio").value);
    const q = new URLSearchParams({ fecha: elegida, franja, codigo, paquete: s ? s.nombre : "", menu: nombreMenu($("f-menu").value), personas: $("f-invitados").value || "" });
    return `${url}${url.includes("?") ? "&" : "?"}${q}`;
  };
  const mensaje = () => {
    const s = SERVICIOS.find((x) => x.id === $("f-servicio").value);
    const chef = enlaceChef();
    const lineas = [
      `Hola, quiero reservar con ${MARCA.nombre} · ${MARCA.subtitulo}.`,
      `Fecha: ${elegida ? largo(deIso(elegida)) : "por definir"}`,
      `Franja: ${franja ? nombreFranja(franja) : "por definir"}`,
      `Paquete: ${s ? s.nombre + (s.personas ? ` (${s.personas})` : "") : ""}`,
      nombreMenu($("f-menu").value) && `Menú: ${nombreMenu($("f-menu").value)}`,
      $("f-invitados").value && `Invitados: ${$("f-invitados").value}`,
      ...lineasLugar("f"),
      $("f-nombre").value.trim() && `Nombre: ${$("f-nombre").value.trim()}`,
      $("f-notas").value.trim() && `Notas: ${$("f-notas").value.trim()}`,
      codigo && franja && `Código de reserva: ${codigo}`,
      chef && `\nPara el chef, aceptar o rechazar: ${chef}`
    ];
    return lineas.filter(Boolean).join("\n");
  };
  function actualizarEnlace() {
    const num = String(MARCA.whatsapp || "").replace(/\D/g, "");
    $("btn-reservar").href = `https://wa.me/${num}?text=${encodeURIComponent(mensaje())}`;
  }
  $("form").addEventListener("input", actualizarEnlace);
  $("form").addEventListener("change", actualizarEnlace);
  $("form").addEventListener("submit", (e) => e.preventDefault());
  $("btn-reservar").addEventListener("click", (e) => {
    if (!elegida || !franja || franjaEstado(elegida, franja) !== "libre") {
      e.preventDefault();
      $("error").textContent = elegida && franja && franjaEstado(elegida, franja) === "cerrado"
        ? `Esa franja ya no se puede reservar: se reserva con al menos ${HORAS_ANTES} horas de anticipación. Elige otra.`
        : "Elige primero un día y una franja libre en el calendario.";
      $("disponibilidad").scrollIntoView();
      return;
    }
    if (!$("f-invitados").value) {
      e.preventDefault();
      $("error").textContent = "Cuéntanos cuántos invitados serán.";
      $("f-invitados").focus();
      return;
    }
    if (!$("f-zona").value) {
      e.preventDefault();
      $("error").textContent = "Elige tu zona: Quindío, Risaralda, Cartago o Alcalá.";
      $("f-zona").focus();
      return;
    }
    if (faltaUbicacion("f")) {
      e.preventDefault();
      $("error").textContent = "Falta la ubicación: toca Usar mi ubicación o pega el enlace de Google Maps del sitio.";
      $("f-ubicar").focus();
      return;
    }
    $("error").textContent = "";
    actualizarEnlace();
  });

  /* ---------- Cotización para hoteles ---------- */
  const v = (id) => $(id).value.trim();
  const mensajeHotel = () => [
    `Hola, quiero una cotización del chef privado de ${MARCA.nombre} para un hotel.`,
    v("h-hotel") && `Hotel: ${v("h-hotel")}`,
    ...lineasLugar("h"),
    v("h-contacto") && `Contacto: ${v("h-contacto")}${v("h-cargo") ? ` (${v("h-cargo")})` : ""}`,
    `Servicio: ${$("h-servicio").value}`,
    `Franja: ${$("h-franja").value}`,
    v("h-fechas") && `Fechas o frecuencia: ${v("h-fechas")}`,
    v("h-huespedes") && `Huéspedes por servicio: ${v("h-huespedes")}`,
    v("h-notas") && `Notas: ${v("h-notas")}`
  ].filter(Boolean).join("\n");
  const enlaceHotel = () => {
    const num = String(MARCA.whatsapp || "").replace(/\D/g, "");
    $("btn-hotel").href = `https://wa.me/${num}?text=${encodeURIComponent(mensajeHotel())}`;
  };
  $("form-hotel").addEventListener("input", enlaceHotel);
  $("form-hotel").addEventListener("change", enlaceHotel);
  $("form-hotel").addEventListener("submit", (e) => e.preventDefault());
  $("btn-hotel").addEventListener("click", (e) => {
    const falta = !v("h-hotel") ? "h-hotel" : !$("h-zona").value ? "h-zona" : faltaUbicacion("h") ? "h-ubicar" : !v("h-contacto") ? "h-contacto" : "";
    if (falta) {
      e.preventDefault();
      $("error-hotel").textContent = falta === "h-zona" ? "Elige la zona del hotel: Quindío, Risaralda, Cartago o Alcalá."
        : falta === "h-ubicar" ? "Falta la ubicación del hotel: toca Usar mi ubicación o pega el enlace de Google Maps."
        : "Escribe el nombre del hotel y de la persona de contacto.";
      $(falta).focus();
      return;
    }
    $("error-hotel").textContent = "";
    enlaceHotel();
  });

  /* ---------- Hoja de Google de Jorge (disponibilidad) ----------
     Lee el CSV publicado: columnas fecha, franja, estado (codigo, paquete y personas las usa el script). Si falla, se queda con datos.js. */
  const leerCSV = (txt) => {
    const filas = []; let fila = [], campo = "", comillas = false;
    for (let i = 0; i < txt.length; i++) {
      const c = txt[i];
      if (comillas) {
        if (c === '"' && txt[i + 1] === '"') { campo += '"'; i++; }
        else if (c === '"') comillas = false;
        else campo += c;
      } else if (c === '"') comillas = true;
      else if (c === ",") { fila.push(campo); campo = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && txt[i + 1] === "\n") i++;
        fila.push(campo); filas.push(fila); fila = []; campo = "";
      } else campo += c;
    }
    if (campo || fila.length) { fila.push(campo); filas.push(fila); }
    return filas;
  };
  const cargarHoja = async () => {
    const url = String(CALENDARIO.hojaCSV || "").trim();
    if (!url) return;
    try {
      const r = await fetch(url + (url.includes("?") ? "&" : "?") + "t=" + Date.now(), { cache: "no-store" });
      if (!r.ok) throw new Error(r.status);
      const filas = leerCSV(await r.text());
      const cab = (filas.shift() || []).map(normal);
      const iF = cab.indexOf("fecha"), iR = cab.indexOf("franja"), iE = cab.indexOf("estado");
      if (iF < 0) throw new Error("La hoja no tiene la columna fecha");
      const m = new Map();
      for (const f of filas) {
        const est = normal(iE >= 0 ? f[iE] : "ocupado");
        if (est.startsWith("rechaz") || est.startsWith("libre")) continue;
        marcar(m, fechaDe(f[iF]), iR >= 0 ? f[iR] : "", est.startsWith("pend") ? "pendiente" : "ocupado");
      }
      agenda = m;
      $("cal-nota").textContent = "Disponibilidad al día, según la agenda del chef.";
      pintar();
      if (visto) mostrarEstado(visto);
      if (elegida && franja && franjaEstado(elegida, franja) !== "libre") { franja = null; codigo = ""; actualizarEnlace(); }
      opcionesFranja();
    } catch (err) {
      console.warn("No se pudo leer la hoja de disponibilidad; se usan las fechas de datos.js.", err);
    }
  };

  prepararUbicador("f", actualizarEnlace);
  prepararUbicador("h", enlaceHotel);

  /* ---------- Preguntas frecuentes (solo las que tienen respuesta) ---------- */
  const preguntas = (typeof PREGUNTAS === "undefined" ? [] : PREGUNTAS).filter((x) => String(x.r || "").trim());
  $("lista-preguntas").innerHTML = preguntas.map((x) => `<details class="pregunta"><summary>${esc(x.p)}</summary><p>${esc(x.r)}</p></details>`).join("");
  $("preguntas").hidden = preguntas.length === 0;

  /* ---------- Testimonios con estrellas ----------
     Se muestran los de TESTIMONIOS (datos.js) y los que Jorge aprobó en su hoja (vía su Apps Script).
     El formulario envía la opinión al mismo Apps Script; nada se publica hasta que Jorge la aprueba. */
  const estrellasTxt = (n) => { n = Math.max(0, Math.min(5, Math.round(+n || 0))); return "★".repeat(n) + "☆".repeat(5 - n); };
  const pintarOpiniones = (lista) => {
    const ok = lista.filter((x) => x && String(x.texto || "").trim());
    $("lista-testimonios").innerHTML = ok.map((x) => `<figure class="testimonio">
        ${x.estrellas ? `<p class="estrellas" aria-label="${+x.estrellas} de 5 estrellas">${estrellasTxt(x.estrellas)}</p>` : ""}
        <blockquote>${esc(x.texto)}</blockquote><figcaption>${esc(x.nombre || "")}${x.ciudad ? ` · ${esc(x.ciudad)}` : ""}</figcaption></figure>`).join("");
    const con = ok.filter((x) => +x.estrellas >= 1);
    if (con.length) {
      const prom = con.reduce((t, x) => t + +x.estrellas, 0) / con.length;
      $("promedio").innerHTML = `<span class="estrellas" aria-hidden="true">${estrellasTxt(prom)}</span> <b>${prom.toFixed(1).replace(".", ",")}</b> de 5 · ${con.length} ${con.length === 1 ? "opinión" : "opiniones"}`;
      $("promedio").hidden = false;
    } else $("promedio").hidden = true;
    $("sin-opiniones").hidden = ok.length > 0;
  };
  let opiniones = (typeof TESTIMONIOS === "undefined" ? [] : TESTIMONIOS).slice();
  pintarOpiniones(opiniones);
  const urlScript = String(CALENDARIO.enlaceAceptar || "").trim();
  const cargarOpiniones = async () => {
    if (!urlScript) return;
    try {
      const r = await fetch(`${urlScript}${urlScript.includes("?") ? "&" : "?"}accion=opiniones&t=${Date.now()}`);
      const datos = await r.json();
      if (Array.isArray(datos)) pintarOpiniones(opiniones.concat(datos.map((x) => ({ nombre: x.nombre, ciudad: x.ciudad, estrellas: x.estrellas, texto: x.comentario }))));
    } catch (e) { console.warn("No se pudieron leer las opiniones aprobadas.", e); }
  };
  $("form-opinion").addEventListener("submit", async (e) => {
    e.preventDefault();
    const msg = $("op-mensaje"), btn = $("op-enviar");
    const est = (document.querySelector('input[name="estrellas"]:checked') || {}).value;
    const datos = { accion: "opinion", nombre: $("op-nombre").value.trim(), ciudad: $("op-ciudad").value.trim(), estrellas: est, comentario: $("op-texto").value.trim(), acepta: $("op-acepto").checked, web: $("op-web").value };
    msg.className = "error";
    if (!est) { msg.textContent = "Elige de 1 a 5 estrellas."; return; }
    if (!datos.nombre || !datos.comentario) { msg.textContent = "Escribe tu nombre y tu opinión."; return; }
    if (!datos.acepta) { msg.textContent = "Marca la casilla para que podamos publicar tu opinión."; return; }
    if (!urlScript) { msg.textContent = "Las opiniones se activan cuando el chef conecte su agenda. Mientras tanto, puedes contarnos por WhatsApp."; return; }
    btn.disabled = true; msg.textContent = "Enviando…";
    try {
      await fetch(urlScript, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(datos) });
      msg.className = "ok-msg";
      msg.textContent = "¡Gracias! Tu opinión aparecerá aquí cuando el chef la revise.";
      $("form-opinion").reset();
    } catch (err) {
      msg.textContent = "No se pudo enviar. Revisa tu conexión e inténtalo de nuevo.";
    } finally { btn.disabled = false; }
  });

  /* ---------- Botón flotante de WhatsApp ---------- */
  $("wa-flotante").href = `https://wa.me/${String(MARCA.whatsapp || "").replace(/\D/g, "")}?text=${encodeURIComponent(`Hola, quiero información sobre el chef privado de ${MARCA.nombre}.`)}`;

  /* ---------- Botón para volver arriba: aparece al bajar ---------- */
  const subir = $("subir");
  const verSubir = () => subir.classList.toggle("visible", window.scrollY > 600);
  window.addEventListener("scroll", verSubir, { passive: true });
  verSubir();

  pintar();
  opcionesFranja();
  actualizarEnlace();
  enlaceHotel();
  cargarHoja();
  cargarOpiniones();
}
