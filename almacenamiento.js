/**
 * Módulo de persistencia local para la aplicación de rutinas.
 */
const AlmacenamientoRutinas = (() => {
  const CLAVE_ALMACENAMIENTO = "app_rutinas_ejercicios_v1";

  /**
   * Obtiene todas las rutinas almacenadas en localStorage.
   * @returns {Array} Lista de rutinas.
   */
  function obtenerRutinas() {
    try {
      const datosCrudos = localStorage.getItem(CLAVE_ALMACENAMIENTO);
      if (!datosCrudos) {
        return [];
      }
      const rutinas = JSON.parse(datosCrudos);
      return Array.isArray(rutinas) ? rutinas : [];
    } catch (error) {
      console.error("Error al leer las rutinas:", error);
      throw new Error("No se pudieron cargar las rutinas guardadas.");
    }
  }

  /**
   * Guarda la lista completa de rutinas en localStorage.
   * @param {Array} rutinas - Lista de rutinas a persistir.
   */
  function guardarRutinas(rutinas) {
    try {
      if (!Array.isArray(rutinas)) {
        throw new Error("El formato de rutinas no es válido.");
      }
      localStorage.setItem(CLAVE_ALMACENAMIENTO, JSON.stringify(rutinas));
    } catch (error) {
      console.error("Error al guardar las rutinas:", error);
      throw new Error("No se pudieron guardar los cambios en el dispositivo.");
    }
  }

  /**
   * Convierte la lista de rutinas a texto JSON listo para descargar.
   * @param {Array} rutinas
   * @returns {string}
   */
  function exportarRutinasComoJson(rutinas) {
    try {
      if (!Array.isArray(rutinas) || rutinas.length === 0) {
        throw new Error("No hay rutinas para exportar.");
      }
      return JSON.stringify(rutinas, null, 2);
    } catch (error) {
      console.error("Error al exportar rutinas:", error);
      throw error;
    }
  }

  /**
   * Valida y parsea un archivo JSON de respaldo de rutinas.
   * @param {string} textoJson
   * @returns {Array}
   */
  function parsearArchivoRutinas(textoJson) {
    try {
      const datos = JSON.parse(textoJson);
      if (!Array.isArray(datos)) {
        throw new Error("El archivo no contiene una lista válida de rutinas.");
      }

      const estructuraValida = datos.every(
        (r) =>
          r &&
          typeof r.id === "string" &&
          typeof r.nombre === "string" &&
          Array.isArray(r.ejercicios)
      );

      if (!estructuraValida) {
        throw new Error("El formato del archivo no corresponde a rutinas válidas.");
      }

      return datos;
    } catch (error) {
      console.error("Error al importar rutinas:", error);
      throw new Error(error.message || "No se pudo leer el archivo JSON.");
    }
  }

  /**
   * Combina rutinas actuales con las importadas sin perder las existentes.
   * Si coincide el id, se actualiza con la versión importada.
   * @param {Array} actuales
   * @param {Array} importadas
   * @returns {Array}
   */
  function combinarRutinas(actuales, importadas) {
    const mapa = new Map();
    actuales.forEach((rutina) => mapa.set(rutina.id, rutina));
    importadas.forEach((rutina) => mapa.set(rutina.id, rutina));
    return Array.from(mapa.values());
  }

  return {
    obtenerRutinas,
    guardarRutinas,
    exportarRutinasComoJson,
    parsearArchivoRutinas,
    combinarRutinas
  };
})();
