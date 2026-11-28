# LanguageNotes – Sistema de Notas de Idiomas

## 1. Presentación del proyecto

**LanguageNotes** es una aplicación web desarrollada como proyecto de **Programación WEB** de la **Universidad Tecnológica de Santander (UTS)**.  

Su propósito es gestionar de forma centralizada las **notas académicas de estudiantes de idiomas**, permitiendo a administradores, profesores y estudiantes interactuar según su rol. La aplicación incluye autenticación, control de acceso por roles, CRUD de estudiantes, notas y artículos, y una interfaz moderna basada en Bootstrap 5.

La solución utiliza:
- **Frontend**: HTML5, CSS3, Bootstrap 5, Bootstrap Icons y JavaScript (Vanilla).
- **Backend simulado**: JSON Server (API REST sobre `db.json`).
- **Almacenamiento de sesión**: `localStorage`.

---

## 2. Integrantes
**Stephannya Becerra viviescas CC 1005370440**

**Dylan Leandro Delgado Leon CC 1097488015**

**Institución**: Universitaria Tecnológica de Santander (UTS)  
**Asignatura**: Programación WEB  
**Año**: 2026

---

## 3. Temática

El proyecto se enmarca en la **gestión académica de cursos de idiomas**.  

Permite registrar estudiantes, asociarles notas de aprendizaje (gramática, vocabulario, etc.), calificar su desempeño y mantener un módulo auxiliar de artículos (inventario de ejemplo). Todo el acceso está protegido por un sistema de roles que diferencia las responsabilidades de:

- **Administrador**: control total del sistema.
- **Profesor**: gestión de notas de los estudiantes.
- **Estudiante**: consulta de sus propias notas (solo lectura).

---

## 4. Objetivos del proyecto

### Objetivo general
Desarrollar una aplicación web funcional que permita la gestión de notas de idiomas con autenticación y control de acceso basado en roles.

### Objetivos específicos
1. Implementar un sistema de autenticación (login / registro) con validación de correo y contraseña segura.
2. Definir e implementar tres roles de usuario (admin, profesor, estudiante) con permisos diferenciados.
3. Realizar el CRUD completo de:
   - Usuarios (solo administrador)
   - Estudiantes (solo administrador)
   - Notas (administrador y profesor)
   - Artículos (solo administrador)
4. Permitir que el estudiante visualice únicamente sus propias notas.
5. Construir una interfaz responsive, amigable y profesional utilizando Bootstrap 5.
6. Utilizar una API REST simulada con JSON Server para persistir los datos.

---

## 5. Justificación

En el contexto educativo actual, especialmente en la enseñanza de idiomas, es necesario contar con herramientas digitales que faciliten el seguimiento del progreso de los estudiantes. LanguageNotes responde a esta necesidad al ofrecer:

- **Centralización de la información**: todas las notas y datos de los estudiantes se encuentran en un solo lugar.
- **Control de acceso**: cada actor del proceso (admin, profesor, estudiante) solo puede realizar las acciones que le corresponden, mejorando la seguridad y la organización.
- **Facilidad de uso**: la interfaz limpia y moderna reduce la curva de aprendizaje.
- **Escalabilidad pedagógica**: el sistema puede ampliarse fácilmente con más módulos (asistencia, exámenes, reportes, etc.).
- **Aprendizaje práctico**: el desarrollo del proyecto permite aplicar conceptos de Programación WEB (HTML, CSS, JavaScript, consumo de API REST, autenticación, roles y componentes reutilizables).

---

## 6. Requerimientos

### 6.1 Requerimientos funcionales

| ID   | Descripción                                                                 | Actor principal      |
|------|-----------------------------------------------------------------------------|----------------------|
| RF01 | El sistema debe permitir el registro de nuevos usuarios.                    | Visitante            |
| RF02 | El sistema debe permitir el inicio de sesión con correo y contraseña.       | Usuario              |
| RF03 | El sistema debe validar que la contraseña cumpla reglas de seguridad (mínimo 5 caracteres, mayúscula, número y carácter especial). | Usuario |
| RF04 | El sistema debe mantener la sesión del usuario mediante `localStorage`.     | Sistema              |
| RF05 | El administrador debe poder gestionar (crear, editar, eliminar) usuarios.   | Admin                |
| RF06 | El administrador debe poder gestionar (crear, editar, eliminar) estudiantes.| Admin                |
| RF07 | El administrador y el profesor deben poder gestionar (crear, editar, eliminar) notas de los estudiantes. | Admin / Profesor |
| RF08 | El estudiante solo debe poder consultar las notas asociadas a su correo.    | Estudiante           |
| RF09 | El administrador debe poder gestionar (crear, editar, eliminar) artículos.  | Admin                |
| RF10 | El sistema debe mostrar el menú de navegación según el rol del usuario.     | Sistema              |
| RF11 | El sistema debe permitir cerrar sesión y limpiar los datos de sesión.       | Usuario              |
| RF12 | El sistema debe mostrar la fecha y hora actual en la interfaz.              | Sistema              |

### 6.2 Requerimientos no funcionales

| ID    | Descripción                                                                 |
|-------|-----------------------------------------------------------------------------|
| RNF01 | La aplicación debe ser responsive y adaptarse a dispositivos de escritorio y móviles. |
| RNF02 | La interfaz debe ser intuitiva y consistente, utilizando Bootstrap 5.       |
| RNF03 | El tiempo de respuesta de las operaciones CRUD debe ser inferior a 2 segundos (en entorno local). |
| RNF04 | La contraseña debe cumplir criterios mínimos de complejidad.                |
| RNF05 | El código debe estar organizado en módulos (auth, notes, articulos, config, app). |
| RNF06 | Los datos deben persistir mediante JSON Server (`db.json`).                 |
| RNF07 | La aplicación debe funcionar correctamente en los navegadores modernos (Chrome, Firefox, Edge). |
| RNF08 | El sistema debe manejar errores de conexión con la API de forma amigable.   |

---

## 7. Cómo ejecutar el proyecto

### Requisitos previos
- Node.js instalado
- Navegador moderno

### Pasos

```bash
cd LanguageNotes
npm install
npm start
```

Esto levanta **json-server** en `http://localhost:3000`.

Luego abre `index.html` en el navegador (recomendado con Live Server o similar).

---

## 8. Roles y permisos

| Rol          | Permisos                                              |
|--------------|-------------------------------------------------------|
| **admin**    | Control total: usuarios, estudiantes, notas, artículos |
| **profesor** | Puede crear, editar y borrar notas de estudiantes     |
| **estudiante** | Solo puede ver sus propias notas (solo lectura)     |

---

## 9. Credenciales de prueba

| Rol        | Email                        | Password   |
|------------|------------------------------|------------|
| Admin      | admin@languagenotes.com      | Admin@123  |
| Profesor   | profesor@languagenotes.com   | Prof@123   |
| Estudiante | ana@example.com              | Est@123    |

> **Nota**: Las contraseñas cumplen las reglas de validación implementadas (mayúscula, número y carácter especial).

---

## 10. Estructura del proyecto

```
LanguageNotes/
├── index.html                 # Cascarón principal
├── components/                # Fragmentos HTML (login, secciones, modales)
│   ├── app-shell.html
│   ├── login.html
│   ├── inicio.html
│   ├── notas.html
│   ├── mis-notas.html
│   ├── articulos.html
│   ├── config.html
│   ├── password.html
│   └── modales...
├── css/
│   └── styles.css
├── js/
│   ├── components-loader.js   # Carga de componentes HTML
│   ├── auth.js                # Login, registro y roles
│   ├── app.js                 # Navegación y plantilla según rol
│   ├── notes.js               # CRUD estudiantes y notas
│   ├── articulos.js           # CRUD artículos
│   └── config.js              # CRUD usuarios (admin)
├── img/                       # Logos
├── db.json                    # Base de datos (JSON Server)
├── package.json
└── README.md
```

---

## 11. Tecnologías utilizadas

- HTML5 / CSS3
- Bootstrap 5 + Bootstrap Icons
- JavaScript (ES6+)
- Fetch API
- JSON Server
- LocalStorage

---

**LanguageNotes** – Proyecto académico de Programación WEB · UTS
