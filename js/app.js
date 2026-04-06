// ==========================================
// *** THEME MANAGEMENT (LIGHT/DARK) ***
// ==========================================
const themeToggle = document.getElementById('theme-toggle');
const mainLogo = document.querySelector('.logo-img'); 

if (localStorage.getItem('theme') === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
    if (themeToggle) themeToggle.textContent = '☀️';
    if (mainLogo) mainLogo.src = 'img/logo_dark.png'; 
}

function toggleTheme() {
    if (document.documentElement.getAttribute('data-theme') === 'dark') {
        document.documentElement.removeAttribute('data-theme');
        localStorage.setItem('theme', 'light');
        if (themeToggle) themeToggle.textContent = '🌙';
        if (mainLogo) mainLogo.src = 'img/logo.png'; 
    } else {
        document.documentElement.setAttribute('data-theme', 'dark');
        localStorage.setItem('theme', 'dark');
        if (themeToggle) themeToggle.textContent = '☀️';
        if (mainLogo) mainLogo.src = 'img/logo_dark.png'; 
    }
}

// ==========================================
// *** PARSING HELPERS (STRICT FORMATTING) ***
// ==========================================
function formatTitleCase(str) {
    if (!str) return "";
    let result = str.toLowerCase().replace(/(?:^|[^a-záéíóúñü])([a-záéíóúñü])/g, function(match) {
        return match.toUpperCase();
    });
    
    const vipWords = [
        "EDR", "SIEM", "IOC", "MFA", "VPN", "FW", "CISO", "SOC", 
        "IAM", "DLP", "WAF", "IPS", "IDS", "CVE", "NAC", "MFT", 
        "C2", "URL", "IP", "S3", "AWS", "MAC", "PCAP", "MISP", 
        "P1", "P2", "P3", "P4", "IT", "DPO", "NOC", "OK", "KO"
    ];
    
    vipWords.forEach(vip => {
        const escapedVip = vip.replace(/\./g, '\\.');
        const regex = new RegExp(`(^|[\\s.,;:()!?¿¡\\-/])(${escapedVip})([\\s.,;:()!?¿¡\\-/]|$)`, 'gi');
        result = result.replace(regex, (match, p1, p2, p3) => p1 + vip + p3);
        result = result.replace(regex, (match, p1, p2, p3) => p1 + vip + p3); 
    });
    return result;
}

function formatClipboardText(str) {
    if (!str) return "";
    
    // CORRECCIÓN CRÍTICA: Protegemos las variables inteligentes para que NO se pasen a mayúsculas
    const regexVariables = /(\{\{[^}]+\}\}|\bhh:mm\b|\bDD\b|\bMM\b|\bYYYY\b|\bhh\b|\bmm\b|\bss\b)/g;
    
    return str.split(regexVariables).map(part => {
        // Si el fragmento es una variable exacta, lo devolvemos tal cual (protegido)
        if (/^(\{\{[^}]+\}\}|\bhh:mm\b|\bDD\b|\bMM\b|\bYYYY\b|\bhh\b|\bmm\b|\bss\b)$/.test(part)) {
            return part;
        }
        // Si es texto normal, aplicamos la apisonadora de mayúsculas
        return part.toUpperCase();
    }).join('');
}

function enforceStrictFormatting() {
    const normalizedData = {};
    for (const [metaName, metaData] of Object.entries(datosCompletos)) {
        const parsedMeta = metaName === '⭐ Favoritos' ? metaName : formatTitleCase(metaName);
        if (!normalizedData[parsedMeta]) normalizedData[parsedMeta] = {};
        
        for (const [grupoName, subgruposObj] of Object.entries(metaData)) {
            const parsedGrupo = formatTitleCase(grupoName);
            if (!normalizedData[parsedMeta][parsedGrupo]) normalizedData[parsedMeta][parsedGrupo] = {};
            
            const isCorreo = parsedGrupo.toLowerCase().includes("correo");
            
            for (const [subName, resArray] of Object.entries(subgruposObj)) {
                const parsedSub = formatTitleCase(subName);
                if (!normalizedData[parsedMeta][parsedGrupo][parsedSub]) {
                    normalizedData[parsedMeta][parsedGrupo][parsedSub] = [];
                }
                
                const parsedArray = resArray.map(res => ({
                    titulo: formatTitleCase(res.titulo),
                    texto: (res.esInfo || isCorreo) ? res.texto : formatClipboardText(res.texto), 
                    esInfo: res.esInfo || false
                }));
                
                normalizedData[parsedMeta][parsedGrupo][parsedSub].push(...parsedArray);
            }
        }
    }
    datosCompletos = normalizedData;
}

// ==========================================
// *** CENTRALIZED DATA MANAGEMENT ***
// ==========================================
let datosCompletos = {};
let modoEdicion = false;

function inicializarDatos() {
    const datosV4 = localStorage.getItem('soc_data_v4');
    
    if (datosV4) {
        datosCompletos = JSON.parse(datosV4);
    } else {
        const datosV3 = localStorage.getItem('soc_data_v3');
        if (datosV3) {
            const oldData = JSON.parse(datosV3);
            const newData = {};
            for (const meta in oldData) {
                newData[meta] = {};
                if (oldData[meta].items) {
                    for (const grupo in oldData[meta].items) {
                        newData[meta][grupo] = {
                            "General": oldData[meta].items[grupo]
                        };
                    }
                }
            }
            datosCompletos = newData;
            localStorage.removeItem('soc_data_v3');
        } else {
            datosCompletos = typeof baseDeDatosResoluciones !== 'undefined' ? JSON.parse(JSON.stringify(baseDeDatosResoluciones)) : {};
        }
    }

    enforceStrictFormatting();
    guardarEnNavegador();
}

function guardarEnNavegador() {
    localStorage.setItem('soc_data_v4', JSON.stringify(datosCompletos));
}

function restaurarDeFabrica() {
    if(confirm("⚠️ PELIGRO: Esto borrará todas tus configuraciones, resoluciones nuevas Y LAS GRÁFICAS DE ACTIVIDAD. ¿Estás seguro?")) {
        localStorage.removeItem('soc_data_v4');
        localStorage.removeItem('soc_data_v3');
        localStorage.removeItem('soc_clicks_v1'); 
        
        inicializarDatos();
        renderizarInterfaz();
        mostrarToast("🛟 Sistema y gráficas restaurados");
    }
}

// ==========================================
// *** ICONS HELPERS (SVG) ***
// ==========================================
function getChevronIconHtml(extraClass = '') {
    return `
        <div class="acordeon-icon-wrapper ${extraClass}">
            <svg class="acordeon-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M6 9L12 15L18 9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
        </div>
    `;
}

// ==========================================
// *** DYNAMIC UI RENDERING (NESTED ACCORDIONS) ***
// ==========================================
const contenedorPrincipal = document.getElementById('contenedor-grupos');

function renderizarInterfaz() {
    if (!contenedorPrincipal) return; 
    
    contenedorPrincipal.innerHTML = ''; 
    if (modoEdicion) contenedorPrincipal.classList.add('modo-edicion-activo');
    else contenedorPrincipal.classList.remove('modo-edicion-activo');
    
    let metaGruposOrdenados = Object.keys(datosCompletos);
    metaGruposOrdenados.sort((a, b) => {
        if (a === '⭐ Favoritos') return -1;
        if (b === '⭐ Favoritos') return 1;
        return a.localeCompare(b);
    });

    metaGruposOrdenados.forEach((metaName, indiceMeta) => {
        const metaData = datosCompletos[metaName];
        const metaElement = document.createElement('div');
        metaElement.className = 'grupo-acordeon activo'; 
        metaElement.id = `meta-${indiceMeta}`;

        const headerElement = document.createElement('button');
        headerElement.className = 'acordeon-header';
        headerElement.onclick = () => toggleAcordeonMain(`meta-${indiceMeta}`);
        
        headerElement.innerHTML = `
            <div class="acordeon-header-left">
                <span class="acordeon-titulo">${metaName}</span>
                ${metaName !== '⭐ Favoritos' ? `<button class="btn-editar-grupo" onclick="prepararEdicionGrupo('${metaName}', event)" title="Renombrar Grupo Principal">✏️</button>` : ''}
            </div>
            ${getChevronIconHtml('meta-icon')}
        `;

        const contentWrapper = document.createElement('div');
        contentWrapper.className = 'acordeon-content-wrapper';
        
        const contentInner = document.createElement('div');
        contentInner.className = 'acordeon-content-inner';

        const contentPadding = document.createElement('div');
        contentPadding.className = 'acordeon-content-padding';

        Object.entries(metaData).forEach(([grupoName, subgruposObj], indiceGrupo) => {
            const subAcordeonWrapper = document.createElement('div');
            subAcordeonWrapper.className = 'sub-acordeon-wrapper'; 
            subAcordeonWrapper.id = `meta-${indiceMeta}-grupo-${indiceGrupo}`;

            const subHeaderElement = document.createElement('button');
            subHeaderElement.className = 'categoria-titulo-btn';
            subHeaderElement.onclick = () => toggleAcordeonSub(`meta-${indiceMeta}-grupo-${indiceGrupo}`);
            subHeaderElement.innerHTML = `
                <h4 class="categoria-titulo">${grupoName}</h4>
                ${getChevronIconHtml('sub-icon')}
            `;

            const gridWrapper = document.createElement('div');
            gridWrapper.className = 'botones-grid-wrapper';

            const gridInner = document.createElement('div');
            gridInner.className = 'botones-grid-inner';

            const gridPadding = document.createElement('div');
            gridPadding.className = 'botones-grid-padding';

            Object.entries(subgruposObj).forEach(([subName, resolucionesArray], indiceSub) => {
                if (resolucionesArray.length === 0 && !modoEdicion) return;

                const subSection = document.createElement('div');
                subSection.className = 'subgrupo-section';

                if (subName !== "General") {
                    subSection.innerHTML = `<h5 class="subgrupo-titulo">${subName}</h5>`;
                }

                const botonesGrid = document.createElement('div');
                botonesGrid.className = 'botones-grid';

                resolucionesArray.forEach((res, resIndex) => {
                    const btnWrapper = document.createElement('div');
                    btnWrapper.className = 'btn-wrapper';

                    const btn = document.createElement('button');
                    btn.className = 'accion-btn';
                    
                    const textToShow = res.texto; 
                    btn.title = textToShow; 

                    btn.onmouseenter = (e) => showTooltip(e, textToShow);
                    btn.onmouseleave = () => hideTooltip();
                    btn.onmousemove = (e) => moveTooltip(e);

                    if (res.esInfo) {
                        btn.innerHTML = `
                            <span class="btn-texto-titulo">ℹ️ ${res.titulo}</span>
                        `;
                        btn.onclick = (e) => mostrarInfoModal(res.titulo, res.texto);
                    } else {
                        btn.innerHTML = `
                            <span class="btn-texto-titulo"><span style="opacity: 0.5; margin-right: 4px;">${resIndex + 1}.</span>${res.titulo}</span>
                            <span class="btn-texto-preview">${textToShow}</span>
                        `;
                        btn.onclick = (e) => copiarConVariables(res.texto, e.currentTarget, metaName, grupoName, res.titulo);
                    }
                    
                    btn.setAttribute('data-search-terms', `${metaName} ${grupoName} ${subName} ${res.titulo} ${res.texto}`.toLowerCase());
                    
                    const controles = document.createElement('div');
                    controles.className = 'edicion-controles';
                    controles.innerHTML = `
                        <button class="control-btn btn-fav-item" onclick="toggleFavorito('${metaName}', '${grupoName}', '${subName}', ${resIndex}, event)" title="Añadir/Quitar Favorito">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                        </button>
                        <button class="control-btn btn-mover-item" onclick="moverResolucion('${metaName}', '${grupoName}', '${subName}', ${resIndex}, -1, event)" title="Mover hacia atrás">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
                        </button>
                        <button class="control-btn btn-mover-item" onclick="moverResolucion('${metaName}', '${grupoName}', '${subName}', ${resIndex}, 1, event)" title="Mover hacia delante">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
                        </button>
                        <button class="control-btn btn-editar-item" onclick="prepararEdicion('${metaName}', '${grupoName}', '${subName}', ${resIndex}, event)" title="Editar">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
                        </button>
                        <button class="control-btn btn-borrar-item" onclick="borrarResolucion('${metaName}', '${grupoName}', '${subName}', ${resIndex}, event)" title="Borrar">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
                        </button>
                    `;

                    btnWrapper.appendChild(btn);
                    btnWrapper.appendChild(controles);
                    botonesGrid.appendChild(btnWrapper);
                });

                subSection.appendChild(botonesGrid);
                gridPadding.appendChild(subSection);
            });

            gridInner.appendChild(gridPadding);
            gridWrapper.appendChild(gridInner);
            subAcordeonWrapper.appendChild(subHeaderElement);
            subAcordeonWrapper.appendChild(gridWrapper);
            contentPadding.appendChild(subAcordeonWrapper);
        });

        contentInner.appendChild(contentPadding);
        contentWrapper.appendChild(contentInner);
        
        metaElement.appendChild(headerElement);
        metaElement.appendChild(contentWrapper);
        contenedorPrincipal.appendChild(metaElement);
    });

    const dangerZone = document.createElement('div');
    dangerZone.className = 'danger-zone';
    dangerZone.innerHTML = `
        <h3>⚠️ Zona de Peligro</h3>
        <p>Borrar la base de datos local y restaurar los valores iniciales. Las acciones aquí no se pueden deshacer.</p>
        <button class="btn-danger-gordo" onclick="restaurarDeFabrica()">🗑️ BORRAR TODO Y RESTAURAR DE FÁBRICA</button>
    `;
    contenedorPrincipal.appendChild(dangerZone);
    
    actualizarBotonToggleGlobal();
}

inicializarDatos();
renderizarInterfaz();

// ==========================================
// *** CUSTOM TOOLTIP LOGIC ***
// ==========================================
const tooltipEl = document.getElementById('custom-tooltip');

function showTooltip(e, text) {
    if (modoEdicion) return; 
    tooltipEl.textContent = text;
    tooltipEl.classList.add('visible');
    moveTooltip(e);
}

function hideTooltip() {
    tooltipEl.classList.remove('visible');
}

function moveTooltip(e) {
    if(!tooltipEl.classList.contains('visible')) return;
    
    let x = e.clientX + 15; 
    let y = e.clientY + 15;
    
    const rect = tooltipEl.getBoundingClientRect();
    if (x + rect.width > window.innerWidth) x = e.clientX - rect.width - 15;
    if (y + rect.height > window.innerHeight) y = e.clientY - rect.height - 15;
    
    tooltipEl.style.left = `${x}px`;
    tooltipEl.style.top = `${y}px`;
}

// ==========================================
// *** ACCORDION LOGIC ***
// ==========================================
function toggleAcordeonMain(idGrupo) { 
    document.getElementById(idGrupo).classList.toggle('activo'); 
    actualizarBotonToggleGlobal();
}

function toggleAcordeonSub(idSubGrupo) { 
    document.getElementById(idSubGrupo).classList.toggle('activo'); 
}

function toggleTodosLosGrupos() {
    const gruposMain = document.querySelectorAll('.grupo-acordeon');
    const gruposSub = document.querySelectorAll('.sub-acordeon-wrapper');
    
    const hayColapsados = Array.from(gruposMain).some(grupo => !grupo.classList.contains('activo'));
    
    gruposMain.forEach(grupo => {
        if (hayColapsados) grupo.classList.add('activo');
        else grupo.classList.remove('activo');
    });

    gruposSub.forEach(sub => {
        if (hayColapsados) sub.classList.add('activo');
        else sub.classList.remove('activo');
    });
    
    actualizarBotonToggleGlobal();
}

function actualizarBotonToggleGlobal() {
    const grupos = document.querySelectorAll('.grupo-acordeon');
    const btnToggleAll = document.getElementById('btn-toggle-all');
    if (!btnToggleAll) return;
    
    const hayColapsados = Array.from(grupos).some(grupo => !grupo.classList.contains('activo'));
    if (hayColapsados) {
        btnToggleAll.innerHTML = '🔽 <span class="hide-mobile">Desplegar</span>';
    } else {
        btnToggleAll.innerHTML = '🔼 <span class="hide-mobile">Colapsar</span>';
    }
}

// ==========================================
// *** INFORMATIVE PANELS ***
// ==========================================
function mostrarInfoModal(titulo, texto) {
    if (modoEdicion) return; 
    document.getElementById('modal-info-titulo').textContent = `ℹ️ ${titulo}`;
    document.getElementById('modal-info-texto').innerHTML = texto;
    document.getElementById('modal-info').classList.add('visible');
}

function cerrarModalInfo() {
    document.getElementById('modal-info').classList.remove('visible');
}

// ==========================================
// *** DYNAMIC SMART VARIABLES (VALIDATION & PREVIEW) ***
// ==========================================
let textoPendienteVariables = "";
let botonPendienteVariables = null;
let variablesEncontradas = []; 

let resolucionMetaPendiente = "";
let resolucionGrupoPendiente = "";
let resolucionTituloPendiente = "";
let resolucionEsCorreo = false; 

function sanitizarInput(inputElement) {
    let valor = inputElement.value;
    const tipo = inputElement.getAttribute('data-type');

    if (tipo === 'hora-completa') {
        // Solo permite números
        let nums = valor.replace(/\D/g, '');
        if (nums.length > 4) nums = nums.substring(0, 4);

        // Auto-formatea insertando los dos puntos ":"
        if (nums.length >= 3) {
            valor = nums.substring(0, 2) + ':' + nums.substring(2);
        } else {
            valor = nums;
        }

        // Valida que las horas no superen 23
        if (valor.length >= 2) {
            let hh = parseInt(valor.substring(0, 2));
            if (hh > 23) valor = '23' + (valor.length > 3 ? valor.substring(2) : '');
        }
        // Valida que los minutos no superen 59
        if (valor.length === 5) {
            let mm = parseInt(valor.substring(3, 5));
            if (mm > 59) valor = valor.substring(0, 3) + '59';
        }
    } 
    else if (tipo === 'ip') {
        valor = valor.replace(/[^0-9.]/g, ''); // Solo números y puntos
    } 
    else if (tipo === 'dia') {
        valor = valor.replace(/\D/g, '');
        if (valor.length > 2) valor = valor.substring(0, 2);
        if (parseInt(valor) > 31) valor = '31';
    } 
    else if (tipo === 'mes') {
        valor = valor.replace(/\D/g, '');
        if (valor.length > 2) valor = valor.substring(0, 2);
        if (parseInt(valor) > 12) valor = '12';
    } 
    else if (tipo === 'anio') {
        valor = valor.replace(/\D/g, '');
        if (valor.length > 4) valor = valor.substring(0, 4);
    } 
    else if (tipo === 'hora-sola') {
        valor = valor.replace(/\D/g, '');
        if (valor.length > 2) valor = valor.substring(0, 2);
        if (parseInt(valor) > 23) valor = '23';
    } 
    else if (tipo === 'min-seg') {
        valor = valor.replace(/\D/g, '');
        if (valor.length > 2) valor = valor.substring(0, 2);
        if (parseInt(valor) > 59) valor = '59';
    } 
    else {
        // Texto libre genérico (bloqueamos código inyectado por seguridad)
        valor = valor.replace(/[<>{}=;]/g, '');
    }

    inputElement.value = valor;
    actualizarVistaPrevia();
}

function copiarConVariables(texto, botonElement, meta, grupo, titulo) {
    if (modoEdicion) return;
    
    hideTooltip(); 

    const regexVariables = /\{\{([^}]+)\}\}|\bhh:mm\b|\bDD\b|\bMM\b|\bYYYY\b|\bhh\b|\bmm\b|\bss\b/g;
    const matches = [...texto.matchAll(regexVariables)];

    if (matches && matches.length > 0) {
        textoPendienteVariables = texto;
        botonPendienteVariables = botonElement;
        variablesEncontradas = matches.map(m => m[0]); 
        
        resolucionMetaPendiente = meta;
        resolucionGrupoPendiente = grupo;
        resolucionTituloPendiente = titulo;
        resolucionEsCorreo = grupo.toLowerCase().includes("correo"); 

        const contenedor = document.getElementById('contenedor-variables');
        contenedor.innerHTML = ''; 
        
        matches.forEach((matchArray) => {
            const matchCompleto = matchArray[0]; 
            const customTag = matchArray[1]; 
            
            let nombreLabel = "";
            let inputAtributos = "";
            let dataType = "generico";

            if (customTag) {
                nombreLabel = customTag;
                // Si la etiqueta personalizada contiene la palabra "IP", le aplicamos reglas estrictas
                if (customTag.toUpperCase().includes('IP')) {
                    inputAtributos = `type="text" placeholder="Ej: 192.168.1.1" maxlength="15" pattern="^([0-9]{1,3}\\.){3}[0-9]{1,3}$"`;
                    dataType = "ip";
                } else {
                    inputAtributos = `type="text" placeholder="Escribe aquí..."`;
                    dataType = "generico";
                }
            } else if (matchCompleto === 'hh:mm') {  
                nombreLabel = "Hora Completa (hh:mm)";
                inputAtributos = `type="text" placeholder="Ej: 22:30" maxlength="5" pattern="^([01]?[0-9]|2[0-3]):[0-5][0-9]$"`;
                dataType = "hora-completa";
            } else if (matchCompleto === 'DD') {
                nombreLabel = "Día (DD)";
                inputAtributos = `type="text" placeholder="Ej: 31" maxlength="2"`;
                dataType = "dia";
            } else if (matchCompleto === 'MM') {
                nombreLabel = "Mes (MM)";
                inputAtributos = `type="text" placeholder="Ej: 12" maxlength="2"`;
                dataType = "mes";
            } else if (matchCompleto === 'YYYY') {
                nombreLabel = "Año (YYYY)";
                inputAtributos = `type="text" placeholder="Ej: 2026" maxlength="4"`;
                dataType = "anio";
            } else if (matchCompleto === 'hh') {
                nombreLabel = "Horas (hh)";
                inputAtributos = `type="text" placeholder="0-23" maxlength="2"`;
                dataType = "hora-sola";
            } else if (matchCompleto === 'mm' || matchCompleto === 'ss') {
                nombreLabel = matchCompleto === 'mm' ? "Minutos (mm)" : "Segundos (ss)";
                inputAtributos = `type="text" placeholder="0-59" maxlength="2"`;
                dataType = "min-seg";
            }

            const div = document.createElement('div');
            div.className = 'form-group';
            div.innerHTML = `
                <label style="color: var(--moeve-blue-electric); font-weight: 700;">${nombreLabel}</label>
                <input class="input-variable-dinamica" data-type="${dataType}" required ${inputAtributos} oninput="sanitizarInput(this)">
            `;
            contenedor.appendChild(div);
        });
        
        actualizarVistaPrevia(); 
        document.getElementById('modal-variables').classList.add('visible');
        setTimeout(() => document.querySelector('.input-variable-dinamica').focus(), 100);
    } else {
        ejecutarCopiaDirecta(texto, botonElement, meta, grupo, titulo);
    }
}

function actualizarVistaPrevia() {
    const inputs = document.querySelectorAll('.input-variable-dinamica');
    let textoPreview = textoPendienteVariables;
    
    variablesEncontradas.forEach((variableRaw, index) => {
        textoPreview = textoPreview.replace(variableRaw, `[[[VAR${index}]]]`);
    });

    textoPreview = resolucionEsCorreo ? textoPreview : formatClipboardText(textoPreview);
    
    variablesEncontradas.forEach((variableRaw, index) => {
        const rawVal = inputs[index] ? inputs[index].value : "";
        const valorInput = resolucionEsCorreo ? rawVal : formatClipboardText(rawVal);
        const previewTag = resolucionEsCorreo ? variableRaw : formatClipboardText(variableRaw);
        
        const replacement = valorInput ? 
            `<span class="preview-highlight" style="background-color: #10b981; color: white;">${valorInput}</span>` : 
            `<span class="preview-highlight">${previewTag}</span>`;
            
        textoPreview = textoPreview.replace(`[[[VAR${index}]]]`, replacement);
    });
    
    document.getElementById('preview-resolucion').innerHTML = textoPreview;
}

function cerrarModalVariables() {
    document.getElementById('modal-variables').classList.remove('visible');
    resolucionMetaPendiente = "";
    resolucionGrupoPendiente = "";
    resolucionTituloPendiente = "";
    resolucionEsCorreo = false;
}

function procesarVariables(event) {
    event.preventDefault(); 
    const inputs = document.querySelectorAll('.input-variable-dinamica');
    let textoFinal = textoPendienteVariables;
    
    inputs.forEach((input, index) => {
        const valorLimpio = resolucionEsCorreo ? input.value : formatClipboardText(input.value); 
        textoFinal = textoFinal.replace(variablesEncontradas[index], valorLimpio);
    });
    
    const meta = resolucionMetaPendiente;
    const grupo = resolucionGrupoPendiente;
    const titulo = resolucionTituloPendiente;

    cerrarModalVariables();
    ejecutarCopiaDirecta(textoFinal, botonPendienteVariables, meta, grupo, titulo);
}

// ==========================================
// *** CLIPBOARD, TOAST & ANALYTICS ***
// ==========================================
function ejecutarCopiaDirecta(texto, botonElement, meta = 'DESCONOCIDO', grupo = 'DESCONOCIDO', titulo = 'DESCONOCIDO') {
    const isCorreoLocal = grupo.toLowerCase().includes("correo");
    const finalClipboardText = isCorreoLocal ? texto : formatClipboardText(texto);
    
    navigator.clipboard.writeText(finalClipboardText).then(() => {
        botonElement.classList.add('copiado');
        setTimeout(() => botonElement.classList.remove('copiado'), 800);
        mostrarToast('¡Copiado al portapapeles!');
        
        registrarClicAnalitica(meta, grupo, titulo);
    });
}

function registrarClicAnalitica(meta, grupo, titulo) {
    let clicks = JSON.parse(localStorage.getItem('soc_clicks_v1')) || [];
    
    const nuevoClic = {
        meta: meta,      
        grupo: grupo,    
        titulo: titulo,  
        timestamp: Date.now()
    };
    
    clicks.push(nuevoClic);
    localStorage.setItem('soc_clicks_v1', JSON.stringify(clicks));
}

function mostrarToast(mensaje) {
    const toast = document.getElementById('toast');
    toast.textContent = mensaje;
    toast.classList.add('toast-visible');
    setTimeout(() => toast.classList.remove('toast-visible'), 2500);
}

// ==========================================
// *** STRICT SEARCH ENGINE ***
// ==========================================
function filtrarContenido() {
    const filtro = document.getElementById('buscador').value.toLowerCase();
    const metagrupos = document.querySelectorAll('.grupo-acordeon');
    
    metagrupos.forEach(meta => {
        let metaTieneCoincidencias = false;
        const subgruposWrappers = meta.querySelectorAll('.sub-acordeon-wrapper');

        subgruposWrappers.forEach(subWrapper => {
            let subTieneCoincidencias = false;
            const botones = subWrapper.querySelectorAll('.btn-wrapper');

            botones.forEach(wrapper => {
                const btn = wrapper.querySelector('button.accion-btn');
                if (btn.getAttribute('data-search-terms').includes(filtro)) {
                    wrapper.style.display = "block";
                    subTieneCoincidencias = true;
                    metaTieneCoincidencias = true;
                } else {
                    wrapper.style.display = "none";
                }
            });

            if (filtro !== "") {
                if (subTieneCoincidencias) {
                    subWrapper.style.display = "block";
                    subWrapper.classList.add('activo');
                } else {
                    subWrapper.style.display = "none";
                }
            } else {
                subWrapper.style.display = "block";
                subWrapper.classList.remove('activo');
            }
        });

        if (filtro === "" || metaTieneCoincidencias) {
            meta.style.display = "block";
            if (filtro !== "") meta.classList.add('activo');
        } else {
            meta.style.display = "none";
        }
    });
}

// ==========================================
// *** ADMIN, FAVORITES & EDIT MODE ***
// ==========================================
function toggleModoEdicion() {
    modoEdicion = !modoEdicion;
    const btnAdmin = document.getElementById('btn-edicion');
    if (modoEdicion) {
        btnAdmin.classList.add('activo');
        btnAdmin.innerHTML = '🔓 <span class="hide-mobile">Edición</span>';
    } else {
        btnAdmin.classList.remove('activo');
        btnAdmin.innerHTML = '🛠️ <span class="hide-mobile">Editar</span>';
    }
    renderizarInterfaz();
}

function toggleFavorito(meta, grupo, sub, index, event) {
    event.stopPropagation();
    const resolucion = datosCompletos[meta][grupo][sub][index];
    const favMeta = '⭐ Favoritos';
    const favGrupo = 'Top Resoluciones';
    const favSub = 'General';

    if (!datosCompletos[favMeta]) datosCompletos[favMeta] = {};
    if (!datosCompletos[favMeta][favGrupo]) datosCompletos[favMeta][favGrupo] = {};
    if (!datosCompletos[favMeta][favGrupo][favSub]) datosCompletos[favMeta][favGrupo][favSub] = [];

    const indexEnFavoritos = datosCompletos[favMeta][favGrupo][favSub].findIndex(r => r.titulo === resolucion.titulo);
    
    if (indexEnFavoritos !== -1 && meta === favMeta) {
        datosCompletos[meta][grupo][sub].splice(index, 1);
        
        if (datosCompletos[meta][grupo][sub].length === 0) delete datosCompletos[meta][grupo][sub];
        if (Object.keys(datosCompletos[meta][grupo]).length === 0) delete datosCompletos[meta][grupo];
        if (Object.keys(datosCompletos[meta]).length === 0) delete datosCompletos[meta];
        
        mostrarToast('⭐ Eliminado de Favoritos');
    } else if (indexEnFavoritos === -1) {
        datosCompletos[favMeta][favGrupo][favSub].push({...resolucion});
        mostrarToast('⭐ Añadido a Favoritos');
    } else {
        mostrarToast('Ya está en Favoritos');
        return;
    }

    guardarEnNavegador();
    renderizarInterfaz();
}

function updateDropdowns(source = 'load') {
    const selectMeta = document.getElementById('select-meta');
    const selectGrupo = document.getElementById('select-grupo');
    const selectSub = document.getElementById('select-sub');
    
    const inputMetaNew = document.getElementById('input-meta-new');
    const inputGrupoNew = document.getElementById('input-grupo-new');
    const inputSubNew = document.getElementById('input-sub-new');

    if (source === 'load' || selectMeta.options.length === 0) {
        selectMeta.innerHTML = '';
        Object.keys(datosCompletos).forEach(meta => {
            if (meta !== '⭐ Favoritos') { 
                const option = document.createElement('option');
                option.value = meta; option.textContent = meta;
                selectMeta.appendChild(option);
            }
        });
        const newMetaOption = document.createElement('option');
        newMetaOption.value = '___NEW___'; newMetaOption.textContent = '➕ Crear nuevo grupo principal...';
        selectMeta.appendChild(newMetaOption);
    }

    const currentMeta = selectMeta.value;
    
    if (currentMeta === '___NEW___') {
        inputMetaNew.style.display = 'block';
        inputMetaNew.setAttribute('required', 'true');
        selectGrupo.innerHTML = '<option value="___NEW___">➕ Crear nueva categoría...</option>';
        selectSub.innerHTML = '<option value="___NEW___">➕ Crear nuevo sub-grupo...</option>';
    } else {
        inputMetaNew.style.display = 'none';
        inputMetaNew.removeAttribute('required');
        
        if (source === 'meta' || source === 'load') {
            selectGrupo.innerHTML = '';
            if (datosCompletos[currentMeta]) {
                Object.keys(datosCompletos[currentMeta]).forEach(grupo => {
                    const option = document.createElement('option');
                    option.value = grupo; option.textContent = grupo;
                    selectGrupo.appendChild(option);
                });
            }
            const newGrupoOption = document.createElement('option');
            newGrupoOption.value = '___NEW___'; newGrupoOption.textContent = '➕ Crear nueva categoría...';
            selectGrupo.appendChild(newGrupoOption);
        }
    }

    const currentGrupo = selectGrupo.value;

    if (currentGrupo === '___NEW___') {
        inputGrupoNew.style.display = 'block';
        inputGrupoNew.setAttribute('required', 'true');
        selectSub.innerHTML = '<option value="___NEW___">➕ Crear nuevo sub-grupo...</option>';
    } else {
        inputGrupoNew.style.display = 'none';
        inputGrupoNew.removeAttribute('required');

        if (source === 'meta' || source === 'grupo' || source === 'load') {
            selectSub.innerHTML = '';
            if (datosCompletos[currentMeta] && datosCompletos[currentMeta][currentGrupo]) {
                Object.keys(datosCompletos[currentMeta][currentGrupo]).forEach(sub => {
                    const option = document.createElement('option');
                    option.value = sub; option.textContent = sub;
                    selectSub.appendChild(option);
                });
            }
            const newSubOption = document.createElement('option');
            newSubOption.value = '___NEW___'; newSubOption.textContent = '➕ Crear nuevo sub-grupo...';
            selectSub.appendChild(newSubOption);
        }
    }

    const currentSub = selectSub.value;

    if (currentSub === '___NEW___') {
        inputSubNew.style.display = 'block';
        inputSubNew.setAttribute('required', 'true');
    } else {
        inputSubNew.style.display = 'none';
        inputSubNew.removeAttribute('required');
    }
}

function prepararEdicionGrupo(grupoActual, event) {
    event.stopPropagation();
    document.getElementById('grupo-original').value = grupoActual;
    document.getElementById('input-nuevo-nombre-grupo').value = grupoActual;
    document.getElementById('modal-edit-grupo').classList.add('visible');
    setTimeout(() => document.getElementById('input-nuevo-nombre-grupo').focus(), 100);
}

function cerrarModalGrupo() {
    document.getElementById('modal-edit-grupo').classList.remove('visible');
}

function guardarEdicionGrupo(event) {
    event.preventDefault();
    const grupoViejo = document.getElementById('grupo-original').value;
    const grupoNuevo = formatTitleCase(document.getElementById('input-nuevo-nombre-grupo').value.trim());

    if (grupoViejo !== grupoNuevo && grupoNuevo !== "") {
        datosCompletos[grupoNuevo] = datosCompletos[grupoViejo];
        delete datosCompletos[grupoViejo];
        enforceStrictFormatting();
        guardarEnNavegador();
        renderizarInterfaz();
        mostrarToast('✅ Grupo principal renombrado');
    }
    cerrarModalGrupo();
}

function abrirModalCrear() {
    document.getElementById('form-resolucion').reset();
    document.getElementById('modal-titulo').textContent = 'Add New Resolution';
    document.getElementById('edit-meta').value = '';
    document.getElementById('edit-grupo').value = '';
    document.getElementById('edit-sub').value = '';
    document.getElementById('edit-index').value = '';
    document.getElementById('input-es-info').checked = false;
    
    updateDropdowns('load');
    document.getElementById('modal-form').classList.add('visible');
}

function cerrarModal() {
    document.getElementById('modal-form').classList.remove('visible');
}

function prepararEdicion(meta, grupo, sub, index, event) {
    event.stopPropagation(); 
    const resolucion = datosCompletos[meta][grupo][sub][index];
    
    document.getElementById('modal-form').classList.add('visible');
    
    updateDropdowns('load');
    document.getElementById('select-meta').value = meta;
    updateDropdowns('meta');
    document.getElementById('select-grupo').value = grupo;
    updateDropdowns('grupo');
    document.getElementById('select-sub').value = sub;
    updateDropdowns('sub');
    
    document.getElementById('input-tit').value = resolucion.titulo;
    document.getElementById('input-texto').value = resolucion.texto; 
    document.getElementById('input-es-info').checked = resolucion.esInfo || false;
    
    document.getElementById('edit-meta').value = meta;
    document.getElementById('edit-grupo').value = grupo;
    document.getElementById('edit-sub').value = sub;
    document.getElementById('edit-index').value = index;
    
    document.getElementById('modal-titulo').textContent = 'Edit Resolution';
}

function borrarResolucion(meta, grupo, sub, index, event) {
    event.stopPropagation();
    if (confirm(`Are you sure you want to delete this item?`)) {
        datosCompletos[meta][grupo][sub].splice(index, 1);
        
        if (datosCompletos[meta][grupo][sub].length === 0) delete datosCompletos[meta][grupo][sub];
        if (Object.keys(datosCompletos[meta][grupo]).length === 0) delete datosCompletos[meta][grupo];
        if (Object.keys(datosCompletos[meta]).length === 0) delete datosCompletos[meta];
        
        guardarEnNavegador();
        renderizarInterfaz();
        mostrarToast('🗑️ Resolution deleted');
    }
}

function moverResolucion(meta, grupo, sub, index, direccion, event) {
    event.stopPropagation();
    const array = datosCompletos[meta][grupo][sub];
    const nuevoIndex = index + direccion;

    if (nuevoIndex < 0 || nuevoIndex >= array.length) return;

    const temporal = array[index];
    array[index] = array[nuevoIndex];
    array[nuevoIndex] = temporal;

    guardarEnNavegador();
    renderizarInterfaz();
}

function guardarResolucion(event) {
    event.preventDefault();

    let metaName = document.getElementById('select-meta').value;
    if (metaName === '___NEW___') metaName = document.getElementById('input-meta-new').value.trim();
    metaName = formatTitleCase(metaName);
    
    let grupoName = document.getElementById('select-grupo').value;
    if (grupoName === '___NEW___') grupoName = document.getElementById('input-grupo-new').value.trim();
    grupoName = formatTitleCase(grupoName);

    let subName = document.getElementById('select-sub').value;
    if (subName === '___NEW___') subName = document.getElementById('input-sub-new').value.trim();
    subName = formatTitleCase(subName);
    
    const esInfo = document.getElementById('input-es-info').checked;
    const titulo = formatTitleCase(document.getElementById('input-tit').value.trim());
    
    const textoRaw = document.getElementById('input-texto').value.trim();
    const texto = textoRaw; 
    
    const editMeta = document.getElementById('edit-meta').value; 
    const editGrupo = document.getElementById('edit-grupo').value;     
    const editSub = document.getElementById('edit-sub').value;     
    const editIndex = document.getElementById('edit-index').value;

    if (!datosCompletos[metaName]) datosCompletos[metaName] = {};
    if (!datosCompletos[metaName][grupoName]) datosCompletos[metaName][grupoName] = {};
    if (!datosCompletos[metaName][grupoName][subName]) datosCompletos[metaName][grupoName][subName] = [];

    if (editIndex !== "") {
        if (editMeta === metaName && editGrupo === grupoName && editSub === subName) {
            datosCompletos[metaName][grupoName][subName][editIndex] = { titulo, texto, esInfo };
        } else {
            datosCompletos[editMeta][editGrupo][editSub].splice(editIndex, 1);
            
            if (datosCompletos[editMeta][editGrupo][editSub].length === 0) delete datosCompletos[editMeta][editGrupo][editSub];
            if (Object.keys(datosCompletos[editMeta][editGrupo]).length === 0) delete datosCompletos[editMeta][editGrupo];
            if (Object.keys(datosCompletos[editMeta]).length === 0) delete datosCompletos[editMeta];

            datosCompletos[metaName][grupoName][subName].push({ titulo, texto, esInfo });
        }
    } else {
        datosCompletos[metaName][grupoName][subName].push({ titulo, texto, esInfo });
    }

    enforceStrictFormatting();
    guardarEnNavegador();
    renderizarInterfaz();
    cerrarModal();
    mostrarToast('✅ Saved successfully');
}

// ==========================================
// *** EXPORT / IMPORT CONFIGURATION ***
// ==========================================
function exportarDatos() {
    enforceStrictFormatting();
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(datosCompletos, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "soc_resoluciones_v4.json");
    document.body.appendChild(downloadAnchorNode); 
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
    mostrarToast('💾 Backup exported successfully');
}

function importarDatos(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const jsonImportado = JSON.parse(e.target.result);
            if (typeof jsonImportado === 'object' && Object.keys(jsonImportado).length > 0) {
                datosCompletos = jsonImportado;
                enforceStrictFormatting();
                guardarEnNavegador();
                renderizarInterfaz();
                mostrarToast('📂 Configuration imported successfully');
            } else {
                alert("The file does not have the correct format.");
            }
        } catch (error) {
            alert("Error reading file. Make sure it is a valid .json file.");
        }
    };
    reader.readAsText(file);
    event.target.value = ''; 
}

// ==========================================
// *** EASTER EGG ***
// ==========================================
let clicksLogo = 0; 
let temporizadorClicks;
const logoSoc = document.querySelector('.logo-img');

if (logoSoc) {
    logoSoc.addEventListener('click', () => {
        clicksLogo++; 
        clearTimeout(temporizadorClicks);
        
        if (clicksLogo >= 3) {
            const asciiArt = `Desarrollado con ❤️`;
            navigator.clipboard.writeText(asciiArt).then(() => { 
                mostrarToast('👁️ La guía ha sido copiada...'); 
                alert(asciiArt);
            });
            clicksLogo = 0;
        } else { 
            temporizadorClicks = setTimeout(() => { clicksLogo = 0; }, 500); 
        }
    });
}

// ==========================================
// *** KEYBOARD SHORTCUTS ***
// ==========================================
document.addEventListener('keydown', function(event) {
    if (event.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
        event.preventDefault(); 
        document.getElementById('buscador').focus();
    }
});