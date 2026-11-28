/**
 * auth.js - Autenticación y roles
 * Roles: admin | profesor | estudiante
 */
const API_URL = 'http://localhost:3000';

function validarCorreo(correo) {
  return typeof correo === 'string' && correo.includes('@') && /^[^\s@]+@[^\s@]+$/.test(correo);
}

function validarPassword(password) {
  return typeof password === 'string'
    && password.length >= 5
    && /[A-Z]/.test(password)
    && /[0-9]/.test(password)
    && /[^A-Za-z0-9]/.test(password);
}

function getUsuarioActual() {
  const user = localStorage.getItem('usuario');
  return user ? JSON.parse(user) : null;
}

function setUsuarioActual(usuario) {
  localStorage.setItem('usuario', JSON.stringify(usuario));
}

function limpiarSesion() {
  localStorage.removeItem('usuario');
}

function estaAutenticado() {
  return getUsuarioActual() !== null;
}

function esAdmin() {
  const u = getUsuarioActual();
  return u && u.rol === 'admin';
}

function esProfesor() {
  const u = getUsuarioActual();
  return u && u.rol === 'profesor';
}

function esEstudiante() {
  const u = getUsuarioActual();
  return u && u.rol === 'estudiante';
}

/** Puede gestionar notas (crear/editar/borrar) */
function puedeGestionarNotas() {
  return esAdmin() || esProfesor();
}

/** Puede gestionar datos personales de estudiantes */
function puedeGestionarEstudiantes() {
  return esAdmin();
}

/** Puede gestionar usuarios y configuración */
function puedeGestionarUsuarios() {
  return esAdmin();
}

/** Puede gestionar artículos */
function puedeGestionarArticulos() {
  return esAdmin();
}

// ========== LOGIN ==========
async function login(email, password) {
  const response = await fetch(`${API_URL}/usuarios?email=${encodeURIComponent(email)}`);
  const usuarios = await response.json();

  if (usuarios.length === 0) throw new Error('Usuario no encontrado');

  const usuario = usuarios[0];
  if (usuario.password !== password) throw new Error('Contraseña incorrecta');

  const { password: _, ...usuarioSinPass } = usuario;
  setUsuarioActual(usuarioSinPass);
  return usuarioSinPass;
}

// ========== REGISTRO (solo como estudiante) ==========
async function registrar(nombre, email, password) {
  if (!validarCorreo(email)) throw new Error('El correo debe contener @');
  if (!validarPassword(password)) {
    throw new Error('La contraseña debe tener mínimo 5 caracteres, una mayúscula, un número y un carácter especial');
  }

  const check = await fetch(`${API_URL}/usuarios?email=${encodeURIComponent(email)}`);
  const existentes = await check.json();
  if (existentes.length > 0) throw new Error('El correo ya está registrado');

  const nuevoUsuario = { nombre, email, password, rol: 'estudiante' };

  const response = await fetch(`${API_URL}/usuarios`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(nuevoUsuario)
  });

  if (!response.ok) throw new Error('Error al registrar usuario');

  const creado = await response.json();
  const { password: _, ...usuarioSinPass } = creado;
  setUsuarioActual(usuarioSinPass);
  return usuarioSinPass;
}

// ========== LOGOUT ==========
function logout() {
  const user = getUsuarioActual();
  const nombre = user ? user.nombre : 'Usuario';
  limpiarSesion();
  alert(`¡Hasta pronto, ${nombre}!`);
  mostrarLogin();
}

// ========== CAMBIO DE CONTRASEÑA ==========
async function cambiarPassword(passwordActual, passwordNueva) {
  const user = getUsuarioActual();
  if (!user) throw new Error('No hay sesión activa');

  const response = await fetch(`${API_URL}/usuarios/${user.id}`);
  const usuarioCompleto = await response.json();

  if (usuarioCompleto.password !== passwordActual) {
    throw new Error('La contraseña actual es incorrecta');
  }

  const actualizado = { ...usuarioCompleto, password: passwordNueva };

  const putResponse = await fetch(`${API_URL}/usuarios/${user.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(actualizado)
  });

  if (!putResponse.ok) throw new Error('Error al actualizar la contraseña');
  return true;
}

// ========== VISTAS LOGIN / APP ==========
function mostrarLogin() {
  document.getElementById('login-section').classList.remove('d-none');
  document.getElementById('app-section').classList.add('d-none');
  document.getElementById('form-login').classList.remove('d-none');
  document.getElementById('form-register').classList.add('d-none');
  document.getElementById('credenciales-prueba').classList.remove('d-none');
}

function mostrarRegistro() {
  document.getElementById('form-login').classList.add('d-none');
  document.getElementById('form-register').classList.remove('d-none');
  document.getElementById('credenciales-prueba').classList.add('d-none');
}

function mostrarApp() {
  document.getElementById('login-section').classList.add('d-none');
  document.getElementById('app-section').classList.remove('d-none');
  actualizarPlantilla();
  mostrarSeccion('inicio');
}

// ========== EVENT LISTENERS ==========
function initAuth() {
  document.getElementById('form-login').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    if (!validarCorreo(email)) {
      alert('El correo debe contener @');
      return;
    }
    try {
      await login(email, password);
      mostrarApp();
      e.target.reset();
    } catch (error) {
      alert('Error: ' + error.message);
    }
  });

  document.getElementById('form-register').addEventListener('submit', async (e) => {
    e.preventDefault();
    const nombre = document.getElementById('reg-nombre').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const password = document.getElementById('reg-password').value;
    try {
      await registrar(nombre, email, password);
      alert('Registro exitoso. Bienvenido/a (rol: Estudiante)');
      mostrarApp();
      e.target.reset();
    } catch (error) {
      alert('Error: ' + error.message);
    }
  });

  document.getElementById('form-password').addEventListener('submit', async (e) => {
    e.preventDefault();
    const actual = document.getElementById('pass-actual').value;
    const nueva = document.getElementById('pass-nueva').value;
    const confirmar = document.getElementById('pass-confirmar').value;

    if (nueva !== confirmar) {
      alert('Las contraseñas nuevas no coinciden');
      return;
    }
    if (!validarPassword(nueva)) {
      alert('La nueva contraseña debe tener mínimo 5 caracteres, una mayúscula, un número y un carácter especial');
      return;
    }

    try {
      await cambiarPassword(actual, nueva);
      alert('Contraseña actualizada correctamente');
      e.target.reset();
    } catch (error) {
      alert('Error: ' + error.message);
    }
  });

  document.getElementById('link-registro').addEventListener('click', (e) => {
    e.preventDefault();
    mostrarRegistro();
  });

  document.getElementById('link-login').addEventListener('click', (e) => {
    e.preventDefault();
    mostrarLogin();
  });
}
