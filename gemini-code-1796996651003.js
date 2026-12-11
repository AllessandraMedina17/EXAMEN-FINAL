// =========================================================
// DATOS INICIALES Y PERSISTENCIA ENTRE PÁGINAS (localStorage)
// =========================================================
const DEFAULT_DATA = {
  records: [
    { name: "Distribuidora El Sol S.A.C.", contact: "ventas@elsol.com", category: "Distribuidora / Mayorista" },
    { name: "Cafetería Aroma Andino", contact: "987 412 300", category: "Comercio minorista" },
    { name: "Estudio Contable Ruiz", contact: "contacto@ruiz.pe", category: "Servicios profesionales" }
  ],
  offers: [
    {
      id: 1,
      pyme: "Distribuidora El Sol S.A.C.",
      title: "Pack Mayorista Abarrotes + Envío Gratis",
      price: "S/ 450 (-18% DCTO)",
      description: "Válido para pedidos mayores a 20 unidades. Stock verificado en almacén central para entrega en 24h.",
      updatedAt: "Actualizado hoy · 08:30 AM"
    },
    {
      id: 2,
      pyme: "Textiles Gamarra Pro",
      title: "Lote Corporativo Polos Algodón Pima",
      price: "S/ 28 c/u (Desde 50 unid.)",
      description: "Ideal para campañas de fidelización y venta cruzada. Incluye bordado de logotipo sin costo adicional.",
      updatedAt: "Actualizado hoy · 09:15 AM"
    },
    {
      id: 3,
      pyme: "Imprenta Rápida Lima",
      title: "Kit Catálogos + Tarjetas QR Dinámicas",
      price: "S/ 190 por millar",
      description: "Conecta tus folletos físicos con tu catálogo digital actualizado para reducir el abandono de clientes.",
      updatedAt: "Actualizado ayer"
    }
  ],
  tasks: [
    {
      id: 101,
      title: "Registrar ficha completa de nuevo cliente mayorista",
      priority: "alta",
      effort: 30,
      mode: "independiente",
      assignee: "Tú (Autónomo)",
      completed: false
    },
    {
      id: 102,
      title: "Verificar línea de crédito y stock antes de cerrar cotización",
      priority: "alta",
      effort: 45,
      mode: "compartida",
      assignee: "Carlos (Almacén y Stock)",
      completed: false
    },
    {
      id: 103,
      title: "Enviar catálogo con precios vigentes por mensajería",
      priority: "media",
      effort: 20,
      mode: "independiente",
      assignee: "Tú (Autónomo)",
      completed: false
    }
  ],
  activeOperation: {
    operation: "Registro",
    client: "Distribuidora El Sol S.A.C."
  }
};

function getStore(key) {
  const saved = localStorage.getItem(`pulso_${key}`);
  return saved ? JSON.parse(saved) : DEFAULT_DATA[key];
}

function setStore(key, value) {
  localStorage.setItem(`pulso_${key}`, JSON.stringify(value));
}

// =========================================================
// MENÚ MÓVIL Y NOTIFICACIONES GLOBALES
// =========================================================
const mobileToggle = document.getElementById("mobile-menu-toggle");
if (mobileToggle) {
  mobileToggle.addEventListener("click", () => {
    document.getElementById("nav-list").classList.toggle("open");
  });
}

function showToast(message, isError = false) {
  const toast = document.getElementById("toast-notification");
  if (!toast) return;
  const icon = document.getElementById("toast-icon");
  const msg = document.getElementById("toast-message");

  toast.classList.remove("hidden", "error");
  if (isError) {
    toast.classList.add("error");
    icon.textContent = "✖";
  } else {
    icon.textContent = "✔";
  }
  msg.textContent = message;

  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => toast.classList.add("hidden"), 3500);
}

// =========================================================
// LÓGICA ESPECÍFICA POR PÁGINA
// =========================================================
document.addEventListener("DOMContentLoaded", () => {
  const page = document.body.dataset.page;
  if (page === "operaciones") initOperacionesPage();
  if (page === "ofertas") initOfertasPage();
  if (page === "tareas") initTareasPage();
  if (page === "soporte") initSoportePage();
});

// ---------------------------------------------------------
// 1. PÁGINA OPERACIONES (operaciones.html)
// ---------------------------------------------------------
function showGuideStep(stepNumber) {
  closeGuide();
  const target = document.getElementById(`guide-step-${stepNumber}`);
  if (target) target.classList.add("visible");
}

function nextGuideStep(nextStep) {
  showGuideStep(nextStep);
}

function closeGuide() {
  document.querySelectorAll(".guide-popover").forEach((pop) => pop.classList.remove("visible"));
}

function initOperacionesPage() {
  let selectedOperation = "Registro";
  const records = getStore("records");

  const renderRecords = () => {
    const list = document.getElementById("records-list");
    list.innerHTML = records
      .map((rec) => `<li><strong>${rec.name}</strong> · ${rec.category}</li>`)
      .join("");
    document.getElementById("saved-count-text").textContent = `${records.length} clientes guardados`;
  };

  renderRecords();
  showGuideStep(1); // Activa guía opcional al entrar

  document.getElementById("btn-toggle-guide").addEventListener("click", () => {
    const anyVisible = document.querySelector(".guide-popover.visible");
    anyVisible ? closeGuide() : showGuideStep(1);
  });

  const opDetails = {
    registro: {
      name: "Registro",
      tag: "Paso 1 · Almacenamiento en la nube",
      title: "Registro de Nuevo Cliente",
      subtitle: "Completa los datos esenciales sin campos innecesarios. Tu información quedará respaldada automáticamente."
    },
    actualizacion: {
      name: "Actualización de datos",
      tag: "Mantenimiento · Datos vigentes",
      title: "Actualización de Datos de Cliente",
      subtitle: "Modifica teléfonos, condiciones de crédito o notas de seguimiento para mantener el historial al día."
    },
    subida: {
      name: "Subida de datos",
      tag: "Importación rápida · Hojas de cálculo",
      title: "Subida de Datos desde Excel / CSV",
      subtitle: "Migra tus contactos dispersos en un solo paso con validación automática de duplicados."
    },
    mas: {
      name: "Más funciones",
      tag: "Herramientas complementarias",
      title: "Exportación y Respaldo de Seguridad",
      subtitle: "Descarga reportes limpios de tus clientes o configura copias automáticas en la nube."
    }
  };

  document.querySelectorAll(".op-item").forEach((item) => {
    item.addEventListener("click", () => {
      document.querySelectorAll(".op-item").forEach((el) => el.classList.remove("active"));
      item.classList.add("active");
      const info = opDetails[item.dataset.op];
      selectedOperation = info.name;
      document.getElementById("op-step-tag").textContent = info.tag;
      document.getElementById("op-title").textContent = info.title;
      document.getElementById("op-subtitle").textContent = info.subtitle;
    });
  });

  // Botón Continuar -> Guarda en localStorage y redirige a tareas.html
  document.getElementById("btn-continuar").addEventListener("click", () => {
    const nameInput = document.getElementById("client-name").value.trim();
    const contactInput = document.getElementById("client-contact").value.trim();
    const categoryInput = document.getElementById("client-category").value;
    const termsAccepted = document.getElementById("accept-terms").checked;

    if (!termsAccepted) {
      showToast("Operación sin éxito: Debes confirmar la revisión de condiciones.", true);
      return;
    }

    const clientName = nameInput || "Distribuidora El Sol S.A.C.";
    if (nameInput) {
      records.unshift({
        name: nameInput,
        contact: contactInput || "Sin contacto",
        category: categoryInput
      });
      setStore("records", records);

      // Crear tarea vinculada para tareas.html
      const tasks = getStore("tasks");
      tasks.unshift({
        id: Date.now(),
        title: `Completar seguimiento de ${selectedOperation.toLowerCase()} para ${nameInput}`,
        priority: "alta",
        effort: 25,
        mode: "independiente",
        assignee: "Tú (Autónomo)",
        completed: false
      });
      setStore("tasks", tasks);
    }

    setStore("activeOperation", { operation: selectedOperation, client: clientName });
    showToast(`Operación "${selectedOperation}" guardada con éxito. Redirigiendo...`);

    setTimeout(() => {
      window.location.href = "tareas.html";
    }, 650);
  });
}

// ---------------------------------------------------------
// 2. PÁGINA OFERTAS (ofertas.html)
// ---------------------------------------------------------
function initOfertasPage() {
  const offers = getStore("offers");

  const renderOffers = () => {
    const grid = document.getElementById("offers-grid");
    grid.innerHTML = offers
      .map(
        (offer) => `
        <article class="offer-card">
          <div>
            <span class="offer-pyme-tag">${offer.pyme}</span>
            <div class="offer-price">${offer.price}</div>
            <h3>${offer.title}</h3>
            <p style="margin-top:0.4rem; font-size:0.9rem; color: var(--text-muted);">${offer.description}</p>
          </div>
          <div class="offer-footer">
            <span>${offer.updatedAt}</span>
            <button type="button" class="btn-outline" style="padding:0.3rem 0.75rem; font-size:0.8rem;" onclick="showToast('Catálogo verificado listo para compartir.')">
              Compartir
            </button>
          </div>
        </article>
      `
      )
      .join("");
  };

  renderOffers();

  document.getElementById("btn-new-offer").addEventListener("click", () => {
    document.getElementById("new-offer-panel").classList.toggle("hidden");
  });

  document.getElementById("offer-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const title = document.getElementById("offer-title").value.trim();
    const pyme = document.getElementById("offer-pyme").value.trim();
    const price = document.getElementById("offer-price").value.trim();
    const description = document.getElementById("offer-desc").value.trim();

    offers.unshift({
      id: Date.now(),
      pyme,
      title,
      price,
      description,
      updatedAt: "Actualizado ahora mismo"
    });
    setStore("offers", offers);
    renderOffers();
    e.target.reset();
    document.getElementById("new-offer-panel").classList.add("hidden");
    showToast("Oferta publicada con éxito.");
  });
}

// ---------------------------------------------------------
// 3. PÁGINA TAREAS + ASISTENTE IA (tareas.html)
// ---------------------------------------------------------
function initTareasPage() {
  let workMode = "independiente";
  const tasks = getStore("tasks");
  const activeOp = getStore("activeOperation");

  document.getElementById("task-workspace-heading").textContent = `Continuar Operación: ${activeOp.operation}`;
  document.getElementById("selected-op-badge").textContent = `Operación en curso: ${activeOp.operation}`;
  document.getElementById("active-client-context").textContent = `Cliente activo: ${activeOp.client}`;

  const btnIndep = document.getElementById("btn-mode-indep");
  const btnShared = document.getElementById("btn-mode-shared");
  const sharedBox = document.getElementById("shared-assignee-box");
  const modeDesc = document.getElementById("mode-description-text");

  btnIndep.addEventListener("click", () => {
    workMode = "independiente";
    btnIndep.classList.add("active");
    btnShared.classList.remove("active");
    sharedBox.classList.add("hidden");
    modeDesc.innerHTML =
      "<strong>Modo Independiente activado:</strong> Puedes completar todo el flujo de registro, actualización o subida de datos sin depender de otras personas.";
  });

  btnShared.addEventListener("click", () => {
    workMode = "compartida";
    btnShared.classList.add("active");
    btnIndep.classList.remove("active");
    sharedBox.classList.remove("hidden");
    modeDesc.innerHTML =
      "<strong>Modo Tarea Compartida activado:</strong> Coordina pasos específicos con otro rol de tu Pyme manteniendo visibilidad del avance.";
  });

  const updateIA = () => {
    const pending = tasks.filter((t) => !t.completed);
    const totalMinutes = pending.reduce((sum, t) => sum + t.effort, 0);
    const loadPercent = Math.min(100, Math.round((totalMinutes / 180) * 100));

    const bar = document.getElementById("workload-bar");
    const pctLabel = document.getElementById("workload-percentage");
    bar.style.width = `${loadPercent}%`;

    if (loadPercent > 80) {
      bar.style.backgroundColor = "#dc2626";
      pctLabel.textContent = `${loadPercent}% (Sobrecarga)`;
    } else if (loadPercent >= 45) {
      bar.style.backgroundColor = "#1d4ed8";
      pctLabel.textContent = `${loadPercent}% (Óptima)`;
    } else {
      bar.style.backgroundColor = "#0f766e";
      pctLabel.textContent = `${loadPercent}% (Ligera)`;
    }

    document.getElementById("workload-summary").textContent =
      `${pending.length} tareas pendientes · ${totalMinutes} min totales`;

    const recs = [];
    const highCount = pending.filter((t) => t.priority === "alta").length;
    const sharedCount = pending.filter((t) => t.mode === "compartida").length;

    if (highCount > 0) {
      recs.push(`Tienes <strong>${highCount} tarea(s) de margen alto</strong>. Priorízalas primero para asegurar cierres comerciales hoy.`);
    }
    if (loadPercent > 80) {
      recs.push(`Carga superior al 80%: delega una tarea secundaria en modo <strong>Compartida</strong> o muévela a mañana.`);
    } else {
      recs.push(`Tu carga diaria está equilibrada (${totalMinutes} min). Aprovecha el margen libre para seguimiento postventa.`);
    }
    if (sharedCount > 0) {
      recs.push(`Tienes <strong>${sharedCount} tarea(s) compartida(s)</strong> notificadas a tu equipo sin bloquear tu flujo autónomo.`);
    }

    document.getElementById("ia-recs-list").innerHTML = recs
      .map((r) => `<div class="ia-rec-box">${r}</div>`)
      .join("");
  };

  const renderTasks = () => {
    const container = document.getElementById("task-list");
    container.innerHTML = tasks
      .map(
        (t) => `
        <div class="task-item ${t.completed ? "completed" : ""}">
          <div class="task-left">
            <input type="checkbox" ${t.completed ? "checked" : ""} data-id="${t.id}" class="task-check" />
            <div>
              <div class="task-title-text"><strong>${t.title}</strong></div>
              <div class="task-meta">
                <span class="pill-priority pill-${t.priority}">Prioridad ${t.priority.toUpperCase()}</span>
                <span>⏱ ${t.effort} min</span>
                <span>• ${t.mode === "independiente" ? "👤 Independiente" : "👥 Compartida"} (${t.assignee})</span>
              </div>
            </div>
          </div>
        </div>
      `
      )
      .join("");

    container.querySelectorAll(".task-check").forEach((chk) => {
      chk.addEventListener("change", () => {
        const task = tasks.find((item) => item.id === Number(chk.dataset.id));
        if (task) {
          task.completed = chk.checked;
          setStore("tasks", tasks);
          renderTasks();
        }
      });
    });

    updateIA();
  };

  renderTasks();

  document.getElementById("add-task-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const title = document.getElementById("new-task-title").value.trim();
    const priority = document.getElementById("new-task-priority").value;
    const effort = parseInt(document.getElementById("new-task-effort").value, 10);
    const assignee =
      workMode === "independiente"
        ? "Tú (Autónomo)"
        : document.getElementById("assignee-select").value;

    tasks.unshift({
      id: Date.now(),
      title,
      priority,
      effort,
      mode: workMode,
      assignee,
      completed: false
    });
    setStore("tasks", tasks);
    e.target.reset();
    renderTasks();
    showToast("Tarea agregada con éxito.");
  });

  document.getElementById("btn-ia-auto-sort").addEventListener("click", () => {
    const weights = { alta: 1, media: 2, baja: 3 };
    tasks.sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      return weights[a.priority] - weights[b.priority];
    });
    setStore("tasks", tasks);
    renderTasks();
    showToast("IA: Tareas reorganizadas por prioridad comercial y margen.");
  });
}

// ---------------------------------------------------------
// 4. PÁGINA SOPORTE (soporte.html) - Resaltado de término desde URL
// ---------------------------------------------------------
function initSoportePage() {
  if (window.location.hash) {
    const target = document.querySelector(window.location.hash);
    if (target && target.classList.contains("glossary-item")) {
      target.classList.add("highlighted");
    }
  }
}