/* ==========================================================================
   Organically · Chef privado
   AQUÍ se edita todo el contenido de la página: contacto, servicios, platos,
   pasos y fechas ocupadas. No hace falta tocar app.js ni index.html.
   Lo que dice "POR DEFINIR" o null es un espacio para poner el dato real.
   ========================================================================== */

const MARCA = {
  nombre: "Organically",
  subtitulo: "Chef privado",
  // WhatsApp que recibe las reservas: solo dígitos, con el 57 adelante. Ejemplo: "573001234567"
  // Mientras esté vacío, el botón abre WhatsApp para que la persona elija a quién enviar.
  whatsapp: "573136586057",
  // Zona de servicio: el texto que sale en la portada y el pie...
  // zonaPrincipal es donde más trabaja el chef; zonasSecundarias salen como "También llegamos a".
  zonaPrincipal: "Quindío",
  zonasSecundarias: "Risaralda, Cartago y Alcalá (Valle del Cauca)",
  zona: "Quindío, Risaralda, Cartago y Alcalá",   // forma corta, para los avisos
  // ...y las opciones del campo "Zona" del formulario de reserva (la principal primero).
  zonas: ["Quindío", "Risaralda", "Cartago (Valle del Cauca)", "Alcalá (Valle del Cauca)"],
  // CORREO Y REDES: se llenan cuando estén creados. Vacío = sale "por definir" en el pie.
  correo: "organicallychefprivado@gmail.com",
  instagram: "",   // Usuario sin @. Ejemplo: "organically.chef"
  // Facebook: el nombre de usuario de la página o su enlace completo (https://...).
  facebook: "https://www.facebook.com/profile.php?id=61598055997496",
  facebookTexto: "Organically Chef Privado",
  tiktok: ""       // Opcional. Usuario sin @. Vacío = no se muestra
};

/* Foto de la portada (carpeta img/fotos/). */
const PORTADA = { foto: "chef-con-ceviches.jpg", texto: "El chef con dos platos de ceviche recién servidos" };

/* Paquetes para casas (camino "Para tu casa").
   id: no lo cambies una vez publicado. foto: archivo de img/fotos/ (o null).
   personas: rango de referencia, edítalo libremente.
   precio: null muestra "Precio a consultar". Para poner precio escribe el texto tal cual:
           "Desde $ 000.000 por persona" */
const SERVICIOS = [
  {
    id: "cena-intima",
    foto: "sirviendo-a-invitado.jpg",
    nombre: "Cena íntima",
    personas: "2 a 6 personas",
    texto: "Una cena para una ocasión especial: aniversario, pedida de mano o una noche entre amigos.",
    incluye: ["Menú de la carta o personalizado", "Ingredientes orgánicos y de temporada", "Servicio a la mesa y cocina limpia al final"],
    precio: null
  },
  {
    id: "celebracion",
    foto: "flambeado.jpg",
    nombre: "Celebración",
    personas: "8 a 20 personas",
    texto: "Cumpleaños, reuniones familiares y cenas de fin de año, con cocina en vivo frente a tus invitados.",
    incluye: ["Menú de degustación o platos para compartir", "Cocina en vivo y flambeado", "Maridaje sugerido"],
    precio: null
  },
  {
    id: "evento-grande",
    foto: "sirviendo-ceviches.jpg",
    nombre: "Evento grande",
    personas: "25 a 60 personas",
    texto: "Bodas pequeñas, reuniones de empresa y fiestas en casa o en finca.",
    incluye: ["Catering para el evento: estaciones o menú servido", "Equipo de servicio según el número de invitados", "Montaje y coordinación el día del evento"],
    precio: null
  },
  {
    id: "finca",
    foto: "cocina-abierta.jpg",
    nombre: "Fin de semana en finca",
    personas: "2 a 12 personas",
    texto: "Desayunos, almuerzos y cenas durante tu estadía en la finca o la casa de descanso que alquilaste.",
    incluye: ["Un día o la estadía completa", "Menús según gustos, alergias y dietas", "Compras y logística a cargo del chef"],
    precio: null
  },
  {
    id: "clases",
    foto: "emplatado-blanco-y-negro.jpg",
    nombre: "Clases personalizadas de cocina, pastelería y panadería",
    personas: null,
    texto: "Clases personalizadas en tu casa: aprende con el chef las técnicas y recetas que quieras.",
    incluye: ["Tema a tu gusto: cocina, pastelería o panadería", "Para ti solo o en grupo", "Ingredientes y recetas incluidos en la clase"],
    precio: null
  }
];

/* ---------------------------------------------------------------------------
   PARA HOTELES
   Aquí no se muestran precios: el hotel pide cotización por WhatsApp.
   --------------------------------------------------------------------------- */
const HOTELES = {
  foto: "cocina-frente-a-invitados.jpg",
  fotoTexto: "El chef cocina frente a la mesa de invitados",
  insignia: {
    titulo: "Chef privado y muestra de café regional",
    texto: "Una cena exquisita adaptada a las preferencias de tus huéspedes y, antes de la cena, una muestra de café especial de la región con demostración en vivo del método de filtrado. La muestra de café va incluida como valor añadido. Pensada para hoteles campestres de la zona cafetera."
  },
  texto: "Llevamos la experiencia de un chef privado a tu hotel: cenas a la medida de tus huéspedes, por noche, por evento o por temporada.",
  beneficios: [
    { titulo: "Una experiencia de lujo sin montar cocina", texto: "Cenas privadas y cocina en vivo para tus huéspedes, sin contratar personal fijo." },
    { titulo: "Por noche, por evento o por temporada", texto: "Para una cena especial, un fin de semana o la temporada alta." },
    { titulo: "Menús a la medida del hotel", texto: "Ingredientes orgánicos y de temporada, ajustados a tus huéspedes." }
  ],
  // Opciones del campo "Tipo de servicio" del formulario de cotización
  servicios: [
    "Cena de chef privado con muestra de café regional",
    "Cena privada para huéspedes",
    "Cocina en vivo y flambeado",
    "Desayunos o brunch para suites y villas",
    "Evento o celebración del hotel",
    "Temporada o servicio recurrente"
  ]
};

/* Sobre el chef: la biografía de Jorge, en primera persona. */
const SOBRE_CHEF = {
  foto: "chef-con-plato.jpg",
  fotoTexto: "Jorge Jaramillo presenta un plato",
  nombre: "Jorge Jaramillo",
  texto: "Soy Jorge Jaramillo, chef profesional con más de 15 años de experiencia. Mi carrera comenzó en hoteles como Hilton, Hyatt y Marriott, donde trabajé con chefs de renombre. Mi cocina se basa en la frescura de los ingredientes, la creatividad en la presentación y el equilibrio de sabores en cada plato. Estoy ansioso por trabajar contigo y crear momentos inolvidables a través de la comida.",
  // Los servicios que el chef presta hoy (de su portafolio). Salen debajo de la biografía.
  servicios: ["Chef privado", "Menús personalizados", "Catering para eventos", "Menús de degustación", "Clases personalizadas de cocina, pastelería y panadería"]
};

/* Menús de Jorge (de su portafolio). Cada menú tiene opciones; cada opción, sus líneas.
   Una línea puede ser solo texto ("Pizza margarita") o llevar etiqueta: { t: "Entrada", v: "Ensalada caprese" }.
   acompanantes es opcional y sale aparte como "Acompañado de".
   El cliente elige menú y opción al reservar, y va en el mensaje de WhatsApp. */
const MENUS = [
  {
    id: "parrilla",
    nombre: "Parrilla",
    opciones: [
      { nombre: "Opción 1", platos: ["Bife de chorizo", "Filete de pechuga", "Chorizo"], acompanantes: ["Papa papillote", "Mazorca dulce", "Guacamole", "Sour cream"] },
      { nombre: "Opción 2", platos: ["Punta de anca", "Lomo de cerdo", "Chorizo"], acompanantes: ["Papa papillote", "Verduras asadas", "Chimichurri", "Sour cream"] },
      { nombre: "Opción 3", platos: ["Papillote de pescado a la parrilla en verduras asadas", "Brochetas de camarones marinados en alioli y especias"], acompanantes: ["Papa papillote", "Mazorca dulce", "Chimichurri", "Sour cream"] }
    ]
  },
  {
    id: "degustacion",
    nombre: "Degustación",
    opciones: [
      { nombre: "Opción 1 · Colombiano", platos: ["Marranitas de maíz", "Arepas de queso criollo", "Dips con guacamole, hogao y salsa de ajo"] },
      { nombre: "Opción 2 · Internacional", platos: ["Canapé de queso hilado y cebolla caramelizada", "Cebiche de mango", "Macarrones con queso", "Quesadillas de fresas con chocolate"] },
      { nombre: "Opción 3 · Italiano", platos: ["Bruschetta al pomodoro", "Pizza margarita", "Pasta alla Norma"] }
    ]
  },
  {
    id: "vegetariano",
    nombre: "Vegetariano",
    opciones: [
      { nombre: "Opción 1", platos: [{ t: "Entrada", v: "Ensalada caprese" }, { t: "Plato fuerte", v: "Tacos de frijol en salsa verde" }, { t: "Postre", v: "Pie de limón" }] },
      { nombre: "Opción 2", platos: [{ t: "Entrada", v: "Crema de calabaza con crotones de ajo" }, { t: "Plato fuerte", v: "Pasta primavera" }, { t: "Postre", v: "Pie de limón" }] },
      { nombre: "Opción 3", platos: [{ t: "Entrada", v: "Ensalada fría de garbanzos con verduras salteadas" }, { t: "Plato fuerte", v: "Lasagna de verduras" }, { t: "Postre", v: "Pie de limón" }] }
    ]
  }
];

/* Galería: fotos de img/fotos/ en el orden en que se muestran.
   texto: descripción corta (la lee el celular a personas ciegas y sale si la foto no carga).
   Para agregar una foto, cópiala a img/fotos/ y súmala aquí. */
const GALERIA = [
  { foto: "chef-con-plato.jpg", texto: "El chef presenta un plato" },
  { foto: "ceviche.jpg", texto: "Ceviche con plátano, cebolla morada y hojas verdes" },
  { foto: "flambeado-2.jpg", texto: "Flambeado frente a los invitados" },
  { foto: "emplatado-blanco-y-negro.jpg", texto: "Emplatado con manga, a detalle" },
  { foto: "cocina-frente-a-invitados.jpg", texto: "El chef cocina frente a la mesa de invitados" },
  { foto: "sirviendo-postre.jpg", texto: "Una invitada recibe su plato" },
  { foto: "salsa-en-vivo.jpg", texto: "Salsa servida al momento sobre el plato" },
  { foto: "ceviche-terminado.jpg", texto: "Toque final al ceviche" },
  { foto: "sirviendo-ceviches.jpg", texto: "Ceviches listos para la mesa" },
  { foto: "preparando-entradas.jpg", texto: "Preparación de las entradas" },
  { foto: "sirviendo-a-invitado-2.jpg", texto: "El chef sirve a un invitado" },
  { foto: "flambeado-3.jpg", texto: "Flambeado en la cocina abierta" }
];

/* PREGUNTAS FRECUENTES
   r: la respuesta. Las que dicen "" (vacío) dependen de Jorge y NO se muestran
   hasta que escribas la respuesta real entre las comillas. */
const PREGUNTAS = [
  { p: "¿Cómo reservo?", r: "Elige en el calendario el día y la franja (desayuno, almuerzo o cena), escoge paquete y menú, y toca Reservar por WhatsApp. La reserva queda confirmada cuando el chef te responde." },
  { p: "¿En qué zonas trabaja el chef?", r: "Principalmente en todo el Quindío. También llegamos a Risaralda, Cartago y Alcalá (Valle del Cauca)." },
  { p: "¿Qué franjas puedo reservar?", r: "Desayuno, almuerzo o cena. Por el tiempo de traslado, el mismo día el chef puede atender un desayuno y una cena, pero un almuerzo ocupa el día completo. El calendario te muestra qué queda libre." },
  { p: "¿Puedo elegir el menú?", r: "Sí. Tenemos tres cartas, Parrilla, Degustación y Vegetariano, cada una con tres opciones. También armamos un menú personalizado contigo." },
  { p: "¿Cuánto cuesta?", r: "Depende del paquete, el menú y el número de invitados. Te damos el precio por WhatsApp cuando nos escribes." },
  { p: "¿Por qué piden mi ubicación?", r: "Para llegar sin perdernos y por seguridad. Solo tienes que tocar el botón Usar mi ubicación estando en el sitio donde será el servicio, y permitir el acceso a la ubicación." },
  { p: "¿Trabajan con hoteles?", r: "Sí. Los hoteles piden una cotización desde la sección Para hoteles, con la opción de cena de chef privado y muestra de café de la región." },
  { p: "¿Con cuánta anticipación debo reservar?", r: "Con al menos 24 horas antes de la franja que elijas: desayuno, almuerzo o cena. Pasado ese tiempo, la franja aparece cerrada en el calendario." },
  // Por confirmar con Jorge (no se muestran mientras estén vacías):
  { p: "¿El chef lleva la vajilla y los utensilios?", r: "" },
  { p: "¿Cuánto dura el servicio?", r: "" },
  { p: "¿Para cuántas personas como máximo?", r: "" },
  { p: "¿Hay que dar un abono para reservar?", r: "" }
];

/* TESTIMONIOS: las opiniones llegan solas con el formulario de la página y Jorge las aprueba en su hoja
   (ver README, "Opiniones y estrellas"). Aquí puedes poner a mano opiniones reales, con permiso del cliente.
   Ejemplo: { nombre: "María G.", ciudad: "Armenia", estrellas: 5, texto: "Lo que dijo el cliente, tal cual." } */
const TESTIMONIOS = [];

/* Cómo funciona: los pasos de la reserva, en orden. */
const PASOS = [
  { titulo: "Elige día y franja", texto: "En el calendario ves qué desayunos, almuerzos y cenas tiene libres el chef." },
  { titulo: "Escoge paquete y menú", texto: "El botón de reservar arma el WhatsApp con la fecha, la franja, el paquete, el menú y los invitados." },
  { titulo: "Diseñamos el menú contigo", texto: "Ajustamos platos, alergias y presupuesto antes de confirmar." },
  { titulo: "El chef cocina donde estés", texto: "En tu casa, la villa o el hotel. Tú solo te sientas a la mesa." }
];

/* ---------------------------------------------------------------------------
   CALENDARIO POR FRANJAS (desayuno, almuerzo y cena)
   Cada día tiene franjas. Por los traslados, algunas no caben el mismo día (ver "choques").
   --------------------------------------------------------------------------- */
const CALENDARIO = {
  // Franjas del día. hora es opcional: si la pones, sale debajo del nombre. Ej. "12:00 a 3:00 p. m."
  // inicio: hora en que empieza la franja (formato 24 h). Desde ahí se cuentan las horas de anticipación.
  franjas: [
    { id: "desayuno", nombre: "Desayuno", hora: "", inicio: "8:00" },
    { id: "almuerzo", nombre: "Almuerzo", hora: "", inicio: "12:00" },
    { id: "cena", nombre: "Cena", hora: "", inicio: "19:00" }
  ],

  // HOJA DE JORGE: enlace CSV de la hoja de Google publicada (ver README, "Para Jorge").
  // Se ve así: "https://docs.google.com/spreadsheets/d/e/2PACX-.../pub?gid=0&single=true&output=csv"
  hojaCSV: "https://script.google.com/macros/s/AKfycbx0Uq7RxYDcEmYmOQ9yUnMPLXbnxC0OJ9b-BADRQLW_FMQcvVDU4iC4D74a1FlHjVSg/exec?accion=agenda",

  // ENLACE DE ACEPTAR: dirección de la app web de Apps Script de Jorge (ver README, "Para Jorge").
  // Va dentro del mensaje de WhatsApp para que Jorge acepte o rechace con un toque y su clave.
  // Se ve así: "https://script.google.com/macros/s/AKfy.../exec"
  enlaceAceptar: "https://script.google.com/macros/s/AKfycbx0Uq7RxYDcEmYmOQ9yUnMPLXbnxC0OJ9b-BADRQLW_FMQcvVDU4iC4D74a1FlHjVSg/exec",

  // Respaldo local: solo se usa si la hoja de Jorge no responde. Las reservas se manejan en la hoja.
  // "AAAA-MM-DD" sola ocupa el día entero; "AAAA-MM-DD cena" ocupa solo esa franja.
  ocupadas: [],
  pendientes: [],

  // Franjas que no caben el mismo día por los traslados: si una está reservada (o pendiente),
  // las de su lista quedan no disponibles. Desayuno y cena sí caben el mismo día; el almuerzo ocupa el día.
  choques: { desayuno: ["almuerzo"], almuerzo: ["desayuno", "cena"], cena: ["almuerzo"] },

  sinServicio: [],     // días de la semana sin servicio: 0 = domingo … 6 = sábado
  anticipacion: 0,     // días completos de anticipación (0 = se usa solo horasAnticipacion)
  horasAnticipacion: 24, // cada franja se reserva al menos 24 horas antes de su hora de inicio
  mesesAdelante: 6     // hasta cuántos meses hacia adelante se puede mirar
};
