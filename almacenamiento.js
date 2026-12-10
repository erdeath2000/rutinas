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

  return {
    obtenerRutinas,
    guardarRutinas
  };
})();
