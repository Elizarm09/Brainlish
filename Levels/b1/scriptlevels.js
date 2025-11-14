// ------------------------------
// TAB MANAGEMENT
// ------------------------------
function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  sidebar.classList.toggle('collapsed');
}

const tabButtons = document.querySelectorAll('.subtab-button');
const tabContents = document.querySelectorAll('.subtab-content');

tabButtons.forEach(button => {
  button.addEventListener('click', (evt) => {
    const target = button.getAttribute('onclick').match(/'(b1-[a-z-]+)'/)[1];
    if (!target) return;

    tabButtons.forEach(btn => {
      btn.classList.remove('active');
      btn.setAttribute('aria-selected', 'false');
      btn.setAttribute('tabindex', '-1');
    });
    tabContents.forEach(content => {
      content.hidden = true;
      content.style.display = 'none';
    });

    button.classList.add('active');
    button.setAttribute('aria-selected', 'true');
    button.setAttribute('tabindex', '0');

    const content = document.getElementById(target);
    if (content) {
      content.hidden = false;
      content.style.display = 'block';
    }
  });
});

// LISTENING





// === LISTENING - AUDIO SIN ERRORES ===
const sharedAudio = new Audio();

document.querySelectorAll('.play-word').forEach(item => {
  item.addEventListener('click', () => {
    // Detener cualquier audio anterior de forma segura
    try {
      sharedAudio.pause();
      sharedAudio.currentTime = 0;
    } catch (e) {
      // ignore
    }

    // Cambiar fuente solo si es diferente
    const newSrc = item.getAttribute('data-audio');
    if (sharedAudio.src !== newSrc) {
      sharedAudio.src = newSrc;
    }

    // Reproducir con manejo de la promesa para evitar errores en consola
    const playPromise = sharedAudio.play();
    if (playPromise !== undefined) {
      playPromise.catch(error => {
        // Navegadores bloquean reproducción automática al inicio; informar silenciosamente
        console.warn("Audio bloqueado por navegador (normal al inicio). Haz clic en la página para activar.");
      });
    }
  });
});

function openSubTab(evt, subTabId) {
  const subtabs = document.querySelectorAll('.subtab-content');
  const buttons = document.querySelectorAll('.subtab-button');

  subtabs.forEach(tab => tab.style.display = 'none');
  buttons.forEach(btn => btn.classList.remove('active'));

  const targetSubtab = document.getElementById(subTabId);
  if (targetSubtab) targetSubtab.style.display = 'block';

  if (evt?.currentTarget) {
    evt.currentTarget.classList.add('active');
  }
}

//-------------------------------
// ACTIVITIES 
//-------------------------------
function checkAnswer(button, isCorrect) {
  const card = button.closest('.activity-card');
  const result = card.querySelector('.message-result');
  const retryBtn = card.querySelector('.retry-btn');
  const allButtons = card.querySelectorAll('button');

  // Desactivar todos los botones de respuesta
  allButtons.forEach(btn => {
    if (btn !== retryBtn) btn.disabled = true;
  });

  // Mostrar resultado
  if (isCorrect) {
    result.textContent = "✅ Correct! Well done.";
    result.classList.remove('error');
    result.classList.add('success');

    // Guardar progreso si es correcto
    const actividadId = card.getAttribute('data-actividad-id');
    if (actividadId) {
      guardarProgreso("Grammar", actividadId);
      console.log("Guardado:", "Grammar", actividadId);
    }

  } else {
    result.textContent = "❌ Not quite right. Try again!";
    result.classList.remove('success');
    result.classList.add('error');
    retryBtn.style.display = 'inline-block';
  }
}

function resetCard(button) {
  const card = button.closest('.activity-card');
  const result = card.querySelector('.message-result');
  const retryBtn = card.querySelector('.retry-btn');
  const allButtons = card.querySelectorAll('button');

  // Resetear botones
  allButtons.forEach(btn => {
    if (btn !== retryBtn) btn.disabled = false;
  });

  // Limpiar resultado
  result.textContent = '';
  result.classList.remove('success', 'error');
  retryBtn.style.display = 'none';
}


//-------------------------------
// MATCHING ACTIVITY
//-------------------------------
const pairs = [
  { word: "Neighbor", image: "People/Neighbor.jpg" },
  { word: "To graduate", image: "Work/To graduate.jpg" },
  { word: "Ticket", image: "Travel/Ticket.jpg" },
  { word: "Friend", image: "People/Friend.jpg" },
  { word: "Luggage", image: "Travel/Luggage.jpg" }
];

let selectedWord = null;
let selectedImage = null;
let matchedPairs = [];

function setupMatchActivity() {
  const wordRow = document.getElementById("wordRow");
  const imageRow = document.getElementById("imageRow");
  const result = document.getElementById("matchResult");

  wordRow.innerHTML = "";
  imageRow.innerHTML = "";
  result.textContent = "";
  result.className = "message-result";
  matchedPairs = [];

  const shuffledWords = [...pairs].sort(() => Math.random() - 0.5);
  const shuffledImages = [...pairs].sort(() => Math.random() - 0.5);

  shuffledWords.forEach((pair, index) => {
    const wordDiv = document.createElement("div");
    wordDiv.textContent = pair.word;
    wordDiv.className = "match-item";
    wordDiv.dataset.word = pair.word;
    wordDiv.onclick = () => selectWord(wordDiv);
    wordRow.appendChild(wordDiv);
  });

  shuffledImages.forEach((pair, index) => {
    const img = document.createElement("img");
    img.src = pair.image;
    img.alt = pair.word;
    img.className = "match-image";
    img.dataset.word = pair.word;
    img.onclick = () => selectImage(img);
    imageRow.appendChild(img);
  });
}

function selectWord(element) {
  selectedWord = element;
  highlightSelection(element);
  tryMatch();
}

function selectImage(element) {
  selectedImage = element;
  highlightSelection(element);
  tryMatch();
}

function highlightSelection(element) {
  document.querySelectorAll(".match-item, .match-image").forEach(el => {
    if (!matchedPairs.some(pair => pair.word === el.dataset.word)) {
      el.className = el.className.replace(/pair-color-\d/, "").trim();
    }
  });
}

function tryMatch() {
  if (selectedWord && selectedImage) {
    const word = selectedWord.dataset.word;
    const imageWord = selectedImage.dataset.word;

    if (word === imageWord && !matchedPairs.some(pair => pair.word === word)) {
      const pairIndex = matchedPairs.length;
      selectedWord.classList.add(`pair-color-${pairIndex}`);
      selectedImage.classList.add(`pair-color-${pairIndex}`);
      matchedPairs.push({ word });

      document.getElementById("matchResult").textContent = `${matchedPairs.length} of ${pairs.length} matched`;

      if (matchedPairs.length === pairs.length) {
        document.getElementById("matchResult").textContent = "✅ All pairs matched!";
        document.getElementById("matchResult").classList.add("success");

        // GUARDAR PROGRESO para la actividad 10 (Grammar)
        const matchCard = document.getElementById('match-activity') || document.querySelector('.activity-card[data-actividad-id*="actividad10"]');
        let actividadId = matchCard ? (matchCard.getAttribute('data-actividad-id') || null) : null;
        if (!actividadId) actividadId = 'actividad10(Grammar)';
        guardarProgreso('Grammar', actividadId);
        console.log("✅ Progreso guardado:", 'Grammar', actividadId);
      }
    } else {
      document.getElementById("matchResult").textContent = "❌ Incorrect match. Try again.";
      document.getElementById("matchResult").classList.add("error");
    }

    selectedWord = null;
    selectedImage = null;
  }
}

// ← Ejecuta la actividad automáticamente al cargar
window.addEventListener("DOMContentLoaded", setupMatchActivity);


//-------------------------------
// DRAG AND DROP ACTIVITY
//-------------------------------

// Frase correcta en orden
const correctOrder = ["I", "always", "have", "breakfast", "at", "7:30", "o'clock."];

// Palabras disponibles (puedes cambiar el orden si lo deseas)
const words = [...correctOrder];

// === DRAG & DROP INITIALIZATION ===
function initDragAndDrop() {
  const activityCard = document.querySelector('.activity-card[data-actividad-id*="actividad3"]');
  if (!activityCard) return;

  const draggables = activityCard.querySelectorAll('.draggable');
  const dropZones = activityCard.querySelectorAll('.drop-zone');

  // Hacer draggables los elementos
  draggables.forEach(draggable => {
    draggable.addEventListener('dragstart', (e) => {
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/html', draggable.innerHTML);
      draggable.style.opacity = '0.5';
    });

    draggable.addEventListener('dragend', (e) => {
      draggable.style.opacity = '1';
    });
  });

  // Hacer drop zones receptoras
  dropZones.forEach(zone => {
    zone.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      zone.style.backgroundColor = '#e0f7ff';
      zone.style.borderColor = '#00ccff';
    });

    zone.addEventListener('dragleave', (e) => {
      zone.style.backgroundColor = 'white';
      zone.style.borderColor = '#ccc';
    });

    zone.addEventListener('drop', (e) => {
      e.preventDefault();
      const dragging = document.querySelector('.draggable[draggable="true"][style*="opacity: 0.5"]') || 
                       document.querySelector('.draggable[draggable="true"]');
      
      const sourceElement = e.dataTransfer.getData('text/html');
      
      // Buscar cuál draggable se está moviendo
      let draggedElement = null;
      draggables.forEach(d => {
        if (d.innerHTML === sourceElement) {
          draggedElement = d;
        }
      });

      if (draggedElement) {
        // Poner el texto en la zona drop
        zone.textContent = draggedElement.textContent;
        zone.style.backgroundColor = 'white';
        zone.style.borderColor = '#ccc';
        
        // Marcar como usado (opcional)
        draggedElement.style.opacity = '0.3';
      }
    });
  });
}

// Inicializar cuando cargue la página
document.addEventListener('DOMContentLoaded', function() {
  initDragAndDrop();
});

// === SETUP CLICK WORDS - REINICIAR DRAG & DROP ===
function setupClickWords() {
  const activityCard = document.querySelector('.activity-card[data-actividad-id*="actividad3"]');
  if (!activityCard) return;

  const wordOptions = activityCard.querySelector('#wordOptions');
  const sentenceBox = activityCard.querySelector('#sentenceBox');
  const dragResult = activityCard.querySelector('#dragResult');
  const retryBtn = activityCard.querySelector('.retry-btn');
  const checkBtn = activityCard.querySelector('#checkBtn');

  // Limpiar zonas drop
  const dropZones = sentenceBox.querySelectorAll('.drop-zone');
  dropZones.forEach(zone => {
    zone.textContent = '';
    zone.style.backgroundColor = 'white';
    zone.style.borderColor = '#ccc';
  });

  // Limpiar mensaje
  if (dragResult) {
    dragResult.textContent = '';
    dragResult.className = 'message-result';
  }

  // Restaurar draggables
  const draggables = wordOptions.querySelectorAll('.draggable');
  draggables.forEach(d => {
    d.style.opacity = '1';
    d.draggable = true;
  });

  // Ocultar botón retry, mostrar check
  if (retryBtn) retryBtn.style.display = 'none';
  if (checkBtn) checkBtn.style.display = 'block';

  // Reinicializar drag & drop
  initDragAndDrop();
}

// === DRAG & DROP - VERIFICAR ORDEN ===
function checkDragOrder(buttonOrEvent) {
  let activityCard = null;

  if (buttonOrEvent && typeof buttonOrEvent === 'object') {
    if (buttonOrEvent.closest) {
      activityCard = buttonOrEvent.closest('.activity-card');
    }
  }

  if (!activityCard) {
    activityCard = document.querySelector('.activity-card[data-actividad-id*="actividad3"]');
  }

  if (!activityCard) {
    console.error("No activity card found");
    return;
  }

  const dropZones = activityCard.querySelectorAll('.drop-zone');
  const result = activityCard.querySelector('#dragResult');
  const retryBtn = activityCard.querySelector('.retry-btn');
  const checkBtn = activityCard.querySelector('#checkBtn');

  if (!result || dropZones.length === 0) {
    console.error("No result element or drop zones found");
    return;
  }

  let correctCount = 0;
  const total = dropZones.length;

  // Validar cada zona
  dropZones.forEach((zone) => {
    const currentText = (zone.textContent || '').replace(/\s+/g, ' ').trim();
    const correctText = ((zone.dataset.correct || '') + '').replace(/\s+/g, ' ').trim();

    console.log("Comparando:", currentText, "vs", correctText);

    if (currentText === correctText && currentText !== '') {
      zone.style.backgroundColor = '#d4edda';
      zone.style.borderColor = '#28a745';
      correctCount++;
    } else {
      zone.style.backgroundColor = '#f8d7da';
      zone.style.borderColor = '#dc3545';
    }
  });

  // Mostrar resultado
  if (correctCount === total && total > 0) {
    result.textContent = `✅ ¡Perfecto! ${correctCount}/${total} correctas`;
    result.className = 'correct-message';
    
    if (checkBtn) checkBtn.style.display = 'none';
    if (retryBtn) retryBtn.style.display = 'block';
    
    // GUARDAR PROGRESO: preferir data-actividad-id del contenedor
    let actividadId = activityCard.getAttribute('data-actividad-id') || activityCard.id || null;
    // Si por alguna razón tenemos un id genérico anterior ("drag-drop-order"), reemplazarlo
    if (!actividadId || /drag[-_ ]?drop/i.test(actividadId)) {
      actividadId = 'actividad3(Grammar)';
    }
    if (actividadId) {
      guardarProgreso('Grammar', actividadId);
      console.log("✅ Progreso guardado:", 'Grammar', actividadId);
    }
  } else {
    result.textContent = `❌ Inténtalo de nuevo: ${correctCount}/${total}`;
    result.className = 'error-message';
    
    // Mostrar botón retry
    if (retryBtn) retryBtn.style.display = 'block';
    if (checkBtn) checkBtn.style.display = 'block';
  }
}

// === SESSION HELPERS ===
function setActiveStudentEmail(email) {
  if (!email) return;
  // guardar en session para la sesión actual
  sessionStorage.setItem('emailEstudianteActivo', email);
  // opcional: también en localStorage si quieres persistir entre sesiones
  localStorage.setItem('emailEstudianteActivo', email);
  // mantener variable global por compatibilidad
  window.emailEstudianteActivo = email;
}

function getActiveStudentEmail() {
  // 1) sessionStorage (preferible)
  let email = sessionStorage.getItem('emailEstudianteActivo');
  if (email) return email;

  // 2) localStorage (if persisted)
  email = localStorage.getItem('emailEstudianteActivo');
  if (email) return email;

  // 3) stored session object (common naming in other projects)
  try {
    const sesion = JSON.parse(sessionStorage.getItem('sesionEstudiante') || 'null');
    if (sesion && sesion.email) return sesion.email;
  } catch (e) { /* ignore */ }

  try {
    const sesionLS = JSON.parse(localStorage.getItem('sesionEstudiante') || 'null');
    if (sesionLS && sesionLS.email) return sesionLS.email;
  } catch (e) { /* ignore */ }

  // 4) global variable fallback
  if (window.emailEstudianteActivo) return window.emailEstudianteActivo;

  // No email found
  return null;
}

// === GUARDAR PROGRESO EN localStorage (robusto) ===
function guardarProgreso(seccion, actividadId) {
  const emailEstudiante = getActiveStudentEmail();

  if (!emailEstudiante) {
    // fallback: guardar en key "progreso" genérico (no sobreescribe estudiantes)
    console.warn('guardarProgreso: no hay estudiante activo. Guardando en progreso local temporal.');
    let progreso = JSON.parse(localStorage.getItem('progreso') || '{}');
    if (!progreso[seccion]) progreso[seccion] = {};
    progreso[seccion][actividadId] = 'completado';
    localStorage.setItem('progreso', JSON.stringify(progreso));
    console.log(`✅ Progreso guardado (temporal): ${seccion} > ${actividadId}`);
    return;
  }

  // Recargar listado actualizado de estudiantes desde localStorage
  let estudiantes = JSON.parse(localStorage.getItem('estudiantes') || '[]');

  // Buscar estudiante por email
  let estudiante = estudiantes.find(e => e && e.email === emailEstudiante);

  if (!estudiante) {
    // Crear registro si no existe (usando email real del login)
    estudiante = {
      email: emailEstudiante,
      nombre: emailEstudiante.split('@')[0] || 'Estudiante',
      progreso: {}
    };
    estudiantes.push(estudiante);
  }

  // Asegurar estructura de progreso y merge seguro si ya existía
  if (!estudiante.progreso) estudiante.progreso = {};
  if (!estudiante.progreso[seccion]) estudiante.progreso[seccion] = {};

  estudiante.progreso[seccion][actividadId] = 'completado';

  // Guardar de nuevo el array completo en localStorage (persistente)
  localStorage.setItem('estudiantes', JSON.stringify(estudiantes));

  console.log(`✅ Progreso guardado persistentemente: ${seccion} > ${actividadId} para ${emailEstudiante}`);
}

// === SPEAKING - Inicialización simple y guardado de progreso ===
function initSpeaking() {
  document.querySelectorAll('.activity-card[data-dialogos]').forEach(card => {
    const raw = card.getAttribute('data-dialogos') || '[]';
    // Normalizar entidades HTML si vienen escapadas
    const jsonText = raw.replace(/&quot;/g, '"').replace(/&apos;/g, "'");
    let dialogs = [];
    try { dialogs = JSON.parse(jsonText); } catch (e) { console.warn('data-dialogos JSON parse error', e); return; }

    const fraseSpan = card.querySelector('.fraseObjetivo');
    const speakBtn = card.querySelector('.speakBtn');
    const repeatBtn = card.querySelector('.repeatPhraseBtn');
    const resultado = card.querySelector('.resultado');

    // Usar la primera pregunta como frase objetivo (campo 'pregunta' o 'english')
    const first = dialogs[0] || {};
    const frase = first.pregunta || first.english || '';
    if (fraseSpan) fraseSpan.textContent = frase;

    // Repetir frase con SpeechSynthesis
    if (repeatBtn) {
      repeatBtn.addEventListener('click', () => {
        if (!frase) return;
        const u = new SpeechSynthesisUtterance(frase);
        u.lang = 'en-US';
        speechSynthesis.cancel();
        speechSynthesis.speak(u);
      });
    }

    // Intentar reconocimiento de voz, si no pedir input
    if (speakBtn) {
      speakBtn.addEventListener('click', async () => {
        let recognized = '';
        // Web Speech API
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SpeechRecognition) {
          const rec = new SpeechRecognition();
          rec.lang = 'en-US';
          rec.interimResults = false;
          rec.maxAlternatives = 1;
          rec.start();
          rec.onresult = (ev) => {
            recognized = ev.results[0][0].transcript || '';
            processRecognition(recognized, frase, card, resultado);
            rec.stop();
          };
          rec.onerror = (ev) => {
            console.warn('SpeechRecognition error', ev);
            // fallback to prompt
            const ans = prompt('Type what you said (fallback):', '');
            processRecognition(ans || '', frase, card, resultado);
          };
        } else {
          // Fallback prompt
          const ans = prompt('Type what you said (no SpeechRecognition):', '');
          processRecognition(ans || '', frase, card, resultado);
        }
      });
    }
  });
}

function normalizeText(t) {
  return (t || '').toLowerCase().replace(/[^\w\s']/g, '').replace(/\s+/g, ' ').trim();
}

function processRecognition(recognized, expected, card, resultadoEl) {
  const normRec = normalizeText(recognized);
  const normExp = normalizeText(expected);
  if (normRec === normExp && normExp !== '') {
    if (resultadoEl) {
      resultadoEl.textContent = '✅ Correct!';
      resultadoEl.className = 'correct-message';
    }
    // Guardar progreso en Speaking usando data-actividad-id
    let actividadId = card.getAttribute('data-actividad-id') || 'actividad1(Speaking)';
    guardarProgreso('Speaking', actividadId);
    console.log('✅ Progreso guardado Speaking:', actividadId);
  } else {
    if (resultadoEl) {
      resultadoEl.textContent = '❌ Incorrect. Try again.';
      resultadoEl.className = 'error-message';
    }
  }
}

// inicializar speaking al cargar
window.addEventListener('DOMContentLoaded', initSpeaking);

// DESACTIVAR confirm() (temporal - evitar diálogos)
if (typeof window !== 'undefined') {
  window.confirm = () => true;
}

// === LOGOUT ESTUDIANTE (INMEDIATO, SIN confirm) ===
document.addEventListener('DOMContentLoaded', function () {
  // ...existing code...

  // === LOGOUT ESTUDIANTE (INMEDIATO, SIN confirm) ===
  const logoutBtn = document.getElementById('logoutBtnStudent');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', function () {
      localStorage.removeItem('sesionEstudiante');
      localStorage.removeItem('emailEstudianteActivo');
      sessionStorage.removeItem('emailEstudianteActivo');
      console.log('✅ Sesión estudiante cerrada');
      window.location.href = '../../index.html';
    });
  }
});