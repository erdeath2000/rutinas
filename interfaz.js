/**
 * Módulo de interfaz de usuario y gestión de eventos del DOM.
 */
document.addEventListener("DOMContentLoaded", () => {
  const estado = {
    rutinas: [],
    rutinaEnEdicion: null,
    esEdicion: false,
    entrenoActivo: null
  };

  // Referencias del DOM
  const vistaPrincipal = document.getElementById("vista-principal");
  const vistaEditor = document.getElementById("vista-editor");
  const vistaEntrenamiento = document.getElementById("vista-entrenamiento");
  const listaRutinasEl = document.getElementById("lista-rutinas");
  const estadoVacioEl = document.getElementById("estado-vacio");
  const tituloCabecera = document.getElementById("titulo-cabecera");
  const botonVolver = document.getElementById("boton-volver");
  const botonNuevaCabecera = document.getElementById("boton-nueva-rutina-cabecera");
  const botonCrearPrimera = document.getElementById("boton-crear-primera");

  const formularioRutina = document.getElementById("formulario-rutina");
  const inputNombreRutina = document.getElementById("nombre-rutina");
  const inputDescripcionRutina = document.getElementById("descripcion-rutina");
  const listaEjerciciosEditor = document.getElementById("lista-ejercicios-editor");
  const botonAgregarEjercicio = document.getElementById("boton-agregar-ejercicio");
  const botonCancelarEdicion = document.getElementById("boton-cancelar-edicion");
  const botonExportar = document.getElementById("boton-exportar");
  const botonImportar = document.getElementById("boton-importar");
  const inputImportarRutinas = document.getElementById("input-importar-rutinas");
  const cronometroSesionEl = document.getElementById("cronometro-sesion");
  const contadorSeriesEl = document.getElementById("contador-series");
  const barraProgresoRellenoEl = document.getElementById("barra-progreso-relleno");
  const listaEjerciciosEntreno = document.getElementById("lista-ejercicios-entreno");
  const panelDescansoEl = document.getElementById("panel-descanso");
  const tiempoDescansoEl = document.getElementById("tiempo-descanso");
  const botonSumarDescanso = document.getElementById("boton-sumar-descanso");
  const botonSaltarDescanso = document.getElementById("boton-saltar-descanso");
  const botonFinalizarEntreno = document.getElementById("boton-finalizar-entreno");
  const contenedorToast = document.getElementById("contenedor-toast");

  /**
   * Muestra un mensaje temporal en pantalla.
   * @param {string} mensaje
   * @param {"info"|"exito"|"error"} tipo
   */
  function mostrarNotificacion(mensaje, tipo = "info") {
    const toast = document.createElement("div");
    toast.className = `toast ${tipo}`;
    toast.textContent = mensaje;
    contenedorToast.appendChild(toast);

    setTimeout(() => {
      toast.remove();
    }, 3000);
  }

  /**
   * Escapa texto para evitar inyección HTML al renderizar plantillas.
   * @param {string} texto
   * @returns {string}
   */
  function escaparHtml(texto) {
    const div = document.createElement("div");
    div.textContent = texto ?? "";
    return div.innerHTML;
  }

  /**
   * Cambia entre la vista principal, el editor y el modo entrenamiento.
   * @param {"principal"|"editor"|"entrenamiento"} vista
   */
  function cambiarVista(vista) {
    vistaPrincipal.classList.toggle("oculto", vista !== "principal");
    vistaEditor.classList.toggle("oculto", vista !== "editor");
    vistaEntrenamiento.classList.toggle("oculto", vista !== "entrenamiento");

    const enPrincipal = vista === "principal";
    botonVolver.classList.toggle("oculto", enPrincipal);
    botonNuevaCabecera.classList.toggle("oculto", !enPrincipal);

    if (vista === "editor") {
      tituloCabecera.textContent = estado.esEdicion ? "Editar Rutina" : "Nueva Rutina";
    } else if (vista === "entrenamiento" && estado.entrenoActivo) {
      tituloCabecera.textContent = estado.entrenoActivo.rutina.nombre;
    } else {
      tituloCabecera.textContent = "Mis Rutinas";
    }
  }

  /**
   * Renderiza la pantalla principal con todas las rutinas creadas.
   */
  function renderizarListaRutinas() {
    listaRutinasEl.innerHTML = "";

    if (estado.rutinas.length === 0) {
      estadoVacioEl.classList.remove("oculto");
      return;
    }

    estadoVacioEl.classList.add("oculto");

    estado.rutinas.forEach((rutina) => {
      const totalEjercicios = rutina.ejercicios.length;
      const totalNiveles = rutina.ejercicios.reduce(
        (acum, ej) => acum + ej.niveles.length,
        0
      );

      const tarjeta = document.createElement("article");
      tarjeta.className = "tarjeta-rutina";
      tarjeta.innerHTML = `
        <div class="tarjeta-rutina-cabecera">
          <div>
            <h2 class="tarjeta-rutina-titulo">${escaparHtml(rutina.nombre)}</h2>
            ${
              rutina.descripcion
                ? `<p class="tarjeta-rutina-descripcion">${escaparHtml(rutina.descripcion)}</p>`
                : ""
            }
          </div>
        </div>
        <div class="tarjeta-rutina-meta">
          <span class="etiqueta-meta">${totalEjercicios} ${totalEjercicios === 1 ? "ejercicio" : "ejercicios"}</span>
          <span class="etiqueta-meta">${totalNiveles} ${totalNiveles === 1 ? "nivel" : "niveles"} en total</span>
        </div>
        <div class="tarjeta-rutina-acciones">
          <button type="button" class="boton-play-rutina" data-accion="play" data-id="${rutina.id}">
            ▶ PLAY · ENTRENAR
          </button>
          <button type="button" class="boton-secundario" data-accion="editar" data-id="${rutina.id}">
            Editar
          </button>
          <button type="button" class="boton-peligro-suave" data-accion="eliminar" data-id="${rutina.id}">
            Eliminar
          </button>
        </div>
      `;

      listaRutinasEl.appendChild(tarjeta);
    });
  }

  /**
   * Crea el HTML de las filas de 5 columnas para un nivel concreto.
   * @param {Object} ejercicio
   * @param {Object} nivel
   * @returns {string}
   */
  function construirFilasNivelHtml(ejercicio, nivel) {
    return nivel.filas
      .map(
        (fila, indiceFila) => `
        <div class="fila-5-columnas" data-indice-fila="${indiceFila}">
          <input type="text" placeholder="1" value="${escaparHtml(fila.serie)}" data-campo="serie" aria-label="Serie" />
          <input type="text" placeholder="20kg" value="${escaparHtml(fila.peso)}" data-campo="peso" aria-label="Peso" />
          <input type="text" placeholder="12" value="${escaparHtml(fila.repeticiones)}" data-campo="repeticiones" aria-label="Repeticiones" />
          <input type="text" placeholder="45s" value="${escaparHtml(fila.duracion)}" data-campo="duracion" aria-label="Duración" />
          <input type="text" placeholder="60s" value="${escaparHtml(fila.descanso)}" data-campo="descanso" aria-label="Descanso" />
          <button type="button" class="boton-duplicar-fila" data-accion="duplicar-fila" data-ejercicio-id="${ejercicio.id}" data-indice-fila="${indiceFila}" title="Duplicar serie" aria-label="Duplicar serie">
            ⧉
          </button>
          <button type="button" class="boton-eliminar-fila" data-accion="eliminar-fila" data-ejercicio-id="${ejercicio.id}" data-indice-fila="${indiceFila}" title="Quitar fila" aria-label="Quitar fila">
            ×
          </button>
        </div>
      `
      )
      .join("");
  }

  /**
   * Renderiza los ejercicios, niveles y las 5 columnas dentro del editor.
   */
  function renderizarEjerciciosEditor() {
    listaEjerciciosEditor.innerHTML = "";

    estado.rutinaEnEdicion.ejercicios.forEach((ejercicio, indiceEj) => {
      const nivelActual =
        ejercicio.niveles.find((n) => n.numero === ejercicio.nivelActivo) ||
        ejercicio.niveles[0];

      const pestanasNivelesHtml = ejercicio.niveles
        .map(
          (nivel) => `
          <button
            type="button"
            class="pestana-nivel ${nivel.numero === nivelActual.numero ? "activa" : ""}"
            data-accion="seleccionar-nivel"
            data-ejercicio-id="${ejercicio.id}"
            data-nivel="${nivel.numero}"
          >
            Nivel ${nivel.numero}
          </button>
        `
        )
        .join("");

      const tarjeta = document.createElement("article");
      tarjeta.className = "tarjeta-ejercicio";
      tarjeta.dataset.ejercicioId = ejercicio.id;

      tarjeta.innerHTML = `
        <div class="ejercicio-cabecera">
          <input
            type="text"
            placeholder="Nombre del ejercicio ${indiceEj + 1} (ej. Sentadilla)"
            value="${escaparHtml(ejercicio.nombre)}"
            data-accion="nombre-ejercicio"
            data-ejercicio-id="${ejercicio.id}"
            required
          />
          <button
            type="button"
            class="boton-peligro-suave"
            data-accion="eliminar-ejercicio"
            data-ejercicio-id="${ejercicio.id}"
            title="Eliminar ejercicio"
          >
            Quitar
          </button>
        </div>

        <div class="niveles-barra">
          ${pestanasNivelesHtml}
          <button
            type="button"
            class="boton-nuevo-nivel"
            data-accion="agregar-nivel"
            data-ejercicio-id="${ejercicio.id}"
          >
            + Nivel ${ejercicio.niveles.length + 1}
          </button>
        </div>

        <div class="contenedor-nivel-activo">
          <div class="nivel-titulo-fila">
            <span>Nivel ${nivelActual.numero}</span>
            ${
              ejercicio.niveles.length > 1
                ? `<button type="button" class="boton-peligro-suave" data-accion="eliminar-nivel" data-ejercicio-id="${ejercicio.id}" data-nivel="${nivelActual.numero}">Eliminar nivel</button>`
                : ""
            }
          </div>

          <div class="tabla-5-columnas-cabecera">
            <span>Serie</span>
            <span>Peso</span>
            <span>Reps</span>
            <span>Duración</span>
            <span>Descanso</span>
            <span></span>
            <span></span>
          </div>

          ${construirFilasNivelHtml(ejercicio, nivelActual)}

          <div class="acciones-nivel-pie">
            <button
              type="button"
              class="boton-agregar-fila"
              data-accion="agregar-fila"
              data-ejercicio-id="${ejercicio.id}"
            >
              + Serie vacía
            </button>
            <button
              type="button"
              class="boton-duplicar-ultima"
              data-accion="duplicar-ultima-fila"
              data-ejercicio-id="${ejercicio.id}"
            >
              ⧉ Duplicar última
            </button>
          </div>
        </div>
      `;

      listaEjerciciosEditor.appendChild(tarjeta);
    });
  }

  /**
   * Abre el editor para crear una rutina nueva o editar una existente.
   * @param {Object|null} rutinaExistente
   */
  function abrirEditor(rutinaExistente = null) {
    try {
      if (rutinaExistente) {
        estado.esEdicion = true;
        estado.rutinaEnEdicion = LogicaRutinas.clonarObjeto(rutinaExistente);
      } else {
        estado.esEdicion = false;
        estado.rutinaEnEdicion = LogicaRutinas.crearRutinaNueva();
      }

      inputNombreRutina.value = estado.rutinaEnEdicion.nombre;
      inputDescripcionRutina.value = estado.rutinaEnEdicion.descripcion || "";
      renderizarEjerciciosEditor();
      cambiarVista("editor");
    } catch (error) {
      mostrarNotificacion(error.message || "Error al abrir el editor.", "error");
    }
  }

  /**
   * Busca un ejercicio dentro de la rutina actualmente en edición.
   * @param {string} ejercicioId
   * @returns {Object|undefined}
   */
  function buscarEjercicioEnEdicion(ejercicioId) {
    return estado.rutinaEnEdicion.ejercicios.find((ej) => ej.id === ejercicioId);
  }

  /**
   * Registra el Service Worker para habilitar modo offline e instalación PWA.
   */
  async function registrarServiceWorker() {
    if (!("serviceWorker" in navigator)) {
      return;
    }
    try {
      await navigator.serviceWorker.register("./sw.js");
    } catch (error) {
      console.error("No se pudo registrar el Service Worker:", error);
    }
  }

  /**
   * Inicializa la aplicación cargando las rutinas guardadas.
   */
  function inicializar() {
    try {
      estado.rutinas = AlmacenamientoRutinas.obtenerRutinas();
      renderizarListaRutinas();
      registrarServiceWorker();
    } catch (error) {
      mostrarNotificacion(error.message, "error");
    }
  }

  // Eventos de navegación y creación
  botonNuevaCabecera.addEventListener("click", () => abrirEditor(null));
  botonCrearPrimera.addEventListener("click", () => abrirEditor(null));

  /**
   * Detiene los temporizadores activos de sesión y descanso.
   */
  function detenerTemporizadoresEntreno() {
    if (!estado.entrenoActivo) return;
    if (estado.entrenoActivo.intervaloCrono) {
      clearInterval(estado.entrenoActivo.intervaloCrono);
    }
    if (estado.entrenoActivo.intervaloDescanso) {
      clearInterval(estado.entrenoActivo.intervaloDescanso);
    }
  }

  /**
   * Inicia o reinicia la cuenta atrás del descanso tras completar una serie.
   * @param {number} segundos
   */
  function iniciarDescanso(segundos) {
    if (!estado.entrenoActivo) return;
    if (estado.entrenoActivo.intervaloDescanso) {
      clearInterval(estado.entrenoActivo.intervaloDescanso);
    }

    if (segundos <= 0) {
      panelDescansoEl.classList.add("oculto");
      return;
    }

    estado.entrenoActivo.descansoRestante = segundos;
    tiempoDescansoEl.textContent = LogicaRutinas.formatearTiempo(segundos);
    panelDescansoEl.classList.remove("oculto");

    estado.entrenoActivo.intervaloDescanso = setInterval(() => {
      if (!estado.entrenoActivo) return;
      estado.entrenoActivo.descansoRestante -= 1;

      if (estado.entrenoActivo.descansoRestante <= 0) {
        clearInterval(estado.entrenoActivo.intervaloDescanso);
        estado.entrenoActivo.intervaloDescanso = null;
        panelDescansoEl.classList.add("oculto");
        if (navigator.vibrate) {
          navigator.vibrate([200, 100, 200]);
        }
        mostrarNotificacion("Descanso terminado. ¡Siguiente serie!", "exito");
        return;
      }

      tiempoDescansoEl.textContent = LogicaRutinas.formatearTiempo(
        estado.entrenoActivo.descansoRestante
      );
    }, 1000);
  }

  /**
   * Renderiza la vista de entrenamiento activo con progreso y serie actual.
   */
  function renderizarEntrenamiento() {
    const entreno = estado.entrenoActivo;
    if (!entreno) return;

    let totalSeries = 0;
    let seriesCompletadas = 0;
    let clavePrimeraPendiente = null;

    entreno.rutina.ejercicios.forEach((ej) => {
      const nivelNum = entreno.nivelesSeleccionados.get(ej.id) || ej.niveles[0].numero;
      const nivel = ej.niveles.find((n) => n.numero === nivelNum) || ej.niveles[0];
      nivel.filas.forEach((_, idx) => {
        const clave = `${ej.id}_n${nivel.numero}_f${idx}`;
        totalSeries += 1;
        if (entreno.completadas.has(clave)) {
          seriesCompletadas += 1;
        } else if (!clavePrimeraPendiente) {
          clavePrimeraPendiente = clave;
        }
      });
    });

    contadorSeriesEl.textContent = `${seriesCompletadas} / ${totalSeries}`;
    const porcentaje = totalSeries > 0 ? Math.round((seriesCompletadas / totalSeries) * 100) : 0;
    barraProgresoRellenoEl.style.width = `${porcentaje}%`;

    listaEjerciciosEntreno.innerHTML = "";

    entreno.rutina.ejercicios.forEach((ej) => {
      const nivelNum = entreno.nivelesSeleccionados.get(ej.id) || ej.niveles[0].numero;
      const nivel = ej.niveles.find((n) => n.numero === nivelNum) || ej.niveles[0];

      const pestanasHtml = ej.niveles
        .map(
          (n) => `
          <button
            type="button"
            class="pestana-nivel ${n.numero === nivel.numero ? "activa" : ""}"
            data-accion="entreno-nivel"
            data-ejercicio-id="${ej.id}"
            data-nivel="${n.numero}"
          >
            Nivel ${n.numero}
          </button>
        `
        )
        .join("");

      const filasHtml = nivel.filas
        .map((fila, idx) => {
          const clave = `${ej.id}_n${nivel.numero}_f${idx}`;
          const estaCompletada = entreno.completadas.has(clave);
          const esActual = clave === clavePrimeraPendiente;
          const claseEstado = estaCompletada ? "completada" : esActual ? "actual" : "";

          return `
            <div class="fila-entreno ${claseEstado}">
              <span>${escaparHtml(fila.serie || String(idx + 1))}</span>
              <span>${escaparHtml(fila.peso || "-")}</span>
              <span>${escaparHtml(fila.repeticiones || "-")}</span>
              <span>${escaparHtml(fila.duracion || "-")}</span>
              <span>${escaparHtml(fila.descanso || "-")}</span>
              <button
                type="button"
                class="boton-check-serie"
                data-accion="toggle-serie"
                data-clave="${clave}"
                data-descanso="${escaparHtml(fila.descanso || "")}"
                aria-label="Marcar serie como completada"
              >
                ${estaCompletada ? "✓" : ""}
              </button>
            </div>
          `;
        })
        .join("");

      const tarjeta = document.createElement("article");
      tarjeta.className = "tarjeta-ejercicio";
      tarjeta.innerHTML = `
        <div class="nivel-titulo-fila">
          <span>${escaparHtml(ej.nombre)}</span>
          ${
            nivel.filas.some((_, i) => `${ej.id}_n${nivel.numero}_f${i}` === clavePrimeraPendiente)
              ? `<span class="etiqueta-en-curso">EN CURSO</span>`
              : ""
          }
        </div>
        <div class="niveles-barra">${pestanasHtml}</div>
        <div class="cabecera-entreno-tabla">
          <span>Serie</span>
          <span>Peso</span>
          <span>Reps</span>
          <span>Durac.</span>
          <span>Desc.</span>
          <span>Ok</span>
        </div>
        ${filasHtml}
      `;

      listaEjerciciosEntreno.appendChild(tarjeta);
    });
  }

  /**
   * Inicia el modo entrenamiento en vivo para una rutina.
   * @param {Object} rutina
   */
  function iniciarEntrenamiento(rutina) {
    try {
      detenerTemporizadoresEntreno();
      const nivelesSeleccionados = new Map();
      rutina.ejercicios.forEach((ej) => {
        nivelesSeleccionados.set(ej.id, ej.niveles[0]?.numero || 1);
      });

      estado.entrenoActivo = {
        rutina: LogicaRutinas.clonarObjeto(rutina),
        inicioMs: Date.now(),
        intervaloCrono: null,
        descansoRestante: 0,
        intervaloDescanso: null,
        completadas: new Set(),
        nivelesSeleccionados
      };

      cronometroSesionEl.textContent = "00:00";
      panelDescansoEl.classList.add("oculto");

      estado.entrenoActivo.intervaloCrono = setInterval(() => {
        if (!estado.entrenoActivo) return;
        const segundos = Math.floor((Date.now() - estado.entrenoActivo.inicioMs) / 1000);
        cronometroSesionEl.textContent = LogicaRutinas.formatearTiempo(segundos);
      }, 1000);

      renderizarEntrenamiento();
      cambiarVista("entrenamiento");
    } catch (error) {
      mostrarNotificacion(error.message || "No se pudo iniciar la rutina.", "error");
    }
  }

  function volverAPrincipal() {
    if (estado.entrenoActivo) {
      const confirmar = window.confirm("¿Salir del entrenamiento en curso?");
      if (!confirmar) return;
      detenerTemporizadoresEntreno();
      estado.entrenoActivo = null;
    }
    estado.rutinaEnEdicion = null;
    cambiarVista("principal");
  }

  botonVolver.addEventListener("click", volverAPrincipal);
  botonCancelarEdicion.addEventListener("click", volverAPrincipal);

  // Eventos en la lista principal (Editar / Eliminar rutina)
  listaRutinasEl.addEventListener("click", (evento) => {
    const boton = evento.target.closest("button[data-accion]");
    if (!boton) return;

    const { accion, id } = boton.dataset;

    try {
      if (accion === "play") {
        const rutina = estado.rutinas.find((r) => r.id === id);
        if (!rutina) {
          throw new Error("No se encontró la rutina seleccionada.");
        }
        iniciarEntrenamiento(rutina);
      } else if (accion === "editar") {
        const rutina = estado.rutinas.find((r) => r.id === id);
        if (!rutina) {
          throw new Error("No se encontró la rutina seleccionada.");
        }
        abrirEditor(rutina);
      } else if (accion === "eliminar") {
        const rutina = estado.rutinas.find((r) => r.id === id);
        const confirmado = window.confirm(
          `¿Seguro que quieres eliminar la rutina "${rutina?.nombre || ""}"?`
        );
        if (!confirmado) return;

        estado.rutinas = estado.rutinas.filter((r) => r.id !== id);
        AlmacenamientoRutinas.guardarRutinas(estado.rutinas);
        renderizarListaRutinas();
        mostrarNotificacion("Rutina eliminada.", "exito");
      }
    } catch (error) {
      mostrarNotificacion(error.message, "error");
    }
  });

  // Añadir nuevo ejercicio en el editor (se crea solo con Nivel 1)
  botonAgregarEjercicio.addEventListener("click", () => {
    try {
      estado.rutinaEnEdicion.ejercicios.push(LogicaRutinas.crearEjercicioNuevo());
      renderizarEjerciciosEditor();
    } catch (error) {
      mostrarNotificacion(error.message, "error");
    }
  });

  // Delegación de eventos de clic dentro del editor de ejercicios
  listaEjerciciosEditor.addEventListener("click", (evento) => {
    const boton = evento.target.closest("button[data-accion]");
    if (!boton) return;

    const { accion, ejercicioId, nivel, indiceFila } = boton.dataset;
    const ejercicio = buscarEjercicioEnEdicion(ejercicioId);
    if (!ejercicio) return;

    try {
      if (accion === "eliminar-ejercicio") {
        if (estado.rutinaEnEdicion.ejercicios.length <= 1) {
          throw new Error("La rutina debe tener al menos un ejercicio.");
        }
        estado.rutinaEnEdicion.ejercicios = estado.rutinaEnEdicion.ejercicios.filter(
          (ej) => ej.id !== ejercicioId
        );
      } else if (accion === "seleccionar-nivel") {
        ejercicio.nivelActivo = Number(nivel);
      } else if (accion === "agregar-nivel") {
        LogicaRutinas.agregarNivelAEjercicio(ejercicio);
      } else if (accion === "eliminar-nivel") {
        LogicaRutinas.eliminarNivelDeEjercicio(ejercicio, Number(nivel));
      } else if (accion === "agregar-fila") {
        const nivelActual = ejercicio.niveles.find(
          (n) => n.numero === ejercicio.nivelActivo
        );
        if (nivelActual) {
          nivelActual.filas.push(
            LogicaRutinas.crearFilaVacia(nivelActual.filas.length + 1)
          );
        }
      } else if (accion === "duplicar-fila") {
        const nivelActual = ejercicio.niveles.find(
          (n) => n.numero === ejercicio.nivelActivo
        );
        if (nivelActual) {
          LogicaRutinas.duplicarFila(nivelActual, Number(indiceFila));
        }
      } else if (accion === "duplicar-ultima-fila") {
        const nivelActual = ejercicio.niveles.find(
          (n) => n.numero === ejercicio.nivelActivo
        );
        if (nivelActual && nivelActual.filas.length > 0) {
          LogicaRutinas.duplicarFila(nivelActual, nivelActual.filas.length - 1);
        }
      } else if (accion === "eliminar-fila") {
        const nivelActual = ejercicio.niveles.find(
          (n) => n.numero === ejercicio.nivelActivo
        );
        if (nivelActual) {
          if (nivelActual.filas.length <= 1) {
            throw new Error("Cada nivel debe tener al menos una fila.");
          }
          nivelActual.filas.splice(Number(indiceFila), 1);
        }
      }

      renderizarEjerciciosEditor();
    } catch (error) {
      mostrarNotificacion(error.message, "error");
    }
  });

  // Sincronización en tiempo real de inputs dentro del editor
  listaEjerciciosEditor.addEventListener("input", (evento) => {
    const input = evento.target;
    const tarjeta = input.closest(".tarjeta-ejercicio");
    if (!tarjeta) return;

    const ejercicio = buscarEjercicioEnEdicion(tarjeta.dataset.ejercicioId);
    if (!ejercicio) return;

    if (input.dataset.accion === "nombre-ejercicio") {
      ejercicio.nombre = input.value;
      return;
    }

    const filaEl = input.closest(".fila-5-columnas");
    const campo = input.dataset.campo;
    if (filaEl && campo) {
      const nivelActual = ejercicio.niveles.find(
        (n) => n.numero === ejercicio.nivelActivo
      );
      const indiceFila = Number(filaEl.dataset.indiceFila);
      if (nivelActual && nivelActual.filas[indiceFila]) {
        nivelActual.filas[indiceFila][campo] = input.value;
      }
    }
  });

  // Guardar rutina (creación o edición)
  formularioRutina.addEventListener("submit", (evento) => {
    evento.preventDefault();

    try {
      estado.rutinaEnEdicion.nombre = inputNombreRutina.value.trim();
      estado.rutinaEnEdicion.descripcion = inputDescripcionRutina.value.trim();
      estado.rutinaEnEdicion.fechaActualizacion = new Date().toISOString();

      LogicaRutinas.validarRutina(estado.rutinaEnEdicion);

      if (estado.esEdicion) {
        estado.rutinas = estado.rutinas.map((r) =>
          r.id === estado.rutinaEnEdicion.id ? estado.rutinaEnEdicion : r
        );
      } else {
        estado.rutinas.unshift(estado.rutinaEnEdicion);
      }

      AlmacenamientoRutinas.guardarRutinas(estado.rutinas);
      renderizarListaRutinas();
      volverAPrincipal();
      mostrarNotificacion(
        estado.esEdicion ? "Rutina actualizada." : "Rutina creada correctamente.",
        "exito"
      );
    } catch (error) {
      mostrarNotificacion(error.message, "error");
    }
  });

  // Exportar rutinas a archivo JSON
  botonExportar.addEventListener("click", () => {
    try {
      const contenidoJson = AlmacenamientoRutinas.exportarRutinasComoJson(estado.rutinas);
      const blob = new Blob([contenidoJson], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const fecha = new Date().toISOString().slice(0, 10);

      const enlace = document.createElement("a");
      enlace.href = url;
      enlace.download = `rutinas-respaldo-${fecha}.json`;
      document.body.appendChild(enlace);
      enlace.click();
      enlace.remove();
      URL.revokeObjectURL(url);

      mostrarNotificacion("Copia exportada correctamente.", "exito");
    } catch (error) {
      mostrarNotificacion(error.message, "error");
    }
  });

  // Abrir selector de archivo para importar rutinas
  botonImportar.addEventListener("click", () => {
    inputImportarRutinas.value = "";
    inputImportarRutinas.click();
  });

  inputImportarRutinas.addEventListener("change", async (evento) => {
    const archivo = evento.target.files?.[0];
    if (!archivo) return;

    try {
      const texto = await archivo.text();
      const rutinasImportadas = AlmacenamientoRutinas.parsearArchivoRutinas(texto);

      estado.rutinas = AlmacenamientoRutinas.combinarRutinas(
        estado.rutinas,
        rutinasImportadas
      );
      AlmacenamientoRutinas.guardarRutinas(estado.rutinas);
      renderizarListaRutinas();

      mostrarNotificacion(
        `Importadas ${rutinasImportadas.length} ${
          rutinasImportadas.length === 1 ? "rutina" : "rutinas"
        }.`,
        "exito"
      );
    } catch (error) {
      mostrarNotificacion(error.message, "error");
    }
  });

  // Eventos del modo entrenamiento activo
  listaEjerciciosEntreno.addEventListener("click", (evento) => {
    const boton = evento.target.closest("button[data-accion]");
    if (!boton || !estado.entrenoActivo) return;

    const { accion, ejercicioId, nivel, clave, descanso } = boton.dataset;

    try {
      if (accion === "entreno-nivel") {
        estado.entrenoActivo.nivelesSeleccionados.set(ejercicioId, Number(nivel));
        renderizarEntrenamiento();
      } else if (accion === "toggle-serie") {
        if (estado.entrenoActivo.completadas.has(clave)) {
          estado.entrenoActivo.completadas.delete(clave);
        } else {
          estado.entrenoActivo.completadas.add(clave);
          const segDescanso = LogicaRutinas.parsearSegundosDescanso(descanso);
          if (segDescanso > 0) {
            iniciarDescanso(segDescanso);
          }
        }
        renderizarEntrenamiento();
      }
    } catch (error) {
      mostrarNotificacion(error.message, "error");
    }
  });

  botonSumarDescanso.addEventListener("click", () => {
    if (!estado.entrenoActivo) return;
    estado.entrenoActivo.descansoRestante += 15;
    tiempoDescansoEl.textContent = LogicaRutinas.formatearTiempo(
      estado.entrenoActivo.descansoRestante
    );
  });

  botonSaltarDescanso.addEventListener("click", () => {
    if (!estado.entrenoActivo) return;
    if (estado.entrenoActivo.intervaloDescanso) {
      clearInterval(estado.entrenoActivo.intervaloDescanso);
      estado.entrenoActivo.intervaloDescanso = null;
    }
    panelDescansoEl.classList.add("oculto");
  });

  botonFinalizarEntreno.addEventListener("click", () => {
    if (!estado.entrenoActivo) return;
    const tiempoTotal = cronometroSesionEl.textContent;
    detenerTemporizadoresEntreno();
    estado.entrenoActivo = null;
    cambiarVista("principal");
    mostrarNotificacion(`Entrenamiento finalizado (${tiempoTotal}).`, "exito");
  });

  inicializar();
});
