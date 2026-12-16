/**
 * Módulo de persistencia local para la aplicación de rutinas.
 */
const AlmacenamientoRutinas = (() => {
  const CLAVE_ALMACENAMIENTO = "app_rutinas_ejercicios_v1";
  const CLAVE_HISTORIAL = "app_rutinas_historial_v1";

  /**
   * Lee un arreglo desde localStorage de forma segura.
   * @param {string} clave
   * @param {string} mensajeError
   * @returns {Array}
   */
  function leerLista(clave, mensajeError) {
    try {
      const datosCrudos = localStorage.getItem(clave);
      if (!datosCrudos) {
        return [];
      }
      const lista = JSON.parse(datosCrudos);
      return Array.isArray(lista) ? lista : [];
    } catch (error) {
      console.error(mensajeError, error);
      throw new Error(mensajeError);
    }
  }

  /**
   * Guarda un arreglo en localStorage de forma segura.
   * @param {string} clave
   * @param {Array} lista
   * @param {string} mensajeError
   */
  function guardarLista(clave, lista, mensajeError) {
    try {
      if (!Array.isArray(lista)) {
        throw new Error("El formato de datos no es válido.");
      }
      localStorage.setItem(clave, JSON.stringify(lista));
    } catch (error) {
      console.error(mensajeError, error);
      throw new Error(mensajeError);
    }
  }

  function obtenerRutinas() {
    return leerLista(CLAVE_ALMACENAMIENTO, "No se pudieron cargar las rutinas guardadas.");
  }

  function guardarRutinas(rutinas) {
    guardarLista(CLAVE_ALMACENAMIENTO, rutinas, "No se pudieron guardar las rutinas en el dispositivo.");
  }

  function obtenerHistorial() {
    return leerLista(CLAVE_HISTORIAL, "No se pudo cargar el historial de entrenamientos.");
  }

  function guardarHistorial(historial) {
    guardarLista(CLAVE_HISTORIAL, historial, "No se pudo guardar el historial en el dispositivo.");
  }

  /**
   * Convierte rutinas e historial a texto JSON listo para descargar.
   * @param {Array} rutinas
   * @param {Array} historial
   * @returns {string}
   */
  function exportarRutinasComoJson(rutinas, historial = []) {
    try {
      if ((!Array.isArray(rutinas) || rutinas.length === 0) && historial.length === 0) {
        throw new Error("No hay rutinas ni historial para exportar.");
      }
      return JSON.stringify({ version: 2, rutinas, historial }, null, 2);
    } catch (error) {
      console.error("Error al exportar respaldo:", error);
      throw error;
    }
  }

  /**
   * Valida y parsea un archivo JSON de respaldo (soporta v1 array y v2 objeto).
   * @param {string} textoJson
   * @returns {{ rutinas: Array, historial: Array }}
   */
  function parsearArchivoRutinas(textoJson) {
    try {
      const datos = JSON.parse(textoJson);
      const rutinas = Array.isArray(datos) ? datos : datos?.rutinas;
      const historial = Array.isArray(datos) ? [] : (Array.isArray(datos?.historial) ? datos.historial : []);

      if (!Array.isArray(rutinas)) {
        throw new Error("El archivo no contiene una lista válida de rutinas.");
      }

      const estructuraValida = rutinas.every(
        (r) =>
          r &&
          typeof r.id === "string" &&
          typeof r.nombre === "string" &&
          Array.isArray(r.ejercicios)
      );

      if (!estructuraValida) {
        throw new Error("El formato del archivo no corresponde a rutinas válidas.");
      }

      return { rutinas, historial };
    } catch (error) {
      console.error("Error al importar respaldo:", error);
      throw new Error(error.message || "No se pudo leer el archivo JSON.");
    }
  }

  /**
   * Combina dos listas por id sin perder elementos existentes.
   * @param {Array} actuales
   * @param {Array} importadas
   * @returns {Array}
   */
  function combinarPorId(actuales, importadas) {
    const mapa = new Map();
    actuales.forEach((item) => mapa.set(item.id, item));
    importadas.forEach((item) => mapa.set(item.id, item));
    return Array.from(mapa.values());
  }

  return {
    obtenerRutinas,
    guardarRutinas,
    obtenerHistorial,
    guardarHistorial,
    exportarRutinasComoJson,
    parsearArchivoRutinas,
    combinarRutinas: combinarPorId,
    combinarPorId
  };
})();
