// ==========================================
// *** ANALYTICS ENGINE (SOC EDITION) ***
// ==========================================

const CH_COLOR_DANGER = '#ef4444'; // Red (Brand)
const CH_COLORS_PALETTE = ['#0056d2', '#fbbf24', '#10b981', '#8b5cf6', '#f43f5e', '#a855f7'];

// Data Fetching
function obtenerDatosAnalytics() {
    return JSON.parse(localStorage.getItem('soc_clicks_v1')) || [];
}

function obtenerRangoTurnoActual() {
    const ahora = new Date();
    const hora = ahora.getHours();
    
    let inicio, fin;
    const diaHoy = ahora.getDate();
    const mesHoy = ahora.getMonth();
    const anioHoy = ahora.getFullYear();

    if (hora >= 7 && hora < 15) {
        inicio = new Date(anioHoy, mesHoy, diaHoy, 7, 0, 0); fin = new Date(anioHoy, mesHoy, diaHoy, 15, 0, 0);
    } else if (hora >= 15 && hora < 23) {
        inicio = new Date(anioHoy, mesHoy, diaHoy, 15, 0, 0); fin = new Date(anioHoy, mesHoy, diaHoy, 23, 0, 0);
    } else {
        if (hora >= 23) {
            inicio = new Date(anioHoy, mesHoy, diaHoy, 23, 0, 0);
            fin = new Date(anioHoy, mesHoy, diaHoy + 1, 7, 0, 0); 
        } else {
            inicio = new Date(anioHoy, mesHoy, diaHoy - 1, 23, 0, 0); 
            fin = new Date(anioHoy, mesHoy, diaHoy, 7, 0, 0); 
        }
    }
    return { inicio, fin };
}

function animarContador(elemento, valorFinal) {
    let valorActual = 0;
    const duracion = 1500; // 1.5 seconds
    const frames = 30;
    const incremento = valorFinal / frames;
    const tiempoIntervalo = duracion / frames;

    if (valorFinal === 0) {
        elemento.textContent = "0";
        return;
    }

    const counter = setInterval(() => {
        valorActual += incremento;
        if (valorActual >= valorFinal) {
            elemento.textContent = valorFinal;
            clearInterval(counter);
        } else {
            elemento.textContent = Math.floor(valorActual);
        }
    }, tiempoIntervalo);
}

function inicializarAnalitica() {
    const clicks = obtenerDatosAnalytics();
    const rangoTurno = obtenerRangoTurnoActual();
    
    const clicksTurno = clicks.filter(c => c.timestamp >= rangoTurno.inicio && c.timestamp < rangoTurno.fin);
    
    // Animate Main KPI
    const kpiTotal = document.querySelector('#kpi-total-turno .kpi-value');
    animarContador(kpiTotal, clicksTurno.length);

    procesarKPIs(clicksTurno);
    procesarGraficaHoras(clicksTurno, rangoTurno);
    procesarGraficaPolar(clicksTurno);
    procesarGraficasTops(clicksTurno);
}

function procesarKPIs(clicksTurno) {
    if (clicksTurno.length === 0) return;

    // MVP Resolution Calculation
    const conteoResoluciones = {};
    clicksTurno.forEach(c => {
        conteoResoluciones[c.titulo] = (conteoResoluciones[c.titulo] || 0) + 1;
    });
    
    const estrella = Object.entries(conteoResoluciones).sort((a, b) => b[1] - a[1])[0];
    if (estrella) {
        document.querySelector('#kpi-estrella .kpi-value').textContent = estrella[0];
    }
}

// 1. GRADIENT LINE CHART (HOURLY RHYTHM)
function procesarGraficaHoras(clicksTurno, rangoTurno) {
    const labels = [];
    const data = [];
    const inicioTurno = rangoTurno.inicio.getHours();
    
    for (let h = inicioTurno; h <= inicioTurno + 8; h++) {
        const horaReal = h % 24;
        labels.push(`${String(horaReal).padStart(2, '0')}:00`);
        
        const inicioHoraMili = new Date(rangoTurno.inicio.getTime()).setHours(h);
        const finHoraMili = new Date(rangoTurno.inicio.getTime()).setHours(h + 1);
        
        const count = clicksTurno.filter(c => c.timestamp >= inicioHoraMili && c.timestamp < finHoraMili).length;
        data.push(count);
    }
    
    const canvas = document.getElementById('chartHours');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    let gradient = ctx.createLinearGradient(0, 0, 0, 400);
    gradient.addColorStop(0, 'rgba(239, 68, 68, 0.4)'); 
    gradient.addColorStop(1, 'rgba(239, 68, 68, 0.0)'); 
    
    new Chart(ctx, {
        type: 'line', 
        data: {
            labels: labels,
            datasets: [{
                label: 'Playbooks Executed',
                data: data,
                backgroundColor: gradient,
                borderColor: CH_COLOR_DANGER,
                borderWidth: 3,
                tension: 0.4, 
                fill: true,   
                pointBackgroundColor: '#ffffff',
                pointBorderColor: CH_COLOR_DANGER,
                pointBorderWidth: 2,
                pointRadius: 4,
                pointHoverRadius: 6
            }]
        },
        options: {
            maintainAspectRatio: false,
            responsive: true,
            animation: {
                y: { duration: 2000, easing: 'easeOutQuart' }
            },
            interaction: { intersect: false, mode: 'index' },
            scales: {
                y: { beginAtZero: true, grid: { color: 'rgba(150,150,150,0.1)' }, ticks: { precision: 0 } },
                x: { grid: { display: false } }
            },
            plugins: { 
                legend: { display: false },
                tooltip: { backgroundColor: 'rgba(17, 24, 39, 0.9)', titleFont: {size: 14}, padding: 12, cornerRadius: 8 }
            }
        }
    });
}

// 2. POLAR AREA CHART (GLOBAL DISTRIBUTION)
function procesarGraficaPolar(clicksTurno) {
    const conteoMeta = {};
    clicksTurno.forEach(c => {
        const meta = c.meta || 'Otros';
        conteoMeta[meta] = (conteoMeta[meta] || 0) + 1;
    });

    const labels = Object.keys(conteoMeta);
    const data = Object.values(conteoMeta);

    const canvas = document.getElementById('chartPolar');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    if (data.length === 0) {
        document.querySelector('.canvas-container-polar').innerHTML = '<p style="color:#718096; font-size:13px; text-align:center; margin-top:50px;">Sin datos para distribuir</p>';
        return;
    }

    new Chart(ctx, {
        type: 'polarArea',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: [
                    'rgba(0, 86, 210, 0.7)',
                    'rgba(251, 191, 36, 0.7)',
                    'rgba(16, 185, 129, 0.7)',
                    'rgba(139, 92, 246, 0.7)',
                    'rgba(239, 68, 68, 0.7)',
                    'rgba(56, 189, 248, 0.7)'
                ],
                borderWidth: 0
            }]
        },
        options: {
            maintainAspectRatio: false,
            responsive: true,
            animation: { animateRotate: true, animateScale: true, duration: 1500 },
            scales: { r: { ticks: { display: false }, grid: { color: 'rgba(150,150,150,0.1)' } } },
            plugins: {
                legend: { position: 'right', labels: { color: '#718096', font: {family: 'Montserrat', size: 11} } }
            }
        }
    });
}

// 3. DYNAMIC PIE CHARTS FOR TOP 2 METAGROUPS
function procesarGraficasTops(clicksTurno) {
    if (clicksTurno.length === 0) return;

    // Step 1: Find out which MetaGroups have the most traffic
    const trafficByMeta = {};
    clicksTurno.forEach(click => {
        const meta = click.meta || 'Otros';
        trafficByMeta[meta] = (trafficByMeta[meta] || 0) + 1;
    });

    const sortedMetas = Object.entries(trafficByMeta).sort((a, b) => b[1] - a[1]);
    
    // Fallbacks if we don't have enough data
    const top1Meta = sortedMetas.length > 0 ? sortedMetas[0][0] : 'N/A';
    const top2Meta = sortedMetas.length > 1 ? sortedMetas[1][0] : (sortedMetas.length > 0 ? sortedMetas[0][0] : 'N/A');

    // Update Titles in HTML to reflect the dynamic groups
    const titleLeft = document.querySelector('#kpi-top-abierto .kpi-title');
    const titleRight = document.querySelector('#kpi-top-cerrado .kpi-title');
    
    if(titleLeft) titleLeft.textContent = `#1 Cat. (${top1Meta})`;
    if(titleRight && sortedMetas.length > 1) titleRight.textContent = `#1 Cat. (${top2Meta})`;

    // Update Chart Card Headers
    const headers = document.querySelectorAll('.charts-row .chart-card h3');
    if (headers.length >= 2) {
        headers[0].textContent = `Top 3 Categorías - ${top1Meta}`;
        headers[1].textContent = `Top 3 Categorías - ${top2Meta}`;
    }

    // Step 2: Tally sub-groups (categories) for the Top 2 MetaGroups
    const countsTop1 = {};
    const countsTop2 = {};
    
    clicksTurno.forEach(click => {
        const meta = click.meta || 'Otros';
        const categoria = click.grupo || 'Desconocido';
        
        if (meta === top1Meta) {
            countsTop1[categoria] = (countsTop1[categoria] || 0) + 1;
        } else if (meta === top2Meta && sortedMetas.length > 1) {
            countsTop2[categoria] = (countsTop2[categoria] || 0) + 1;
        }
    });
    
    const sortedTop1 = Object.entries(countsTop1).sort((a, b) => b[1] - a[1]).slice(0, 3);
    const sortedTop2 = Object.entries(countsTop2).sort((a, b) => b[1] - a[1]).slice(0, 3);
    
    // Update KPI Text below the charts
    if (sortedTop1.length > 0) document.getElementById('kpi-top-abierto').querySelector('.kpi-value').textContent = sortedTop1[0][0];
    if (sortedTop2.length > 0) document.getElementById('kpi-top-cerrado').querySelector('.kpi-value').textContent = sortedTop2[0][0];

    crearPieChart(sortedTop1, 'pieAbierto', 'pieAbiertoLegend');
    crearPieChart(sortedTop2, 'pieCerrado', 'pieCerradoLegend');
}

function crearPieChart(dataArr, canvasId, legendId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    const labels = dataArr.map(d => d[0]);
    const data = dataArr.map(d => d[1]);
    
    const legendContainer = document.getElementById(legendId);
    if (legendContainer) legendContainer.innerHTML = ''; 
    
    if (dataArr.length === 0) {
        const p = document.createElement('p'); p.textContent = 'Sin actividad suficiente en el turno.'; p.style.color = '#718096'; p.style.fontSize='12px'; p.style.textAlign='center';
        if (legendContainer) legendContainer.appendChild(p);
        return; 
    }
    
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: CH_COLORS_PALETTE,
                borderColor: 'transparent',
                borderWidth: 2,
                hoverOffset: 6
            }]
        },
        options: {
            maintainAspectRatio: false,
            responsive: true,
            animation: { animateScale: true, animateRotate: true, duration: 1500 },
            plugins: { 
                legend: { display: false },
                tooltip: { padding: 10, cornerRadius: 8 }
            }, 
            cutout: '75%' 
        }
    });
    
    if (legendContainer) {
        dataArr.forEach((d, index) => {
            const item = document.createElement('div');
            item.className = 'pie-legend-item';
            item.innerHTML = `
                <div style="display:flex; align-items:center; gap:8px; overflow:hidden;">
                    <div class="pie-legend-color" style="background-color: ${CH_COLORS_PALETTE[index]}"></div>
                    <span class="pie-legend-name" title="${d[0]}">${d[0]}</span>
                </div>
                <span class="pie-legend-value">${d[1]}</span>
            `;
            legendContainer.appendChild(item);
        });
    }
}

window.onload = function() {
    inicializarAnalitica();
};