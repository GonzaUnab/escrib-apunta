// ===== REFERENCIAS A LA PÁGINA =====
const btnNueva = document.getElementById("btnNueva");
const form = document.getElementById("formMateria");
const lista = document.getElementById("listaMaterias");
const vistaCuaderno = document.getElementById("vistaCuaderno");

// ===== DATOS =====
// Tus cuadernos viven en el navegador, nadie más los ve
let materias = JSON.parse(localStorage.getItem("materias")) || [];
let materiaActual = null, hojaActual = null;

// Guarda todo en el navegador cada vez que cambia algo
function guardar() { localStorage.setItem("materias", JSON.stringify(materias)); }

// ===== CREAR MATERIA =====
btnNueva.onclick = () => form.classList.toggle("oculto");

form.onsubmit = (e) => {
  e.preventDefault(); // evita que la página se recargue
  materias.push({ id: Date.now(), nombre: nombre.value, color: color.value,
    tipo: tipo.value, hojas: [], tareas: [], fechas: [] });
  guardar(); mostrar(); form.reset(); form.classList.add("oculto");
};

// ===== PANTALLA PRINCIPAL =====
// Dibuja las tapas de los cuadernos
function mostrar() {
  lista.innerHTML = "";
  materias.forEach(m => {
    const div = document.createElement("div");
    div.className = "cuaderno";
    div.style.background = `linear-gradient(150deg, ${m.color}, #111827)`;
    div.innerHTML = `<button class="btnBorrar" title="Borrar cuaderno">🗑️</button>
      <h3>${m.nombre}</h3><p>${m.tipo}</p>`;

    // Tachito de la tapa: borra ese cuaderno entero
    div.querySelector(".btnBorrar").onclick = (e) => {
      e.stopPropagation(); // para que no se abra el cuaderno al borrar
      if (confirm("¿Borrar el cuaderno de " + m.nombre + " con todas sus hojas?")) {
        materias = materias.filter(x => x.id !== m.id);
        guardar(); mostrar();
      }
    };

    div.onclick = () => abrirCuaderno(m.id);
    lista.appendChild(div);
  });
}

// ===== CUADERNO ABIERTO =====
// Abre un cuaderno, su última hoja y su panel
function abrirCuaderno(id) {
  materiaActual = materias.find(m => m.id === id);
  // Por si es un cuaderno viejo que no tenía estas listas
  if (!materiaActual.hojas) materiaActual.hojas = [];
  if (!materiaActual.tareas) materiaActual.tareas = [];
  if (!materiaActual.fechas) materiaActual.fechas = [];
  if (materiaActual.hojas.length === 0) crearHoja();

  lista.classList.add("oculto"); form.classList.add("oculto");
  vistaCuaderno.classList.remove("oculto");
  tituloMateria.textContent = materiaActual.nombre;
  document.querySelector(".hojaPapel").className = "hojaPapel " + materiaActual.tipo;
  abrirHoja(materiaActual.hojas[materiaActual.hojas.length - 1].id);
  mostrarPanel();
}

// Crea una hoja nueva vacía con la fecha de hoy
function crearHoja() {
  const hoja = { id: Date.now(), titulo: "Nueva clase", contenido: "",
    fecha: new Date().toLocaleDateString("es-AR"), imagenes: [] };
  materiaActual.hojas.push(hoja); guardar(); return hoja;
}

// Muestra una hoja en pantalla
function abrirHoja(id) {
  hojaActual = materiaActual.hojas.find(h => h.id === id);
  tituloHoja.value = hojaActual.titulo;
  // Si es una hoja vieja sin formato, convierte los saltos de línea
  contenidoHoja.innerHTML = hojaActual.contenido.includes("<")
    ? hojaActual.contenido
    : hojaActual.contenido.replace(/\n/g, "<br>");
  fechaHoja.textContent = hojaActual.fecha;
  traduccion.classList.add("oculto"); // limpia la traducción anterior
  mostrarHojas();
  mostrarImagenes();
}

// Dibuja los botoncitos de las hojas
function mostrarHojas() {
  listaHojas.innerHTML = "";
  materiaActual.hojas.forEach(h => {
    const b = document.createElement("button");
    b.textContent = h.titulo;
    if (h.id === hojaActual.id) b.className = "activa";
    b.onclick = () => abrirHoja(h.id);
    listaHojas.appendChild(b);
  });
}

btnNuevaHoja.onclick = () => abrirHoja(crearHoja().id);

// Borrar hoja: si es la única, crea una vacía para no quedar sin hoja
btnBorrarHoja.onclick = () => {
  if (!confirm("¿Borrar esta hoja?")) return;
  materiaActual.hojas = materiaActual.hojas.filter(h => h.id !== hojaActual.id);
  if (materiaActual.hojas.length === 0) crearHoja();
  guardar();
  abrirHoja(materiaActual.hojas[materiaActual.hojas.length - 1].id);
};

btnVolver.onclick = () => {
  vistaCuaderno.classList.add("oculto");
  lista.classList.remove("oculto");
  mostrar();
};

// Guardado automático mientras escribís, guarda también el marcador
tituloHoja.oninput = e => { hojaActual.titulo = e.target.value; guardar(); mostrarHojas(); };
contenidoHoja.oninput = () => { hojaActual.contenido = contenidoHoja.innerHTML; guardar(); };

// ===== MARCADOR =====
// Seleccionás el texto y tocás un color
document.querySelectorAll(".colorMarcador").forEach(boton => {
  // Sin esto, al tocar el botón se pierde lo seleccionado
  boton.onmousedown = (e) => e.preventDefault();
  boton.onclick = () => {
    document.execCommand("hiliteColor", false, boton.dataset.color);
    hojaActual.contenido = contenidoHoja.innerHTML;
    guardar();
  };
});

// Borrar marca: vuelve el fondo a transparente
btnDesmarcar.onmousedown = (e) => e.preventDefault();
btnDesmarcar.onclick = () => {
  document.execCommand("hiliteColor", false, "transparent");
  hojaActual.contenido = contenidoHoja.innerHTML;
  guardar();
};

// ===== TAREAS Y FECHAS =====
// Muestra las tareas y fechas de la materia abierta
function mostrarPanel() {
  listaTareas.innerHTML = "";
  materiaActual.tareas.forEach(t => {
    const li = document.createElement("li");
    if (t.hecha) li.className = "hecha";
    li.innerHTML = `<input type="checkbox" ${t.hecha ? "checked" : ""}>
      <span>${t.texto}</span><small>${t.fecha || ""}</small><button>🗑️</button>`;
    li.querySelector("input").onchange = e => { t.hecha = e.target.checked; guardar(); mostrarPanel(); };
    li.querySelector("button").onclick = () => {
      materiaActual.tareas = materiaActual.tareas.filter(x => x.id !== t.id);
      guardar(); mostrarPanel();
    };
    listaTareas.appendChild(li);
  });

  listaFechas.innerHTML = "";
  // Ordena las fechas de la más cercana a la más lejana
  [...materiaActual.fechas].sort((a, b) => a.fecha.localeCompare(b.fecha)).forEach(f => {
    const dias = Math.ceil((new Date(f.fecha + "T00:00") - new Date().setHours(0, 0, 0, 0)) / 86400000);
    const cuando = dias === 0 ? "¡hoy!" : dias === 1 ? "mañana" : dias > 1 ? "en " + dias + " días" : "ya pasó";
    const li = document.createElement("li");
    li.innerHTML = `<span>📌 ${f.texto}</span><small>${f.fecha} · ${cuando}</small><button>🗑️</button>`;
    li.querySelector("button").onclick = () => {
      materiaActual.fechas = materiaActual.fechas.filter(x => x.id !== f.id);
      guardar(); mostrarPanel();
    };
    listaFechas.appendChild(li);
  });
}

// Agregar tarea y fecha a esta materia
formTarea.onsubmit = (e) => {
  e.preventDefault();
  materiaActual.tareas.push({ id: Date.now(), texto: textoTarea.value, fecha: fechaTarea.value, hecha: false });
  guardar(); mostrarPanel(); formTarea.reset();
};
formFecha.onsubmit = (e) => {
  e.preventDefault();
  materiaActual.fechas.push({ id: Date.now(), texto: textoFecha.value, fecha: fechaImportante.value });
  guardar(); mostrarPanel(); formFecha.reset();
};

// ===== BUSCADOR =====
// Busca en el título y contenido de todas las hojas de todas las materias
buscador.oninput = () => {
  const palabra = buscador.value.trim().toLowerCase();
  resultados.innerHTML = "";
  if (palabra.length < 2) return; // recién busca desde 2 letras

  let encontrados = 0;
  materias.forEach(m => {
    (m.hojas || []).forEach(h => {
      // Le saca las etiquetas del marcador para buscar solo el texto
      const textoHoja = h.contenido.replace(/<[^>]*>/g, " ");
      if ((h.titulo + " " + textoHoja).toLowerCase().includes(palabra)) {
        encontrados++;
        const b = document.createElement("button");
        b.innerHTML = `<small>${m.nombre} · ${h.titulo}</small><br>${textoHoja.slice(0, 110)}...`;
        b.onclick = () => {
          abrirCuaderno(m.id); abrirHoja(h.id);
          buscador.value = ""; resultados.innerHTML = "";
        };
        resultados.appendChild(b);
      }
    });
  });
  if (encontrados === 0) resultados.innerHTML = "<button>No se encontró nada con esa palabra</button>";
};

// ===== COPIA DE SEGURIDAD =====
// Descarga todos tus cuadernos en un archivo .json
btnDescargar.onclick = () => {
  const archivo = new Blob([JSON.stringify(materias, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(archivo);
  a.download = "mis-cuadernos-" + new Date().toISOString().slice(0, 10) + ".json";
  a.click();
};

// Restaura tus cuadernos desde ese archivo
archivoCopia.onchange = async () => {
  try {
    const datos = JSON.parse(await archivoCopia.files[0].text());
    if (!Array.isArray(datos)) throw new Error("formato");
    if (!confirm("Esto reemplaza tus cuadernos actuales por los de la copia. ¿Seguir?")) return;
    materias = datos; guardar(); mostrar();
    alert("Copia restaurada ✅");
  } catch { alert("Ese archivo no es una copia válida."); }
  archivoCopia.value = "";
};

// ===== IMÁGENES EN LA HOJA =====
// Muestra las imágenes de la hoja abierta
function mostrarImagenes() {
  galeria.innerHTML = "";
  (hojaActual.imagenes || []).forEach((src, i) => {
    const div = document.createElement("div");
    div.className = "foto";
    div.innerHTML = `<img src="${src}"><button>🗑️</button>`;
    div.querySelector("button").onclick = () => {
      hojaActual.imagenes.splice(i, 1); guardar(); mostrarImagenes();
    };
    galeria.appendChild(div);
  });
}

// Achica la imagen antes de guardarla para no llenar el navegador
function agregarImagen(archivo) {
  const img = new Image();
  img.onload = () => {
    const escala = Math.min(1, 1200 / img.width);
    const lienzo = document.createElement("canvas");
    lienzo.width = img.width * escala;
    lienzo.height = img.height * escala;
    lienzo.getContext("2d").drawImage(img, 0, 0, lienzo.width, lienzo.height);
    if (!hojaActual.imagenes) hojaActual.imagenes = [];
    hojaActual.imagenes.push(lienzo.toDataURL("image/jpeg", 0.8));
    try { guardar(); } catch { alert("No hay más espacio en el navegador para imágenes."); }
    mostrarImagenes();
  };
  img.src = URL.createObjectURL(archivo);
}

// Botón imagen y pegar con Ctrl + V adentro de la hoja
archivoImagen.onchange = () => { agregarImagen(archivoImagen.files[0]); archivoImagen.value = ""; };
contenidoHoja.onpaste = (e) => {
  const archivo = [...e.clipboardData.files].find(f => f.type.startsWith("image/"));
  if (archivo) { e.preventDefault(); agregarImagen(archivo); return; }
  // Si pegás texto, lo pega limpio sin formatos raros de otras páginas
  e.preventDefault();
  document.execCommand("insertText", false, e.clipboardData.getData("text/plain"));
};

// ===== DICTADO POR VOZ =====
// Respeta el idioma elegido, anda en Google Chrome
const Reconocimiento = window.SpeechRecognition || window.webkitSpeechRecognition;
let reconocimiento = null, escuchando = false;
if (Reconocimiento) {
  reconocimiento = new Reconocimiento();
  reconocimiento.continuous = true;
  reconocimiento.onresult = (e) => {
    let texto = "";
    for (let i = e.resultIndex; i < e.results.length; i++)
      if (e.results[i].isFinal) texto += e.results[i][0].transcript + " ";
    contenidoHoja.append(document.createTextNode(texto));
    hojaActual.contenido = contenidoHoja.innerHTML;
    guardar();
  };
  reconocimiento.onend = () => { escuchando = false; btnDictar.textContent = "🎤 Dictar"; };
}
btnDictar.onclick = () => {
  if (!reconocimiento) return alert("El dictado anda en Google Chrome.");
  if (escuchando) reconocimiento.stop();
  else {
    reconocimiento.lang = idiomaDictado.value; // es-AR o en-US
    reconocimiento.start();
    escuchando = true;
    btnDictar.textContent = "⏹️ Parar";
  }
};

// ===== TRADUCTOR =====
// Usa el traductor de Google, gratis y sin clave
btnTraducir.onclick = async () => {
  const texto = contenidoHoja.innerText.trim();
  if (!texto) return alert("Primero escribí o dictá algo en la hoja.");
  const [origen, destino] = direccionTraduccion.value.split("|"); // separa "es|en"
  traduccion.classList.remove("oculto");
  traduccion.textContent = "Traduciendo...";
  try {
    const url = "https://translate.googleapis.com/translate_a/single?client=gtx&sl=" +
      origen + "&tl=" + destino + "&dt=t&q=" + encodeURIComponent(texto);
    const datos = await (await fetch(url)).json();
    // Google devuelve la traducción partida en pedazos, los unimos
    let resultado = "";
    datos[0].forEach(pedazo => { if (pedazo[0]) resultado += pedazo[0]; });
    traduccion.textContent = "🌐 " + resultado;
  } catch (error) {
    traduccion.textContent = "No se pudo traducir. Error: " + error.message;
  }
};

// ===== EXPORTAR PDF =====
// Abre la ventana de imprimir, ahí elegís Guardar como PDF
btnExportar.onclick = () => window.print();

// ===== MODO OSCURO =====
// Se acuerda de tu elección para la próxima vez
if (localStorage.getItem("tema") === "oscuro") document.body.classList.add("oscuro");
btnTema.textContent = document.body.classList.contains("oscuro") ? "☀️" : "🌙";
btnTema.onclick = () => {
  const oscuro = document.body.classList.toggle("oscuro");
  localStorage.setItem("tema", oscuro ? "oscuro" : "claro");
  btnTema.textContent = oscuro ? "☀️" : "🌙";
};

// Al abrir la app, dibuja los cuadernos guardados

// FORMATO: negrita, cursiva y subrayado sobre lo seleccionado
document.querySelectorAll(".btnFormato").forEach(boton => {
  boton.onmousedown = (e) => e.preventDefault(); // no perder la selección
  boton.onclick = () => {
    document.execCommand(boton.dataset.comando, false, null);
    hojaActual.contenido = contenidoHoja.innerHTML;
    guardar();
  };
});

// REPASO: junta todo lo marcado de todas las hojas de la materia
btnRepaso.onclick = () => {
  listaRepaso.innerHTML = "";
  let total = 0;

  materiaActual.hojas.forEach(h => {
    // Lee el contenido de la hoja como si fuera una página
    const doc = new DOMParser().parseFromString(h.contenido, "text/html");
    const marcados = [...doc.querySelectorAll("span, font")].filter(el =>
      el.style.backgroundColor &&
      el.style.backgroundColor !== "transparent" &&
      el.textContent.trim() &&
      !el.querySelector("span, font") // evita repetir si hay marcas adentro de marcas
    );
    if (marcados.length === 0) return;

    total += marcados.length;
    const titulo = document.createElement("h4");
    titulo.textContent = "📄 " + h.titulo;
    listaRepaso.appendChild(titulo);

    const ul = document.createElement("ul");
    marcados.forEach(el => {
      const li = document.createElement("li");
      const span = document.createElement("span");
      span.textContent = el.textContent.trim();
      span.style.backgroundColor = el.style.backgroundColor; // conserva tu color
      li.appendChild(span);
      ul.appendChild(li);
    });
    listaRepaso.appendChild(ul);
  });

  if (total === 0) listaRepaso.innerHTML = "<p>Todavía no marcaste nada en esta materia. Seleccioná lo importante y tocá un color 🖍️</p>";
  repaso.classList.remove("oculto");
  repaso.scrollIntoView({ behavior: "smooth" });
};

btnCerrarRepaso.onclick = () => repaso.classList.add("oculto");

mostrar();