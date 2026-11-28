/**
 * config.js - CRUD de usuarios con Fetch (solo Administrador)
 * LanguageNotes
 */

const API = 'http://localhost:3000';

// ========== CARGAR LISTA DE USUARIOS ==========
async function cargarUsuarios() {
  const tbody = document.getElementById('tabla-usuarios');
  tbody.innerHTML = '<tr><td colspan="5" class="text-center">Cargando...</td></tr>';

  try {
    const response = await fetch(`${API}/usuarios`);
    const usuarios = await response.json();

    if (usuarios.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" class="text-center">No hay usuarios</td></tr>';
      return;
    }

    tbody.innerHTML = usuarios.map(u => `
      <tr>
        <td>${u.id}</td>
        <td>${u.nombre}</td>
        <td>${u.email}</td>
        <td>
          <span class="badge ${u.rol === 'admin' ? 'bg-danger' : u.rol === 'profesor' ? 'bg-warning text-dark' : 'bg-primary'}">
            ${u.rol}
          </span>
        </td>
        <td>
          <button class="btn btn-sm btn-warning me-1" onclick="editarUsuario(${u.id})">
            <i class="bi bi-pencil"></i>
          </button>
          <button class="btn btn-sm btn-danger" onclick="eliminarUsuario(${u.id})">
            <i class="bi bi-trash"></i>
          </button>
        </td>
      </tr>
    `).join('');
  } catch (error) {
    tbody.innerHTML = `<tr><td colspan="5" class="text-danger">Error: ${error.message}</td></tr>`;
  }
}

// ========== CREAR / ACTUALIZAR USUARIO ==========
async function guardarUsuario(e) {
  e.preventDefault();

  const id = document.getElementById('user-id').value;
  const nombre = document.getElementById('user-nombre').value.trim();
  const email = document.getElementById('user-email').value.trim();
  const password = document.getElementById('user-password').value;
  const rol = document.getElementById('config-user-rol').value;

  if (!nombre || !email) {
    alert('Nombre y email son obligatorios');
    return;
  }
  if (!validarCorreo(email)) {
    alert('El correo debe contener @');
    return;
  }
  if (password && !validarPassword(password)) {
    alert('La contraseña debe tener mínimo 5 caracteres, una mayúscula, un número y un carácter especial');
    return;
  }

  const data = { nombre, email, rol };
  if (password) data.password = password;

  try {
    let response;
    if (id) {
      // Actualizar
      // Primero obtener el usuario actual para no perder la password si no se cambia
      const actual = await (await fetch(`${API}/usuarios/${id}`)).json();
      const body = {
        ...actual,
        nombre,
        email,
        rol
      };
      if (password) body.password = password;

      response = await fetch(`${API}/usuarios/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
    } else {
      // Crear
      if (!password) {
        alert('La contraseña es obligatoria al crear un usuario');
        return;
      }
      data.password = password;
      response = await fetch(`${API}/usuarios`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
    }

    if (!response.ok) throw new Error('Error al guardar');

    alert(id ? 'Usuario actualizado' : 'Usuario creado');
    document.getElementById('form-usuario').reset();
    document.getElementById('user-id').value = '';
    document.getElementById('btn-guardar-user').textContent = 'Crear Usuario';
    cargarUsuarios();
  } catch (error) {
    alert('Error: ' + error.message);
  }
}

// ========== EDITAR ==========
async function editarUsuario(id) {
  try {
    const response = await fetch(`${API}/usuarios/${id}`);
    const u = await response.json();

    document.getElementById('user-id').value = u.id;
    document.getElementById('user-nombre').value = u.nombre;
    document.getElementById('user-email').value = u.email;
    document.getElementById('user-password').value = '';
    document.getElementById('user-password').placeholder = 'Dejar vacío para no cambiar';
    document.getElementById('config-user-rol').value = u.rol;
    document.getElementById('btn-guardar-user').textContent = 'Actualizar Usuario';
  } catch (error) {
    alert('Error al cargar usuario: ' + error.message);
  }
}

// ========== ELIMINAR ==========
async function eliminarUsuario(id) {
  if (!confirm('¿Está seguro de eliminar este usuario?')) return;

  // No permitir eliminar al usuario actual
  const actual = getUsuarioActual();
  if (actual && actual.id === id) {
    alert('No puedes eliminar tu propio usuario mientras estás logueado');
    return;
  }

  try {
    const response = await fetch(`${API}/usuarios/${id}`, { method: 'DELETE' });
    if (!response.ok) throw new Error('Error al eliminar');
    alert('Usuario eliminado');
    cargarUsuarios();
  } catch (error) {
    alert('Error: ' + error.message);
  }
}

function initConfig() {
  const form = document.getElementById('form-usuario');
  if (form) {
    form.addEventListener('submit', guardarUsuario);
  }
}
