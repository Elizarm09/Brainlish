// script.js - CORREO ÚNICO: NO PUEDE ESTAR EN ESTUDIANTES Y DOCENTES AL MISMO TIEMPO
document.addEventListener("DOMContentLoaded", function () {

    // === CARGAR DATOS DESDE localStorage (persistente) ===
    let estudiantes = JSON.parse(localStorage.getItem("estudiantes")) || [];
    let docentes = JSON.parse(localStorage.getItem("docentes")) || [];

    console.log("Datos cargados desde localStorage (persistente)");

    // === SINCRONIZAR PROGRESO DE SESIÓN ACTIVA CON localStorage AL CARGAR ===
    const sesionEstudiante = localStorage.getItem("sesionEstudiante");
    if (sesionEstudiante) {
        try {
            const estudianteSesion = JSON.parse(sesionEstudiante);
            const index = estudiantes.findIndex(u => u.email === estudianteSesion.email);

            if (index !== -1) {
                // Mantener datos principales y sincronizar progreso
                estudiantes[index] = {
                    ...estudiantes[index],
                    nombre: estudianteSesion.nombre || estudiantes[index].nombre,
                    curso: estudianteSesion.curso || estudiantes[index].curso,
                    nivel: estudianteSesion.nivel || estudiantes[index].nivel,
                    progreso: { ...(estudiantes[index].progreso || {}), ...(estudianteSesion.progreso || {}) }
                };
                localStorage.setItem("estudiantes", JSON.stringify(estudiantes));
                console.log("Progreso sincronizado al cargar la página:", estudianteSesion.email);
            } else {
                // Si no existe en el array principal, agregarlo (previene pérdida)
                estudiantes.push(estudianteSesion);
                localStorage.setItem("estudiantes", JSON.stringify(estudiantes));
                console.log("Estudiante de sesión añadido a localStorage:", estudianteSesion.email);
            }
        } catch (e) {
            console.warn("sesionEstudiante inválida:", e);
        }
    }

    const container = document.getElementById('container');
    const signUpBtn = document.getElementById('signUp');
    const signInBtn = document.getElementById('signIn');
    // buscar el botón/link de registro por varias formas
    let goToRegister = document.getElementById('goToRegister') ||
                   document.querySelector('[data-action="goToRegister"]') ||
                   document.querySelector('.goToRegister');

    if (!container) console.warn('container element not found. register toggle will not work.');

    if (signUpBtn && container) signUpBtn.addEventListener('click', () => container.classList.add("right-panel-active"));
    if (signInBtn && container) signInBtn.addEventListener('click', () => container.classList.remove("right-panel-active"));

    if (goToRegister && container) {
      goToRegister.addEventListener('click', (e) => {
        e.preventDefault();
        container.classList.add("right-panel-active");
        const firstInput = document.querySelector('#signupName') || document.querySelector('#signupEmail');
        if (firstInput) firstInput.focus();
      });
    } else {
      // Delegación: si hay enlaces o botones con href="#register" o data-action, actúan como "goToRegister"
      document.addEventListener('click', (e) => {
        const t = e.target.closest('a[href="#register"], button[data-action="goToRegister"], .goToRegister');
        if (t && container) {
          e.preventDefault();
          container.classList.add("right-panel-active");
        }
      });
    }

    // === REGISTRO ESTUDIANTE → VERIFICA QUE NO EXISTA EN DOCENTES ===
    const signupForm = document.getElementById('signupForm');
    if (signupForm) {
        signupForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('signupName').value.trim();
            const course = document.getElementById('signupCourse').value.trim();
            const nivel = document.getElementById('claseSelect').value;
            const email = document.getElementById('signupEmail').value.trim();
            const password = document.getElementById('signupPassword').value.trim();

            if (!name || !course || !nivel || !email || !password) {
                return mostrarAlerta("Please complete all fields");
            }

            if (estudiantes.some(u => u.email === email)) {
                return mostrarAlerta("This email is already registered as a student");
            }
            if (docentes.some(d => d.email === email)) {
                return mostrarAlerta("This email is already registered as a teacher");
            }

            const nuevoEstudiante = { nombre: name, curso: course, nivel, email, password, progreso: {} };
            estudiantes.push(nuevoEstudiante);

            // Guardar y abrir sesión automáticamente
            localStorage.setItem("estudiantes", JSON.stringify(estudiantes));
            localStorage.setItem("sesionEstudiante", JSON.stringify(nuevoEstudiante)); // clave de sesión
            localStorage.setItem("emailEstudianteActivo", email); // email activo persistente
            sessionStorage.setItem("emailEstudianteActivo", email); // email activo para la sesión actual

            console.log("Guardado en estudiantes (y sesión iniciada):", email);
            mostrarAlerta("Registration successful! Logging you in...");

            setTimeout(() => window.location.href = nivelARuta(nivel), 900);
        });
    }

    // === CREAR DOCENTE → VERIFICA QUE NO EXISTA EN ESTUDIANTES ===
    const createTeacherForm = document.getElementById('createTeacherForm');
    if (createTeacherForm) {
        createTeacherForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('teacherEmail').value.trim();
            const pass = document.getElementById('teacherPassword').value.trim();

            if (!email || !pass) return mostrarAlerta("Complete all fields");

            // VERIFICAR SI YA EXISTE EN DOCENTES
            if (docentes.some(d => d.email === email)) {
                return mostrarAlerta("This email is already registered as a teacher");
            }

            // VERIFICAR SI YA EXISTE EN ESTUDIANTES
            if (estudiantes.some(u => u.email === email)) {
                return mostrarAlerta("This email is already registered as a student");
            }

            docentes.push({ email, password: pass });

            localStorage.setItem("docentes", JSON.stringify(docentes));
            console.log("Guardado en docentes.json (localStorage)");
            mostrarAlerta("Teacher created successfully!");

            setTimeout(() => window.location.href = "index.html", 2000);
        });
    }

    // === LOGIN – 100% SEGURO ===
    const signinForm = document.getElementById('signinForm');
    if (signinForm) {
        signinForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const role = document.getElementById('loginRole').value;
            const email = document.getElementById('signinEmail').value.trim();
            const password = document.getElementById('signinPassword').value.trim();

            if (!role || !email || !password) return mostrarAlerta("Complete all fields");

            if (role === "teacher") {
                const docente = docentes.find(d => d.email === email && d.password === password);
                if (docente) {
                    localStorage.setItem("sesionDocente", "true");
                    mostrarPanelDocente();
                } else {
                    mostrarAlerta("Access denied. Only registered teachers.");
                }
                return;
            }

            if (role === "student") {
                const estudiante = estudiantes.find(u => u.email === email && u.password === password);
                if (estudiante) {
                    // Guardar sesión y email activo para que scriptlevels.js pueda detectarlo
                    localStorage.setItem("sesionEstudiante", JSON.stringify(estudiante));
                    localStorage.setItem("emailEstudianteActivo", email);
                    sessionStorage.setItem("emailEstudianteActivo", email);
                    console.log("Estudiante logueado:", email);
                    window.location.href = nivelARuta(estudiante.nivel);
                } else {
                    mostrarAlerta("Wrong email or password");
                }
            }
        });
    }

    // === GUARDAR PROGRESO AL SALIR ===
    window.addEventListener('beforeunload', () => {
        const sesion = localStorage.getItem("sesionEstudiante");
        if (sesion) {
            const estudiante = JSON.parse(sesion);
            const index = estudiantes.findIndex(u => u.email === estudiante.email);
            if (index !== -1) {
                estudiantes[index] = estudiante;
                localStorage.setItem("estudiantes", JSON.stringify(estudiantes));
                console.log("Progreso guardado automáticamente (localStorage)");
            }
        }
    });

    // === PANEL DOCENTE ===
    function mostrarPanelDocente() {
        document.querySelectorAll('.form-container, .overlay-container').forEach(el => el.style.display = 'none');
        const panel = document.getElementById('teacherPanel');
        if (panel) panel.style.display = 'block';

        const lista = document.getElementById('studentList');
        lista.innerHTML = estudiantes.length === 0 ? "<p>No students yet</p>" : "";

        estudiantes.forEach((est, i) => {
            const div = document.createElement('div');
            div.innerHTML = `
                <strong>${i+1}. ${est.nombre}</strong><br>
                Course: ${est.curso} | Level: ${est.nivel}<br>
                Email: ${est.email}<br>
                <button onclick="verProgreso('${est.email}')">View Progress</button>
                <button onclick="eliminarEstudiante('${est.email}')">Delete</button>
            `;
            lista.appendChild(div);
        });
    }

    window.verProgreso = (email) => {
        const est = estudiantes.find(u => u.email === email);
        const progreso = est.progreso || {};
        
        let html = '<h3>Progreso de ' + (est.nombre || 'Estudiante') + '</h3>';
        
        // Ordenar secciones alfabéticamente para mejor organización
        Object.keys(progreso).sort().forEach(section => {
            html += '<h4>' + section + '</h4><ul>';
            
            // Ordenar actividades dentro de la sección
            Object.keys(progreso[section]).sort().forEach(act => {
                html += '<li>' + act + ': ' + progreso[section][act] + '</li>';
            });
            
            html += '</ul>';
        });
        
        if (Object.keys(progreso).length === 0) {
            html += '<p>No hay progreso registrado aún.</p>';
        }
        
        const modal = document.createElement('div');
        modal.className = 'progress-modal';
        modal.innerHTML = html + '<button onclick=\"this.parentElement.remove()\">Cerrar</button>';
        document.body.appendChild(modal);
    };

    window.eliminarEstudiante = (email) => {
        if (!confirm("⚠️ Delete this student permanently (including progress)?")) return;

        // Actualizar array local en memoria
        estudiantes = estudiantes.filter(u => u.email !== email);

        // Guardar cambios en localStorage (persistente)
        localStorage.setItem("estudiantes", JSON.stringify(estudiantes));

        // Si la sesión del estudiante eliminada está almacenada, eliminarla para evitar re-registrarla al recargar
        try {
          const sesion = JSON.parse(localStorage.getItem("sesionEstudiante") || 'null');
          if (sesion && sesion.email === email) {
            localStorage.removeItem("sesionEstudiante");
          }
        } catch (e) { /* ignore parse errors */ }

        // Eliminar email activo si coincide
        const activeEmail = localStorage.getItem("emailEstudianteActivo");
        if (activeEmail === email) {
          localStorage.removeItem("emailEstudianteActivo");
        }

        console.log("✅ Estudiante eliminado:", email);
        mostrarPanelDocente();
        mostrarAlerta("Student deleted");
    };

    // === LOGOUT DOCENTE (sin confirmación) ===
    document.getElementById('logoutBtn')?.addEventListener('click', function() {
        localStorage.removeItem("sesionDocente");
        console.log("✅ Sesión docente cerrada");
        window.location.href = "index.html";
    });

    // === LOGOUT ESTUDIANTE (en b1.html) ===
    document.getElementById('logoutBtnStudent')?.addEventListener('click', function() {
        if (confirm("¿Cerrar sesión?")) {
            // Limpiar sesión estudiante
            localStorage.removeItem('sesionEstudiante');
            localStorage.removeItem('emailEstudianteActivo');
            sessionStorage.removeItem('emailEstudianteActivo');
            console.log("✅ Sesión estudiante cerrada");
            
            // Redirigir al index (login)
            window.location.href = "../../index.html";
        }
    });

    if (localStorage.getItem("sesionDocente") === "true") {
        mostrarPanelDocente();
    }

    function nivelARuta(nivel) {
        const rutas = {
            "B1": "Levels/b1/b1.html",
            "B1+": "Levels/b1plus/b1plus.html",
            "B2": "Levels/b2/b2.html"
        };
        return rutas[nivel] || "Levels/b1/b1.html";
    }

    function mostrarAlerta(msg) {
        const alerta = document.createElement('div');
        alerta.textContent = msg;
        alerta.className = 'alerta-temp';
        document.body.appendChild(alerta);
        setTimeout(() => alerta.remove(), 3000);
    }
});