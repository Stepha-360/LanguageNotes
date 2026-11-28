/**
 * app.js - Control principal, menú y plantilla según roles
 * Roles: admin | profesor | estudiante
 */

function nombreRol(rol) {
  const map = {
    admin: 'Administrador',
    profesor: 'Profesor',
    estudiante: 'Estudiante'
  };
  return map[rol] || rol;
}

function claseBadgeRol(rol) {
  if (rol === 'admin') return 'badge badge-rol-admin';
  if (rol === 'profesor') return 'badge bg-warning text-dark';
  return 'badge badge-rol-usuario';
}

// ========== ACTUALIZAR PLANTILLA SEGÚN ROL ==========
function actualizarPlantilla() {
  const user = getUsuarioActual();
  if (!user) return;

  document.getElementById('user-name').textContent = user.nombre;
  document.getElementById('user-rol').textContent = nombreRol(user.rol);
  document.getElementById('user-rol').className = claseBadgeRol(user.rol);

  // Elementos de menú
  const navConfig = document.getElementById('nav-config');
  const navNotas = document.getElementById('nav-notas');
  const navArticulos = document.getElementById('nav-articulos');
  const navMisNotas = document.getElementById('nav-mis-notas');

  // Admin: ve todo
  // Profesor: ve Notas (gestión)
  // Estudiante: solo ve Mis Notas

  if (navConfig) {
    navConfig.classList.toggle('d-none', !esAdmin());
  }
  if (navNotas) {
    // Gestión de estudiantes y notas → admin y profesor
    navNotas.classList.toggle('d-none', !puedeGestionarNotas());
  }
  if (navArticulos) {
    navArticulos.classList.toggle('d-none', !esAdmin());
  }
  if (navMisNotas) {
    // Vista de solo lectura de notas propias → estudiante
    navMisNotas.classList.toggle('d-none', !esEstudiante());
  }
}

// Actualizar fecha y hora
function iniciarReloj() {
  function actualizar() {
    const ahora = new Date();
    const opciones = {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    };
    const el = document.getElementById('datetime');
    if (el) el.textContent = ahora.toLocaleDateString('es-CO', opciones);
  }
  actualizar();
  setInterval(actualizar, 1000);
}

// ========== NAVEGACIÓN ==========
function mostrarSeccion(id) {
  document.querySelectorAll('.section').forEach(sec => sec.classList.remove('active'));

  const seccion = document.getElementById('section-' + id);
  if (seccion) seccion.classList.add('active');

  document.querySelectorAll('.sidebar .nav-link').forEach(link => link.classList.remove('active'));
  const activeLink = document.querySelector(`[data-section="${id}"]`);
  if (activeLink) activeLink.classList.add('active');

  // Cargar datos según sección
  if (id === 'config') {
    if (esAdmin()) cargarUsuarios();
  } else if (id === 'notas') {
    if (puedeGestionarNotas()) cargarEstudiantesYNotas();
  } else if (id === 'mis-notas') {
    if (esEstudiante()) cargarMisNotas();
  } else if (id === 'articulos') {
    if (esAdmin()) cargarArticulos();
  }
}

// ========== INICIALIZACIÓN ==========
function initApp() {
  initAuth();
  initConfig();
  initNotes();
  initArticulos();
  iniciarReloj();

  // Siempre iniciar en login (no entrar automático con sesión guardada)
  limpiarSesion();
  mostrarLogin();

  document.querySelectorAll('[data-section]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const section = link.getAttribute('data-section');
      mostrarSeccion(section);
    });
  });

  const btnLogout = document.getElementById('btn-logout');
  if (btnLogout) {
    btnLogout.addEventListener('click', (e) => {
      e.preventDefault();
      logout();
    });
  }
}
