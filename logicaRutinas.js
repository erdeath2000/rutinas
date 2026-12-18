/**
 * Módulo de lógica de negocio para rutinas, ejercicios y niveles.
 */
const LogicaRutinas = (() => {
  /**
   * Genera un identificador único legible.
   * @param {string} prefijo
   * @returns {string}
   */
  function generarId(prefijo = "id") {
    return `${prefijo}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  }

  /**
   * Crea una fila con las 5 columnas obligatorias del ejercicio.
   * @param {number|string} numeroSerie
   * @returns {Object}
   */
  function crearFilaVacia(numeroSerie = "1") {
    return {
      serie: String(numeroSerie),
      peso: "",
      repeticiones: "",
      duracion: "",
      descanso: ""
    };
  }

  /**
   * Crea un nivel numerado con una fila inicial.
   * @param {number} numero
   * @returns {Object}
   */
  function crearNivel(numero = 1) {
    return {
      numero,
      filas: [crearFilaVacia("1")]
    };
  }

  /**
   * Crea un ejercicio nuevo. Por defecto solo incluye el Nivel 1.
   * @param {string} nombre
   * @returns {Object}
   */
  function crearEjercicioNuevo(nombre = "") {
    return {
      id: generarId("ej"),
      nombre,
      nivelActivo: 1,
      niveles: [crearNivel(1)]
    };
  }

  /**
   * Crea la estructura base de una rutina nueva.
   * @returns {Object}
   */
  function crearRutinaNueva() {
    const ahora = new Date().toISOString();
    return {
      id: generarId("rut"),
      nombre: "",
      descripcion: "",
      fechaCreacion: ahora,
      fechaActualizacion: ahora,
      ejercicios: [crearEjercicioNuevo()]
    };
  }

  /**
   * Añade el siguiente nivel consecutivo (Nivel 2, Nivel 3, ...) a un ejercicio.
   * @param {Object} ejercicio
   * @returns {Object} El nuevo nivel creado.
   */
  function agregarNivelAEjercicio(ejercicio) {
    const siguienteNumero = ejercicio.niveles.length + 1;
    const nuevoNivel = crearNivel(siguienteNumero);
    ejercicio.niveles.push(nuevoNivel);
    ejercicio.nivelActivo = siguienteNumero;
    return nuevoNivel;
  }

  /**
   * Elimina un nivel de un ejercicio y renumera los restantes para mantener 1..N.
   * @param {Object} ejercicio
   * @param {number} numeroNivel
   */
  function eliminarNivelDeEjercicio(ejercicio, numeroNivel) {
    if (ejercicio.niveles.length <= 1) {
      throw new Error("Cada ejercicio debe conservar al menos el Nivel 1.");
    }
    ejercicio.niveles = ejercicio.niveles
      .filter((nivel) => nivel.numero !== numeroNivel)
      .map((nivel, indice) => ({
        ...nivel,
        numero: indice + 1
      }));

    if (ejercicio.nivelActivo > ejercicio.niveles.length) {
      ejercicio.nivelActivo = ejercicio.niveles.length;
    }
  }

  /**
   * Duplica una fila existente copiando peso, repeticiones, duración y descanso.
   * @param {Object} nivel
   * @param {number} indiceFila
   */
  function duplicarFila(nivel, indiceFila) {
    const filaOrigen = nivel.filas[indiceFila];
    if (!filaOrigen) {
      throw new Error("No se encontró la serie a duplicar.");
    }

    const nuevaFila = {
      serie: String(nivel.filas.length + 1),
      peso: filaOrigen.peso,
      repeticiones: filaOrigen.repeticiones,
      duracion: filaOrigen.duracion,
      descanso: filaOrigen.descanso
    };

    nivel.filas.splice(indiceFila + 1, 0, nuevaFila);
  }

  /**
   * Convierte un texto de descanso (ej. "60s", "90", "1:30", "2m") a segundos.
   * @param {string} texto
   * @returns {number}
   */
  function parsearSegundosDescanso(texto) {
    if (!texto || typeof texto !== "string") return 0;
    const limpio = texto.trim().toLowerCase();
    if (!limpio) return 0;

    if (limpio.includes(":")) {
      const [minStr, segStr] = limpio.split(":");
      const min = parseInt(minStr, 10) || 0;
      const seg = parseInt(segStr, 10) || 0;
      return Math.max(0, min * 60 + seg);
    }

    const numero = parseFloat(limpio);
    if (Number.isNaN(numero) || numero <= 0) return 0;

    if (limpio.includes("m") && !limpio.includes("ms")) {
      return Math.round(numero * 60);
    }
    return Math.round(numero);
  }

  /**
   * Formatea segundos en formato MM:SS.
   * @param {number} totalSegundos
   * @returns {string}
   */
  function formatearTiempo(totalSegundos) {
    const seguro = Math.max(0, Math.floor(totalSegundos));
    const minutos = Math.floor(seguro / 60);
    const segundos = seguro % 60;
    return `${String(minutos).padStart(2, "0")}:${String(segundos).padStart(2, "0")}`;
  }

  /**
   * Valida los datos mínimos de una rutina antes de guardar.
   * @param {Object} rutina
   */
  function validarRutina(rutina) {
    if (!rutina.nombre || !rutina.nombre.trim()) {
      throw new Error("Escribe un nombre para la rutina.");
    }
    if (!Array.isArray(rutina.ejercicios) || rutina.ejercicios.length === 0) {
      throw new Error("Añade al menos un ejercicio a la rutina.");
    }
    const ejercicioSinNombre = rutina.ejercicios.find((ej) => !ej.nombre || !ej.nombre.trim());
    if (ejercicioSinNombre) {
      throw new Error("Todos los ejercicios deben tener un nombre.");
    }
  }

  /**
   * Actualiza el nivel por defecto de cada ejercicio para la próxima sesión.
   * Si se decide subir y el siguiente nivel no existe, lo crea copiando las filas actuales.
   * @param {Object} rutina
   * @param {Map<string, number>} nivelesUsados
   * @param {Map<string, boolean>} decisionesSubida
   */
  function aplicarProgresionNiveles(rutina, nivelesUsados, decisionesSubida) {
    rutina.ejercicios.forEach((ej) => {
      const nivelUsado = nivelesUsados.get(ej.id) || ej.nivelActivo || ej.niveles[0]?.numero || 1;
      const sube = decisionesSubida.get(ej.id) === true;

      if (!sube) {
        ej.nivelActivo = nivelUsado;
        return;
      }

      const siguienteNumero = nivelUsado + 1;
      const existeSiguiente = ej.niveles.some((n) => n.numero === siguienteNumero);

      if (!existeSiguiente) {
        const nivelBase = ej.niveles.find((n) => n.numero === nivelUsado) || ej.niveles[ej.niveles.length - 1];
        const filasCopiadas = nivelBase
          ? clonarObjeto(nivelBase.filas)
          : [crearFilaVacia("1")];
        ej.niveles.push({
          numero: siguienteNumero,
          filas: filasCopiadas
        });
      }

      ej.nivelActivo = siguienteNumero;
    });
    rutina.fechaActualizacion = new Date().toISOString();
  }

  /**
   * Construye el registro completo de un entrenamiento finalizado para el historial.
   * @param {Object} entrenoActivo
   * @param {string} duracionTexto
   * @param {string} nota
   * @param {Map<string, boolean>} decisionesSubida
   * @returns {Object}
   */
  function crearRegistroHistorial(entrenoActivo, duracionTexto, nota, decisionesSubida) {
    const ejerciciosHistorial = entrenoActivo.rutina.ejercicios.map((ej) => {
      const nivelNum = entrenoActivo.nivelesSeleccionados.get(ej.id) || ej.niveles[0]?.numero || 1;
      const nivel = ej.niveles.find((n) => n.numero === nivelNum) || ej.niveles[0];

      const series = (nivel?.filas || []).map((fila, idx) => {
        const clave = `${ej.id}_n${nivel.numero}_f${idx}`;
        return {
          serie: fila.serie || String(idx + 1),
          peso: fila.peso || "",
          repeticiones: fila.repeticiones || "",
          duracion: fila.duracion || "",
          descanso: fila.descanso || "",
          completada: entrenoActivo.completadas.has(clave)
        };
      });

      return {
        ejercicioId: ej.id,
        nombre: ej.nombre,
        nivelUsado: nivelNum,
        subioNivel: decisionesSubida.get(ej.id) === true,
        series
      };
    });

    return {
      id: generarId("hist"),
      rutinaId: entrenoActivo.rutina.id,
      nombreRutina: entrenoActivo.rutina.nombre,
      fecha: new Date().toISOString(),
      duracion: duracionTexto,
      nota: (nota || "").trim(),
      ejercicios: ejerciciosHistorial
    };
  }

  /**
   * Crea una copia profunda de un objeto para evitar mutaciones accidentales al editar.
   * @param {Object} objeto
   * @returns {Object}
   */
  function clonarObjeto(objeto) {
    return JSON.parse(JSON.stringify(objeto));
  }

  return {
    crearFilaVacia,
    duplicarFila,
    crearEjercicioNuevo,
    crearRutinaNueva,
    agregarNivelAEjercicio,
    eliminarNivelDeEjercicio,
    parsearSegundosDescanso,
    formatearTiempo,
    aplicarProgresionNiveles,
    crearRegistroHistorial,
    validarRutina,
    clonarObjeto
  };
})();
