// admin-analytics.js - Módulo de analytics y métricas avanzadas
const API_ANALYTICS = window.API_BASE_URL || "http://localhost:4000/api";

let ingresosMensualesChart = null;
let tipoEventoChart = null;

// FALLBACK LOCAL
// Si la API no responde (modo demo, backend en hibernación o token demo),
// calculamos las métricas con las reservas ya cargadas en el panel.
function obtenerReservasLocales() {
  return typeof reservas !== "undefined" && Array.isArray(reservas) ? reservas : [];
}

function parseFechaLocal(fecha) {
  if (!fecha) return null;
  const [year, month, day] = String(fecha).split("-").map(Number);
  if (!year || !month || !day) return null;
  return new Date(year, month - 1, day);
}

function calcularStatsLocales() {
  const lista = obtenerReservasLocales();
  const aprobadas = lista.filter(r => r.estadoReserva === "aprobado");
  const ingresoTotal = aprobadas.reduce((acc, r) => acc + (Number(r.montoTotal) || 0), 0);

  const porTipoEvento = {};
  lista.forEach(r => {
    const tipo = (r.tipoEvento || "").trim() || "Otros";
    porTipoEvento[tipo] = (porTipoEvento[tipo] || 0) + 1;
  });

  const porParque = {};
  lista.forEach(r => {
    const parque = r.parque || "Sin sede";
    porParque[parque] = (porParque[parque] || 0) + 1;
  });

  const dias = {};
  lista.forEach(r => {
    const fecha = parseFechaLocal(r.fechaServicio);
    if (!fecha) return;
    const dia = fecha.toLocaleDateString("es", { weekday: "long" });
    dias[dia] = (dias[dia] || 0) + 1;
  });
  const diaMasPopular = Object.keys(dias).length
    ? Object.entries(dias).sort((a, b) => b[1] - a[1])[0][0]
    : "Sin datos";

  const paquetes = {};
  lista.forEach(r => {
    const paquete = (r.paquete || "").trim() || "Otros";
    paquetes[paquete] = (paquetes[paquete] || 0) + 1;
  });
  const paqueteMasVendido = Object.keys(paquetes).length
    ? Object.entries(paquetes).sort((a, b) => b[1] - a[1])[0][0]
    : "Sin datos";

  return {
    totalReservas: lista.length,
    reservasAprobadas: aprobadas.length,
    ingresoTotal,
    ingresoPromedio: aprobadas.length ? ingresoTotal / aprobadas.length : 0,
    tasaConversion: lista.length ? Number(((aprobadas.length / lista.length) * 100).toFixed(2)) : 0,
    moneda: "USD",
    porTipoEvento,
    porParque,
    diaMasPopular: diaMasPopular.charAt(0).toUpperCase() + diaMasPopular.slice(1),
    paqueteMasVendido,
  };
}

function calcularMensualLocal() {
  const lista = obtenerReservasLocales();
  const ahora = new Date();
  const meses = [];

  for (let i = 5; i >= 0; i--) {
    const fecha = new Date(ahora.getFullYear(), ahora.getMonth() - i, 1);
    meses.push({
      key: `${fecha.getFullYear()}-${fecha.getMonth()}`,
      mes: `${fecha.toLocaleString("es", { month: "short" })} ${fecha.getFullYear()}`,
      reservas: 0,
      ingresos: 0,
    });
  }

  lista.forEach(r => {
    const fecha = parseFechaLocal(r.fechaServicio) || new Date(r.createdAt || Date.now());
    if (isNaN(fecha.getTime())) return;
    const index = meses.findIndex(m => m.key === `${fecha.getFullYear()}-${fecha.getMonth()}`);
    if (index === -1) return;
    meses[index].reservas++;
    if (r.estadoReserva === "aprobado") {
      meses[index].ingresos += Number(r.montoTotal) || 0;
    }
  });

  return {
    meses: meses.map(m => m.mes),
    reservas: meses.map(m => m.reservas),
    ingresos: meses.map(m => Number(m.ingresos.toFixed(2))),
    moneda: "USD",
  };
}

async function obtenerStats() {
  try {
    const token = sessionStorage.getItem("adminToken");
    const res = await fetch(`${API_ANALYTICS}/analytics/stats`, {
      headers: { "Authorization": `Bearer ${token}` }
    });
    if (res.ok) return await res.json();
  } catch (error) {
    console.warn("Analytics no disponible, usando datos locales:", error);
  }
  return calcularStatsLocales();
}

async function obtenerMensual() {
  try {
    const token = sessionStorage.getItem("adminToken");
    const res = await fetch(`${API_ANALYTICS}/analytics/monthly`, {
      headers: { "Authorization": `Bearer ${token}` }
    });
    if (res.ok) return await res.json();
  } catch (error) {
    console.warn("Datos mensuales no disponibles, usando datos locales:", error);
  }
  return calcularMensualLocal();
}

// MÉTRICAS ADICIONALES PARA DASHBOARD


async function renderizarMetricasAdicionales() {
  try {
    const stats = await obtenerStats();

    let container = document.getElementById("metricas-adicionales");
    if (!container) {
      const statsGrid = document.querySelector(".stats-grid");
      if (statsGrid) {
        container = document.createElement("div");
        container.id = "metricas-adicionales";
        container.className = "stats-grid stats-grid-secondary";
        statsGrid.parentNode.insertBefore(container, statsGrid.nextSibling);
      }
    }

    if (!container) return;

    const conversion = Number(stats.tasaConversion) || 0;
    const promedio = Number(stats.ingresoPromedio) || 0;
    const diaPopular = !stats.diaMasPopular || /^n\/a$/i.test(stats.diaMasPopular) ? "Sin datos" : stats.diaMasPopular;
    const paqueteTop = !stats.paqueteMasVendido || /^n\/a$/i.test(stats.paqueteMasVendido) ? "Sin datos" : etiquetaPaquete(stats.paqueteMasVendido);

    container.innerHTML = `
      <div class="stat-card stat-conversion">
        <div class="stat-icon"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg></div>
        <div class="stat-content"><p class="stat-label">Tasa de Conversión</p><h3 class="stat-value">${conversion.toFixed(1)}%</h3><p class="stat-sublabel">Pendientes → Aprobados</p></div>
      </div>
      <div class="stat-card stat-average">
        <div class="stat-icon"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg></div>
        <div class="stat-content"><p class="stat-label">Ingreso Promedio</p><h3 class="stat-value">${formatearMoneda(promedio, stats.moneda)}</h3><p class="stat-sublabel">Por reserva aprobada</p></div>
      </div>
      <div class="stat-card stat-day">
        <div class="stat-icon"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg></div>
        <div class="stat-content"><p class="stat-label">Día Más Popular</p><h3 class="stat-value">${diaPopular}</h3><p class="stat-sublabel">Mayor demanda</p></div>
      </div>
      <div class="stat-card stat-package">
        <div class="stat-icon"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg></div>
        <div class="stat-content"><p class="stat-label">Paquete Más Vendido</p><h3 class="stat-value">${paqueteTop}</h3><p class="stat-sublabel">Mayor preferencia</p></div>
      </div>
    `;
  } catch (error) {
    console.error("Error renderizando métricas adicionales:", error);
  }
}

// GRÁFICAS
async function renderizarGraficaIngresosMensuales() {
  try {
    const data = await obtenerMensual();

    const canvas = document.getElementById("ingresos-mensuales-chart");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (ingresosMensualesChart) ingresosMensualesChart.destroy();

    ingresosMensualesChart = new Chart(ctx, {
      type: "line",
      data: {
        labels: data.meses,
        datasets: [{
          label: `Ingresos (${data.moneda || 'USD'})`,
          data: data.ingresos,
          borderColor: "rgb(75, 192, 192)",
          backgroundColor: "rgba(75, 192, 192, 0.2)",
          tension: 0.4,
          fill: true,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: true, position: "top" },
          title: { display: true, text: "Ingresos por Mes (Últimos 6 Meses)" },
          tooltip: {
            callbacks: {
              label: function (context) { return `${context.dataset.label}: ${formatearMoneda(context.parsed.y, data.moneda)}`; },
            },
          },
        },
        scales: { y: { beginAtZero: true, ticks: { callback: function (value) { return formatearMoneda(value, data.moneda); } } } },
      },
    });
  } catch (error) { console.error(error); }
}

async function renderizarGraficaTipoEvento() {
  try {
    const stats = await obtenerStats();
    const canvas = document.getElementById("tipo-evento-chart");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (tipoEventoChart) tipoEventoChart.destroy();

    const porTipoEvento = stats.porTipoEvento || {};
    const labels = Object.keys(porTipoEvento);
    const valores = Object.values(porTipoEvento);

    if (labels.length === 0) {
      labels.push("Sin datos");
      valores.push(1);
    }

    tipoEventoChart = new Chart(ctx, {
      type: "doughnut", // Cambiado a doughnut para mejor visualización tipo "torta"
      data: {
        labels: labels.map(capitalizar),
        datasets: [{
          data: valores,
          backgroundColor: ["rgba(255, 99, 132, 0.7)", "rgba(54, 162, 235, 0.7)", "rgba(255, 206, 86, 0.7)", "rgba(75, 192, 192, 0.7)", "rgba(153, 102, 255, 0.7)", "rgba(255, 159, 64, 0.7)", "rgba(16, 185, 129, 0.7)", "rgba(100, 116, 139, 0.7)"],
        }],
      },
      options: { responsive: true, maintainAspectRatio: false }
    });
  } catch (error) { console.error(error); }
}

// REPORTES AVANZADOS
async function renderizarTopClientes() {
  try {
    const token = sessionStorage.getItem("adminToken");
    const res = await fetch(`${API_ANALYTICS}/analytics/top-clients`, {
      headers: { "Authorization": `Bearer ${token}` }
    });
    if (!res.ok) return;
    const clientes = await res.json();

    const container = document.getElementById("top-clientes-container");
    if (!container) return;

    if (clientes.length === 0) { container.innerHTML = "<p>No hay datos de clientes disponibles.</p>"; return; }

    let html = `<div class="top-clientes-list"><table class="top-clientes-table"><thead><tr><th>#</th><th>Cliente</th><th>Email</th><th>Total Reservas</th><th>Aprobadas</th><th>Canceladas</th></tr></thead><tbody>`;
    clientes.forEach((cliente, index) => {
      html += `<tr><td>${index + 1}</td><td>${cliente.nombre}</td><td>${cliente.correo}</td><td><strong>${cliente.totalReservas}</strong></td><td class="text-success">${cliente.aprobadas || 0}</td><td class="text-danger">${cliente.canceladas || 0}</td></tr>`;
    });
    html += `</tbody></table></div>`;
    container.innerHTML = html;
  } catch (error) { console.error(error); }
}

async function renderizarAnalisisCancelaciones() {
  try {
    const token = sessionStorage.getItem("adminToken");
    const res = await fetch(`${API_ANALYTICS}/analytics/cancellations`, {
      headers: { "Authorization": `Bearer ${token}` }
    });
    if (!res.ok) return;
    const analisis = await res.json();

    const container = document.getElementById("analisis-cancelaciones-container");
    if (!container) return;

    if (analisis.total === 0) { container.innerHTML = "<p>No hay cancelaciones para analizar.</p>"; return; }

    let html = `
      <div class="cancelaciones-summary"><h4>Total de Cancelaciones: ${analisis.total}</h4></div>
      <div class="cancelaciones-grid">
        <div class="cancelaciones-card"><h5>Por Parque</h5><ul>${Object.entries(analisis.porParque).map(([parque, count]) => `<li>${parque}: <strong>${count}</strong></li>`).join("")}</ul></div>
        <div class="cancelaciones-card"><h5>Por Paquete</h5><ul>${Object.entries(analisis.porPaquete).map(([paquete, count]) => `<li>${capitalizar(paquete)}: <strong>${count}</strong></li>`).join("")}</ul></div>
      </div>
    `;
    container.innerHTML = html;
  } catch (error) { console.error(error); }
}

// UTILIDADES
function capitalizar(str) {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

function etiquetaPaquete(nombre) {
  const paquete = String(nombre || "").toLowerCase();
  if (paquete.includes("mini")) return "Mini";
  if (paquete.includes("mediano")) return "Mediano";
  if (paquete.includes("combo")) return "Combo";
  if (paquete.includes("fullday") || paquete.includes("full day")) return "Full Day";
  if (paquete.includes("full")) return "Full";
  if (paquete.includes("60")) return "Ticket 60 min";
  if (paquete.includes("30")) return "Ticket 30 min";
  if (paquete.includes("15")) return "Ticket 15 min";
  return capitalizar(nombre);
}

function formatearMoneda(valor, moneda) {
  const numero = Number(valor) || 0;
  const valorFormateado = numero.toFixed(2);
  return moneda === "USD" || !moneda ? `$${valorFormateado}` : `Bs ${valorFormateado}`;
}

// Gráficas de reportes

// Variables globales para las gráficas de reportes
let monthlyReservationsChart = null;
let parksComparisonChartInstance = null;

// Gráfica de Reservas por Mes (para sección Reportes)
async function renderizarGraficaMensual() {
  try {
    const token = sessionStorage.getItem("adminToken");
    const res = await fetch(`${API_ANALYTICS}/analytics/monthly`, {
      headers: { "Authorization": `Bearer ${token}` }
    });
    if (!res.ok) return;
    const data = await res.json();

    const canvas = document.getElementById("monthlyChart");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (monthlyReservationsChart) monthlyReservationsChart.destroy();

    monthlyReservationsChart = new Chart(ctx, {
      type: "bar",
      data: {
        labels: data.meses,
        datasets: [{
          label: "Reservas",
          data: data.reservas,
          backgroundColor: "rgba(124, 58, 237, 0.7)",
          borderColor: "rgba(124, 58, 237, 1)",
          borderWidth: 1,
          borderRadius: 6,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: true, position: "top" },
          title: { display: false },
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: { stepSize: 1 }
          }
        },
      },
    });
  } catch (error) {
    console.error("Error renderizando gráfica mensual:", error);
  }
}

// Gráfica Comparativa de Parques (para sección Reportes)
async function renderizarComparativaParques() {
  try {
    const stats = await obtenerStats();

    const canvas = document.getElementById("parksComparisonChart");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (parksComparisonChartInstance) parksComparisonChartInstance.destroy();

    const parques = Object.keys(stats.porParque || {});
    const valores = Object.values(stats.porParque || {});

    parksComparisonChartInstance = new Chart(ctx, {
      type: "bar",
      data: {
        labels: parques,
        datasets: [{
          label: "Reservas por Parque",
          data: valores,
          backgroundColor: [
            "rgba(124, 58, 237, 0.7)",  // Morado
            "rgba(16, 185, 129, 0.7)",  // Verde
            "rgba(245, 158, 11, 0.7)"   // Naranja
          ],
          borderColor: [
            "rgba(124, 58, 237, 1)",
            "rgba(16, 185, 129, 1)",
            "rgba(245, 158, 11, 1)"
          ],
          borderWidth: 1,
          borderRadius: 6,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: { stepSize: 1 }
          }
        },
      },
    });
  } catch (error) {
    console.error("Error renderizando comparativa de parques:", error);
  }
}

window.renderizarMetricasAdicionales = renderizarMetricasAdicionales;
window.renderizarGraficaIngresosMensuales = renderizarGraficaIngresosMensuales;
window.renderizarGraficaTipoEvento = renderizarGraficaTipoEvento;
window.renderizarTopClientes = renderizarTopClientes;
window.renderizarAnalisisCancelaciones = renderizarAnalisisCancelaciones;
window.renderizarGraficaMensual = renderizarGraficaMensual;
window.renderizarComparativaParques = renderizarComparativaParques;
window.renderAdvancedMetrics = renderizarMetricasAdicionales;