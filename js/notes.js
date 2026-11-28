/**
 * notes.js - Estudiantes y Notas con roles y modales
 * - admin: gestiona estudiantes y notas
 * - profesor: solo puede gestionar notas (crear/editar/borrar)
 * - estudiante: solo ve sus notas
 */
const API_NOTES = 'http://localhost:3000';

// ========== CARGA PRINCIPAL ==========
async function cargarEstudiantesYNotas() {
  await Promise.all([cargarEstudiantes(), cargarNotas()]);

  // Botones de crear según rol
  const btnNuevoEst = document.getElementById('btn-nuevo-estudiante');
  const btnNuevaNota = document.getElementById('btn-nueva-nota');

  if (btnNuevoEst) {
    btnNuevoEst.classList.toggle('d-none', !puedeGestionarEstudiantes());
  }
  if (btnNuevaNota) {
    btnNuevaNota.classList.toggle('d-none', !puedeGestionarNotas());
  }
}

// ========== ESTUDIANTES ==========
async function cargarEstudiantes() {
  const tbody = document.getElementById('tabla-estudiantes');
  if (!tbody) return;

  tbody.innerHTML = '<tr><td colspan="6" class="text-center">Cargando...</td></tr>';

  try {
    const response = await fetch(`${API_NOTES}/estudiantes`);
    const estudiantes = await response.json();

    // Llenar select del modal de notas
    const select = document.getElementById('nota-estudiante');
    if (select) {
      select.innerHTML = '<option value="">Seleccione estudiante</option>' +
        estudiantes.map(e => `<option value="${e.id}">${e.nombre} (${e.idioma})</option>`).join('');
    }

    if (estudiantes.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" class="text-center">No hay estudiantes registrados</td></tr>';
      return;
    }

    const puedeEst = puedeGestionarEstudiantes();

    tbody.innerHTML = estudiantes.map(e => `
      <tr>
        <td>${e.id}</td>
        <td>${e.nombre}</td>
        <td>${e.idioma}</td>
        <td><span class="badge bg-info text-dark">${e.nivel}</span></td>
        <td>${e.email || '-'}</td>
        <td>
          ${puedeEst ? `
            <button class="btn btn-sm btn-warning me-1" onclick="abrirModalEstudiante(${e.id})" title="Editar">
              <i class="bi bi-pencil"></i>
            </button>
            <button class="btn btn-sm btn-danger" onclick="eliminarEstudiante(${e.id})" title="Eliminar">
              <i class="bi bi-trash"></i>
            </button>
          ` : '<span class="text-muted small">Solo lectura</span>'}
        </td>
      </tr>
    `).join('');
  } catch (error) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-danger">Error: ${error.message}</td></tr>`;
  }
}

function abrirModalEstudiante(id = null) {
  if (!puedeGestionarEstudiantes()) {
    alert('Solo el administrador puede gestionar estudiantes');
    return;
  }

  const form = document.getElementById('form-estudiante');
  form.reset();
  document.getElementById('est-id').value = '';
  document.getElementById('modalEstudianteLabel').textContent = id ? 'Editar Estudiante' : 'Nuevo Estudiante';
  document.getElementById('btn-guardar-est').textContent = id ? 'Actualizar' : 'Crear';

  if (id) {
    fetch(`${API_NOTES}/estudiantes/${id}`)
      .then(r => r.json())
      .then(e => {
        document.getElementById('est-id').value = e.id;
        document.getElementById('est-nombre').value = e.nombre;
        document.getElementById('est-idioma').value = e.idioma;
        document.getElementById('est-nivel').value = e.nivel;
        document.getElementById('est-email').value = e.email || '';
      })
      .catch(err => alert('Error: ' + err.message));
  }

  bootstrap.Modal.getOrCreateInstance(document.getElementById('modalEstudiante')).show();
}

async function guardarEstudiante(e) {
  e.preventDefault();
  if (!puedeGestionarEstudiantes()) {
    alert('No tienes permiso para gestionar estudiantes');
    return;
  }

  const id = document.getElementById('est-id').value;
  const data = {
    nombre: document.getElementById('est-nombre').value.trim(),
    idioma: document.getElementById('est-idioma').value,
    nivel: document.getElementById('est-nivel').value,
    email: document.getElementById('est-email').value.trim()
  };

  if (!data.nombre || !data.idioma) {
    alert('Nombre e idioma son obligatorios');
    return;
  }

  try {
    let response;
    if (id) {
      response = await fetch(`${API_NOTES}/estudiantes/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: Number(id), ...data })
      });
    } else {
      response = await fetch(`${API_NOTES}/estudiantes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
    }

    if (!response.ok) throw new Error('Error al guardar estudiante');

    bootstrap.Modal.getInstance(document.getElementById('modalEstudiante'))?.hide();
    cargarEstudiantes();
  } catch (error) {
    alert('Error: ' + error.message);
  }
}

async function eliminarEstudiante(id) {
  if (!puedeGestionarEstudiantes()) return;
  if (!confirm('¿Eliminar este estudiante?')) return;
  try {
    const response = await fetch(`${API_NOTES}/estudiantes/${id}`, { method: 'DELETE' });
    if (!response.ok) throw new Error('Error al eliminar');
    cargarEstudiantes();
  } catch (error) {
    alert('Error: ' + error.message);
  }
}

// ========== NOTAS ==========
async function cargarNotas() {
  const tbody = document.getElementById('tabla-notas');
  if (!tbody) return;

  tbody.innerHTML = '<tr><td colspan="7" class="text-center">Cargando...</td></tr>';

  try {
    const [notasRes, estRes] = await Promise.all([
      fetch(`${API_NOTES}/notas`),
      fetch(`${API_NOTES}/estudiantes`)
    ]);
    const notas = await notasRes.json();
    const estudiantes = await estRes.json();
    const mapEst = Object.fromEntries(estudiantes.map(e => [e.id, e.nombre]));

    if (notas.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" class="text-center">No hay notas registradas</td></tr>';
      return;
    }

    const puedeNotas = puedeGestionarNotas();

    tbody.innerHTML = notas.map(n => `
      <tr>
        <td>${n.id}</td>
        <td>${mapEst[n.estudianteId] || n.estudianteId}</td>
        <td>${n.titulo}</td>
        <td class="text-center">${n.calificacion}</td>
        <td>${n.fecha || '-'}</td>
        <td class="small">${(n.contenido || '').substring(0, 50)}${(n.contenido || '').length > 50 ? '...' : ''}</td>
        <td>
          ${puedeNotas ? `
            <button class="btn btn-sm btn-warning me-1" onclick="abrirModalNota(${n.id})" title="Editar">
              <i class="bi bi-pencil"></i>
            </button>
            <button class="btn btn-sm btn-danger" onclick="eliminarNota(${n.id})" title="Eliminar">
              <i class="bi bi-trash"></i>
            </button>
          ` : '<span class="text-muted">—</span>'}
        </td>
      </tr>
    `).join('');
  } catch (error) {
    tbody.innerHTML = `<tr><td colspan="7" class="text-danger">Error: ${error.message}</td></tr>`;
  }
}

function abrirModalNota(id = null) {
  if (!puedeGestionarNotas()) {
    alert('No tienes permiso para gestionar notas');
    return;
  }

  const form = document.getElementById('form-nota');
  form.reset();
  document.getElementById('nota-id').value = '';
  document.getElementById('modalNotaLabel').textContent = id ? 'Editar Nota' : 'Nueva Nota';
  document.getElementById('btn-guardar-nota').textContent = id ? 'Actualizar' : 'Crear';

  // Asegurar que el select tenga estudiantes
  cargarEstudiantes().then(() => {
    if (id) {
      fetch(`${API_NOTES}/notas/${id}`)
        .then(r => r.json())
        .then(n => {
          document.getElementById('nota-id').value = n.id;
          document.getElementById('nota-estudiante').value = n.estudianteId;
          document.getElementById('nota-titulo').value = n.titulo;
          document.getElementById('nota-contenido').value = n.contenido || '';
          document.getElementById('nota-calificacion').value = n.calificacion;
          document.getElementById('nota-fecha').value = n.fecha || '';
        })
        .catch(err => alert('Error: ' + err.message));
    }
  });

  bootstrap.Modal.getOrCreateInstance(document.getElementById('modalNota')).show();
}

async function guardarNota(e) {
  e.preventDefault();
  if (!puedeGestionarNotas()) {
    alert('No tienes permiso para gestionar notas');
    return;
  }

  const id = document.getElementById('nota-id').value;
  const data = {
    estudianteId: Number(document.getElementById('nota-estudiante').value),
    titulo: document.getElementById('nota-titulo').value.trim(),
    contenido: document.getElementById('nota-contenido').value.trim(),
    calificacion: Number(document.getElementById('nota-calificacion').value),
    fecha: document.getElementById('nota-fecha').value
  };

  if (!data.estudianteId || !data.titulo) {
    alert('Estudiante y título son obligatorios');
    return;
  }

  try {
    let response;
    if (id) {
      response = await fetch(`${API_NOTES}/notas/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: Number(id), ...data })
      });
    } else {
      response = await fetch(`${API_NOTES}/notas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
    }

    if (!response.ok) throw new Error('Error al guardar nota');

    bootstrap.Modal.getInstance(document.getElementById('modalNota'))?.hide();
    cargarNotas();
  } catch (error) {
    alert('Error: ' + error.message);
  }
}

async function eliminarNota(id) {
  if (!puedeGestionarNotas()) return;
  if (!confirm('¿Eliminar esta nota?')) return;
  try {
    const response = await fetch(`${API_NOTES}/notas/${id}`, { method: 'DELETE' });
    if (!response.ok) throw new Error('Error al eliminar');
    cargarNotas();
  } catch (error) {
    alert('Error: ' + error.message);
  }
}

// ========== MIS NOTAS (estudiante) ==========
async function cargarMisNotas() {
  const contenedor = document.getElementById('mis-notas-lista');
  if (!contenedor) return;

  const user = getUsuarioActual();
  if (!user || user.rol !== 'estudiante') {
    contenedor.innerHTML = '<div class="alert alert-warning">Solo disponible para estudiantes.</div>';
    return;
  }

  contenedor.innerHTML = '<div class="text-center py-4"><div class="spinner-border text-primary"></div></div>';

  try {
    const estRes = await fetch(`${API_NOTES}/estudiantes?email=${encodeURIComponent(user.email)}`);
    const estudiantes = await estRes.json();

    if (estudiantes.length === 0) {
      contenedor.innerHTML = `
        <div class="alert alert-info">
          No se encontró un registro de estudiante asociado a tu correo (<strong>${user.email}</strong>).
        </div>`;
      return;
    }

    const estudiante = estudiantes[0];
    const notasRes = await fetch(`${API_NOTES}/notas?estudianteId=${estudiante.id}`);
    const notas = await notasRes.json();

    if (notas.length === 0) {
      contenedor.innerHTML = `
        <div class="alert alert-info">
          Hola <strong>${estudiante.nombre}</strong>, aún no tienes notas registradas.
        </div>`;
      return;
    }

    contenedor.innerHTML = `
      <p class="text-muted mb-3">
        Notas de <strong>${estudiante.nombre}</strong> · ${estudiante.idioma} (${estudiante.nivel})
      </p>
      <div class="table-responsive">
        <table class="table table-bordered table-striped">
          <thead class="table-primary">
            <tr>
              <th>Título</th>
              <th>Calificación</th>
              <th>Fecha</th>
              <th>Contenido</th>
            </tr>
          </thead>
          <tbody>
            ${notas.map(n => `
              <tr>
                <td>${n.titulo}</td>
                <td class="text-center"><span class="badge bg-success">${n.calificacion}</span></td>
                <td>${n.fecha || '-'}</td>
                <td class="small">${n.contenido || '-'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  } catch (error) {
    contenedor.innerHTML = `<div class="alert alert-danger">Error: ${error.message}</div>`;
  }
}

function initNotes() {
  const formEst = document.getElementById('form-estudiante');
  if (formEst) formEst.addEventListener('submit', guardarEstudiante);

  const formNota = document.getElementById('form-nota');
  if (formNota) formNota.addEventListener('submit', guardarNota);

  const btnNuevoEst = document.getElementById('btn-nuevo-estudiante');
  if (btnNuevoEst) btnNuevoEst.addEventListener('click', () => abrirModalEstudiante());

  const btnNuevaNota = document.getElementById('btn-nueva-nota');
  if (btnNuevaNota) btnNuevaNota.addEventListener('click', () => abrirModalNota());
}
