/**
 * articulos.js - CRUD de Artículos (solo Administrador)
 */
const URL_ARTICULOS = 'http://localhost:3000/articulos/';

let opcion = '';
let idForm = 0;
let modalArticulo = null;
let formArticulo = null;
let descripcion = null;
let precio = null;
let stock = null;
let contenedor = null;

function initArticulosDOM() {
  const modalEl = document.getElementById('modalArticulo');
  if (!modalEl) return false;

  modalArticulo = bootstrap.Modal.getOrCreateInstance(modalEl);
  formArticulo = document.querySelector('#formArticulo');
  descripcion = document.getElementById('descripcion');
  precio = document.getElementById('precio');
  stock = document.getElementById('stock');
  contenedor = document.querySelector('#tablaArticulos tbody');
  return true;
}

function mostrarArticulos(articulos) {
  if (!contenedor) return;

  contenedor.innerHTML = articulos.map(articulo => `
    <tr>
      <td class="text-center">${articulo.id}</td>
      <td>${articulo.descripcion}</td>
      <td class="text-end">${articulo.precio}</td>
      <td class="text-center">${articulo.stock}</td>
      <td class="text-center">
        <button type="button" class="btnEditar btn btn-primary btn-sm me-1">Editar</button>
        <button type="button" class="btnBorrar btn btn-danger btn-sm">Borrar</button>
      </td>
    </tr>
  `).join('');
}

function cargarArticulos() {
  if (!esAdmin()) return;
  if (!initArticulosDOM()) return;

  fetch(URL_ARTICULOS)
    .then(response => {
      if (!response.ok) throw new Error('No se pudo conectar con json-server');
      return response.json();
    })
    .then(mostrarArticulos)
    .catch(error => {
      contenedor.innerHTML = `<tr><td colspan="5" class="text-danger text-center">${error.message}</td></tr>`;
    });
}

function prepararCrearArticulo() {
  if (!initArticulosDOM()) return;
  descripcion.value = '';
  precio.value = '';
  stock.value = '';
  opcion = 'crear';
  document.getElementById('modalArticuloLabel').textContent = 'Nuevo Artículo';
  modalArticulo.show();
}

function initArticulos() {
  const btnCrear = document.getElementById('btnCrear');
  if (btnCrear) btnCrear.addEventListener('click', prepararCrearArticulo);

  document.addEventListener('click', event => {
    const botonBorrar = event.target.closest('.btnBorrar');
    if (botonBorrar) {
      if (!esAdmin()) return;
      const fila = botonBorrar.closest('tr');
      const id = fila.children[0].textContent;
      if (!confirm('¿Seguro que desea eliminar este artículo?')) return;

      fetch(URL_ARTICULOS + id, { method: 'DELETE' })
        .then(response => {
          if (!response.ok) throw new Error('Error al eliminar');
          cargarArticulos();
        })
        .catch(error => alert(error.message));
      return;
    }

    const botonEditar = event.target.closest('.btnEditar');
    if (botonEditar) {
      if (!esAdmin() || !initArticulosDOM()) return;
      const fila = botonEditar.closest('tr');
      idForm = fila.children[0].textContent;
      descripcion.value = fila.children[1].textContent;
      precio.value = fila.children[2].textContent;
      stock.value = fila.children[3].textContent;
      opcion = 'editar';
      document.getElementById('modalArticuloLabel').textContent = 'Editar Artículo';
      modalArticulo.show();
    }
  });

  formArticulo = document.getElementById('formArticulo');
  if (formArticulo) formArticulo.addEventListener('submit', guardarArticulo);
}

function guardarArticulo(event) {
  event.preventDefault();
  if (!esAdmin() || !initArticulosDOM()) return;

  const body = {
    descripcion: descripcion.value,
    precio: Number(precio.value),
    stock: Number(stock.value)
  };

  const opciones = opcion === 'crear'
    ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
    : { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) };
  const url = opcion === 'crear' ? URL_ARTICULOS : URL_ARTICULOS + idForm;

  fetch(url, opciones)
    .then(response => {
      if (!response.ok) throw new Error('Error al guardar el artículo');
      cargarArticulos();
      modalArticulo.hide();
    })
    .catch(error => alert(error.message));
}
