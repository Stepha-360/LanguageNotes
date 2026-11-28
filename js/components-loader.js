async function cargarComponente(url, destino) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`No se pudo cargar ${url}`);
  }
  const html = await response.text();
  document.querySelector(destino).innerHTML = html;
}

async function cargarScript(url) {
  await new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = url;
    script.onload = resolve;
    script.onerror = () => reject(new Error(`No se pudo cargar ${url}`));
    document.body.appendChild(script);
  });
}

async function iniciarAplicacion() {
  try {
    await cargarComponente('components/login.html', '#login-slot');
    await cargarComponente('components/app-shell.html', '#app-slot');
    await cargarComponente('components/inicio.html', '#section-inicio-slot');
    await cargarComponente('components/articulos.html', '#section-articulos-slot');
    await cargarComponente('components/mis-notas.html', '#section-mis-notas-slot');
    await cargarComponente('components/notas.html', '#section-notas-slot');
    await cargarComponente('components/config.html', '#section-config-slot');
    await cargarComponente('components/password.html', '#section-password-slot');
    await cargarComponente('components/modal-articulo.html', '#modal-articulo-slot');
    await cargarComponente('components/modal-estudiante.html', '#modal-estudiante-slot');
    await cargarComponente('components/modal-nota.html', '#modal-nota-slot');

    await cargarScript('js/auth.js');
    await cargarScript('js/app.js');
    await cargarScript('js/config.js');
    await cargarScript('js/notes.js');
    await cargarScript('js/articulos.js');

    initApp();
  } catch (error) {
    document.body.innerHTML = `
      <main class="container py-5">
        <div class="alert alert-danger">
          <strong>Error al iniciar LanguageNotes.</strong>
          <div>${error.message}</div>
          <small>Ejecuta el proyecto con Live Server o desde un servidor HTTP.</small>
        </div>
      </main>`;
  }
}

document.addEventListener('DOMContentLoaded', iniciarAplicacion);
