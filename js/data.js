// ==========================================
// *** MASTER RESOLUTIONS DATABASE (SOC L1/L2 EDITION) ***
// ==========================================
// 3-Level Hierarchy: MetaGroup -> Group -> SubGroup -> Array of Items
// Standard variables: DD (Day), MM (Month), YYYY (Year), hh (Hours), mm (Minutes), ss (Seconds), or {{Custom Label}}

// HTML template for the SLA Matrix (Knowledge Base)
const tablaSlaHTML = `
<div style="margin-bottom: 15px; font-size: 13px; color: var(--text-body); font-family: 'Montserrat', sans-serif;">
    Service Level Agreement (SLA) Matrix for Incident Triage and Response.
</div>
<div style="max-height: 400px; overflow-y: auto; border-radius: 8px; border: 1px solid var(--border-color);">
    <table class="moeve-table">
        <thead>
            <tr>
                <th>🔴 Severity</th>
                <th>⏱️ Triage SLA</th>
                <th>🛡️ Containment SLA</th>
                <th>Escalation Path</th>
            </tr>
        </thead>
        <tbody>
            <tr><td><span class="badge-sub" style="background-color:#ef4444;">CRITICAL (P1)</span></td><td>< 15 Mins</td><td>< 1 Hour</td><td>SOC L2 + CISO + IT Leads</td></tr>
            <tr><td><span class="badge-sub" style="background-color:#f97316;">HIGH (P2)</span></td><td>< 30 Mins</td><td>< 4 Hours</td><td>SOC L2 + IT Ops</td></tr>
            <tr><td><span class="badge-propia" style="background-color:#fbbf24; color:black;">MEDIUM (P3)</span></td><td>< 2 Hours</td><td>< 24 Hours</td><td>SOC L2</td></tr>
            <tr><td><span class="badge-propia">LOW (P4)</span></td><td>< 12 Hours</td><td>< 3 Days</td><td>Standard Queue</td></tr>
        </tbody>
    </table>
</div>
`;

// HTML template for the Escalation Matrix
const tablaEscaladoHTML = `
<div style="margin-bottom: 15px; font-size: 13px; color: var(--text-body); font-family: 'Montserrat', sans-serif;">
    Global Escalation Matrix - On-Call Duty Contacts.
</div>
<div style="max-height: 400px; overflow-y: auto; border-radius: 8px; border: 1px solid var(--border-color);">
    <table class="moeve-table">
        <thead>
            <tr>
                <th>🏢 Department</th>
                <th>👤 Role / Contact</th>
                <th>📞 Phone (24/7)</th>
            </tr>
        </thead>
        <tbody>
            <tr><td><strong>Security (SOC)</strong></td><td>L2 Incident Responder (On-Call)</td><td>+34 600 111 222</td></tr>
            <tr><td><strong>Security (MGT)</strong></td><td>CISO - Security Director</td><td>+34 600 333 444</td></tr>
            <tr><td><strong>IT Operations</strong></td><td>SysAdmin Duty (Servers & AD)</td><td>+34 600 555 666</td></tr>
            <tr><td><strong>Network Eng.</strong></td><td>Network Ops Center (NOC)</td><td>+34 600 777 888</td></tr>
            <tr><td><strong>Legal / PR</strong></td><td>Data Protection Officer (DPO)</td><td>+34 600 999 000</td></tr>
        </tbody>
    </table>
</div>
`;

const baseDeDatosResoluciones = {
    "🛡️ Endpoint & EDR": {
        "🦠 Malware & Ransomware": {
            "Generales": [
                { titulo: "Aislamiento Preventivo de Host", texto: "SE PROCEDE AL AISLAMIENTO PREVENTIVO DEL HOST {{Hostname}} TRAS DETECCIÓN EN EDR DE TIPO {{Tipo de amenaza}} A LAS hh:mm HORAS." },
                { titulo: "Infección de Ransomware Confirmada", texto: "ALERTA CRÍTICA: SE CONFIRMA CIFRADO DE ARCHIVOS EN {{Hostname}}. HOST AISLADO DE LA RED. INICIANDO PLAYBOOK DE RANSOMWARE." },
                { titulo: "Ejecución de PowerShell Sospechosa", texto: "DETECTADA EJECUCIÓN DE SCRIPT POWERSHELL OFUSCADO POR EL USUARIO {{Usuario afectado}}. PROCESO TERMINADO POR EDR. SE INVESTIGA ALCANCE." },
                { titulo: "Descarga de Payload Bloqueada", texto: "EDR HA BLOQUEADO LA DESCARGA DE PAYLOAD MALICIOSO DESDE LA URL {{URL Maliciosa}} EN EL EQUIPO {{Hostname}}." },
                { titulo: "Falso Positivo - Software Legítimo", texto: "ALERTA REVISADA. SE CONFIRMA FALSO POSITIVO. EL ARCHIVO {{Nombre del archivo}} ES APLICACIÓN LEGÍTIMA DEL DEPARTAMENTO DE {{Departamento}}. SE RETIRA AISLAMIENTO Y SE CREA EXCEPCIÓN." }
            ]
        },
        "🔍 Escaneos y Contención": {
            "Generales": [
                { titulo: "Escaneo Remoto Iniciado", texto: "INICIADO ESCANEO COMPLETO DE INDICADORES DE COMPROMISO (IOC) MEDIANTE EDR EN EL ENDPOINT {{Hostname}}. A LA ESPERA DE RESULTADOS." },
                { titulo: "Escaneo Limpio", texto: "ESCANEO REMOTO FINALIZADO EN {{Hostname}} SIN HALLAZGOS MALICIOSOS." },
                { titulo: "Volcado de Memoria RAM Solicitado", texto: "SOLICITADO VOLCADO DE MEMORIA (MEMORY DUMP) DEL HOST {{Hostname}} PARA ANÁLISIS FORENSE EN PROFUNDIDAD A SOC L2." },
                { titulo: "Recolección de Artefactos", texto: "SE EXTRAEN ARTEFACTOS (MFT, REGISTRO, PREFETCH) DEL EQUIPO {{Hostname}} Y SE ADJUNTAN AL TICKET DE INVESTIGACIÓN." }
            ]
        },
        "🚨 Vulnerabilidades": {
            "Generales": [
                { titulo: "Host Desactualizado Bloqueado", texto: "EQUIPO {{Hostname}} BLOQUEADO VÍA NAC POR FALTAR PARCHE CRÍTICO {{CVE / Parche}}. SE REMITE A IT OPS PARA ACTUALIZACIÓN." },
                { titulo: "Explotación de Vulnerabilidad Fallida", texto: "DETECTADO INTENTO DE EXPLOTACIÓN DE VULNERABILIDAD {{Vulnerabilidad}} EN EL HOST {{Hostname}}. EL ATAQUE HA SIDO MITIGADO POR LAS CAPAS DE DEFENSA." }
            ]
        },
        "🔌 Control de Dispositivos (USB)": {
            "Generales": [
                { titulo: "Bloqueo de Mass Storage", texto: "BLOQUEO DE DISPOSITIVO USB DE ALMACENAMIENTO MASIVO EN {{Hostname}}. USUARIO {{Usuario afectado}} CONTACTADO POR INFRACCIÓN DE POLÍTICA." },
                { titulo: "Excepción Temporal USB", texto: "SE APLICA EXCEPCIÓN TEMPORAL EN POLÍTICA DLP PARA EL DISPOSITIVO USB CON ID {{Device ID}} PARA EL USUARIO {{Usuario afectado}} HASTA LAS hh:mm HORAS." }
            ]
        }
    },
    "📧 Email Security": {
        "🎣 Análisis de Phishing": {
            "Generales": [
                { titulo: "Phishing Confirmado - Purga Iniciada", texto: "CORREO MARCADO COMO PHISHING CONFIRMADO. REMITENTE: {{Remitente malicioso}}. ASUNTO: {{Asunto del correo}}. SE PROCEDE A LA PURGA DEL CORREO EN TODOS LOS BUZONES AFECTADOS." },
                { titulo: "Spear Phishing a VIP", texto: "DETECTADO INTENTO DE SPEAR PHISHING DIRIGIDO AL DIRECTIVO {{Nombre VIP}}. CORREO BLOQUEADO. SE INICIA REVISIÓN DE REGLAS ANTISPOOFING." },
                { titulo: "Phishing - Usuario Comprometido", texto: "EL USUARIO {{Usuario afectado}} CONFIRMA HABER INTRODUCIDO CREDENCIALES EN ENLACE DE PHISHING. SE PROCEDE AL BLOQUEO INMEDIATO DE LA CUENTA Y REVOCACIÓN DE SESIONES." },
                { titulo: "Falso Positivo - Correo Legítimo", texto: "ANÁLISIS DE CABECERAS Y ENLACES CONFIRMA QUE EL CORREO REPORTADO ES LEGÍTIMO Y SEGURO. SE LIBERA DE LA CUARENTENA." }
            ]
        },
        "🛡️ Secure Email Gateway": {
            "Generales": [
                { titulo: "Bloqueo de Dominio Malicioso", texto: "DOMINIO {{Dominio Malicioso}} AÑADIDO A LA LISTA NEGRA (BLOCKLIST) DEL GATEWAY DE CORREO POR DISTRIBUCIÓN DE MALWARE." },
                { titulo: "Análisis de Archivo Adjunto (Sandbox)", texto: "EL ADJUNTO {{Nombre del adjunto}} HA SIDO ENVIADO AL SANDBOX PARA ANÁLISIS DINÁMICO. A LA ESPERA DE VEREDICTO." },
                { titulo: "Añadir Remitente a Lista Blanca", texto: "SE AÑADE EL DOMINIO {{Dominio Legítimo}} A LA LISTA BLANCA (ALLOWLIST) TRAS CONFIRMAR FALSO POSITIVO EN FILTRO DE SPAM." }
            ]
        },
        "✉️ Correos (Comunicaciones)": {
            "Plantillas de Comunicación": [
                { 
                    titulo: "Notificación a Usuario (Phishing Identificado)", 
                    texto: "Hola {{Nombre del empleado}},\n\nLe informamos que el correo que ha reportado con asunto '{{Asunto del correo}}' ha sido analizado por el SOC y clasificado como un intento de Phishing.\n\nEl correo ha sido eliminado de su buzón para garantizar su seguridad. Agradecemos su colaboración reportando este incidente.\n\nSaludos,\nSecurity Operations Center." 
                },
                { 
                    titulo: "Alerta de Credenciales Comprometidas", 
                    texto: "Estimado {{Nombre del empleado}},\n\nHemos detectado actividad inusual en su cuenta corporativa. Como medida de seguridad preventiva, su cuenta ha sido bloqueada temporalmente.\n\nPor favor, contacte con el Service Desk en el número {{Teléfono de Soporte}} para verificar su identidad y proceder al restablecimiento de su contraseña y MFA.\n\nAtentamente,\nSecurity Operations Center." 
                },
                {
                    titulo: "Solicitud de Confirmación de Login Anómalo",
                    texto: "Hola {{Nombre del empleado}},\n\nDesde el SOC hemos detectado un inicio de sesión inusual en su cuenta desde la ubicación {{Ubicación de origen}} a las hh:mm horas.\n\nPor favor, responda a este correo confirmando si ha sido usted quien ha realizado esta conexión. Si no reconoce esta actividad, avísenos de inmediato para proteger su cuenta.\n\nUn saludo,\nEquipo de Ciberseguridad."
                }
            ]
        }
    },
    "🔑 Identity & Access": {
        "🚨 Anomalías de Autenticación": {
            "Generales": [
                { titulo: "Login Imposible (Viaje)", texto: "DETECTADO INICIO DE SESIÓN DESDE {{País anómalo}} IMPOSIBLE POR TIEMPO DE VIAJE RESPECTO AL ÚLTIMO LOGIN EN {{País habitual}}. SE PROCEDE A BLOQUEAR LA CUENTA {{Usuario}} POR COMPROMISO SOSPECHADO." },
                { titulo: "Ataque de Fuerza Bruta Detenido", texto: "DETECTADOS MÚLTIPLES INTENTOS DE LOGIN FALLIDOS PARA LA CUENTA {{Usuario}} DESDE LA IP {{IP Atacante}}. POLÍTICA DE BLOQUEO DE CUENTA ACTIVADA AUTOMÁTICAMENTE POR DIRECTORIO ACTIVO." },
                { titulo: "Ataque Password Spraying", texto: "DETECTADO PATRÓN DE PASSWORD SPRAYING DESDE LA IP {{IP Atacante}} CONTRA MÚLTIPLES CUENTAS DE LA ORGANIZACIÓN. IP BLOQUEADA EN FIREWALL PERIMETRAL." },
                { titulo: "Bypass de MFA Sospechoso (MFA Fatigue)", texto: "ALERTA DE MFA FATIGUE (BOMBING) DETECTADA. EL USUARIO {{Usuario}} RECIBIÓ Y RECHAZÓ MÁS DE {{Número}} SOLICITUDES ANTES DE ACEPTAR. SE ASUME COMPROMISO Y SE BLOQUEA ACCESO." },
                { titulo: "Login Exitoso tras Múltiples Fallos", texto: "USUARIO {{Usuario}} INICIA SESIÓN CON ÉXITO TRAS {{Número de intentos}} INTENTOS FALLIDOS. SE CONTACTA CON EL USUARIO PARA VERIFICAR LEGITIMIDAD DE LA CONEXIÓN." }
            ]
        },
        "🔐 Gestión de Credenciales": {
            "Generales": [
                { titulo: "Desbloqueo de Cuenta Confirmado", texto: "SE PROCEDE AL DESBLOQUEO DE LA CUENTA DE {{Usuario}} TRAS VERIFICACIÓN DE IDENTIDAD CON EL DEPARTAMENTO DE RRHH." },
                { titulo: "Reset de MFA", texto: "SE HA PROCEDIDO AL RESETEO DEL DOBLE FACTOR DE AUTENTICACIÓN (MFA) PARA EL USUARIO {{Usuario}} TRAS APROBACIÓN POR TICKET." },
                { titulo: "Rotación Forzada de Contraseña", texto: "SE FUERZA ROTACIÓN DE CONTRASEÑA PARA EL USUARIO {{Usuario}} POR POSIBLE EXPOSICIÓN EN BRECHA DE DATOS (DATA LEAK) EXTERNA." },
                { titulo: "Baja de Acceso por Cese", texto: "SE EJECUTA PROCEDIMIENTO DE REVOCACIÓN DE ACCESOS DE URGENCIA POR CESE DE CONTRATO DEL EMPLEADO {{Nombre del empleado}} A LAS hh:mm HORAS." }
            ]
        }
    },
    "🌐 Network & Firewall": {
        "🧱 Bloqueos Perimetrales": {
            "Generales": [
                { titulo: "Bloqueo de IP Atacante en FW", texto: "BLOQUEO DE IP ORIGEN {{IP Atacante}} APLICADO EN FIREWALL PERIMETRAL MEDIANTE REGLA DE SOC POR INTENTOS DE ESCANEO DE PUERTOS / EXPLOTACIÓN." },
                { titulo: "Cierre de Puerto Expuesto", texto: "SE SOLICITA A REDES EL CIERRE INMEDIATO DEL PUERTO {{Número de Puerto}} EXPUESTO A INTERNET EN LA IP PÚBLICA {{IP Pública corporativa}}." },
                { titulo: "Bloqueo de URL/Dominio Proxy", texto: "DOMINIO/URL {{URL Maliciosa}} INCLUIDO EN LA CATEGORÍA DE BLOQUEO DEL PROXY WEB CORPORATIVO POR REPUTACIÓN MALICIOSA." },
                { titulo: "Retirada de Bloqueo Temporal IP", texto: "EXPIRA EL TIEMPO DE BLOQUEO TEMPORAL. SE RETIRA LA IP {{IP Bloqueada}} DE LA LISTA NEGRA DEL FIREWALL." }
            ]
        },
        "📡 Alertas IDS/IPS": {
            "Generales": [
                { titulo: "Tráfico de Botnet (C2) Bloqueado", texto: "EL IPS HA BLOQUEADO CON ÉXITO INTENTOS DE CONEXIÓN HACIA SERVIDOR DE COMMAND AND CONTROL (C2) CONOCIDO EN LA IP {{IP Destino}} DESDE EL HOST INTERNO {{IP Interna}}. HOST AISLADO." },
                { titulo: "Intento de Explotación SQLi", texto: "DETECTADO Y BLOQUEADO POR EL WAF MÚLTIPLES INTENTOS DE SQL INJECTION CONTRA LA APLICACIÓN {{Nombre de la App Web}} DESDE LA IP {{IP Atacante}}." },
                { titulo: "Exfiltración de Datos Detectada (DLP)", texto: "ALERTA DE DLP: DETECTADA POSIBLE EXFILTRACIÓN DE DATOS HACIA {{Servicio Cloud}}. VOLUMEN TRANSFERIDO: {{Volumen de Datos}}. CONEXIÓN INTERRUMPIDA POR FIREWALL." }
            ]
        },
        "🌍 VPN & Acceso Remoto": {
            "Generales": [
                { titulo: "Login VPN desde País No Autorizado", texto: "CONEXIÓN VPN DENEGADA PARA EL USUARIO {{Usuario}} DESDE PAÍS NO AUTORIZADO GEO-BLOQUEADO ({{País de origen}}). CUENTA MONITORIZADA." },
                { titulo: "Conexión VPN Fuera de Horario", texto: "USUARIO {{Usuario}} ESTABLECE CONEXIÓN VPN A LAS hh:mm HORAS (FUERA DE HORARIO HABITUAL). SE AÑADE A LISTA DE MONITOREO Y SE EVALÚA CONTEXTO." }
            ]
        }
    },
    "☁️ Cloud Security (AWS/Azure)": {
        "⚙️ Alertas de Infraestructura Cloud": {
            "Generales": [
                { titulo: "Creación de IAM User Anómala", texto: "DETECTADA CREACIÓN DE USUARIO IAM NO PROGRAMADA ({{Nuevo Usuario}}) POR LA ENTIDAD {{Creador}} EN LA SUSCRIPCIÓN {{Cloud ID}}. CAMBIO REVERTIDO Y REPORTADO A CLOUD ARCHITECTS." },
                { titulo: "Bucket S3 Público Detectado", texto: "ALERTA DE MISCONFIGURATION: BUCKET DE S3 {{Nombre del Bucket}} EXPUESTO A INTERNET. ACCESO PÚBLICO REVOCADO INMEDIATAMENTE MEDIANTE SCRIPT DE RESPUESTA." },
                { titulo: "Spike en Consumo de Compute (Criptominería)", texto: "DETECTADO INCREMENTO ANÓMALO DEL {{Porcentaje de subida}}% EN EL CONSUMO DE CPU DE LAS INSTANCIAS {{Recursos}}. SE SOSPECHA DE INFECCIÓN DE CRIPTOMINERÍA. INSTANCIAS SUSPENDIDAS." }
            ]
        }
    },
    "⚡ Incident Response": {
        "📈 Gestión de Tickets": {
            "Apertura y Actualización": [
                { titulo: "Apertura de Ticket General", texto: "SE APERTURA TICKET DE INCIDENCIA DE SEGURIDAD. REFERENCIA: {{ID del Ticket}}. ASIGNADO AL EQUIPO SOC L1." },
                { titulo: "Actualización de Evidencias", texto: "AÑADIDOS LOGS DEL SISTEMA Y CAPTURAS DE TRÁFICO (PCAP) AL TICKET {{ID del Ticket}} PARA ANÁLISIS." }
            ],
            "Cierres": [
                { titulo: "Cierre - Incidente Mitigado", texto: "INCIDENTE MITIGADO Y CONTENIDO. TODOS LOS SISTEMAS HAN SIDO RESTAURADOS A LA NORMALIDAD. NO SE DETECTA PÉRDIDA DE DATOS. SE PROCEDE AL CIERRE DEL TICKET {{ID del Ticket}}." },
                { titulo: "Cierre - Falso Positivo", texto: "INVESTIGACIÓN CONCLUIDA. SE TRATA DE UN FALSO POSITIVO GENERADO POR {{Motivo del FP}}. TICKET CERRADO Y REGLA DE DETECCIÓN AJUSTADA." }
            ]
        },
        "🚨 Escalado de Incidentes": {
            "Generales": [
                { titulo: "Escalado a SOC L2 (Threat Hunting)", texto: "INCIDENCIA ESCALADA A SOC NIVEL 2 PARA ANÁLISIS FORENSE AVANZADO Y THREAT HUNTING. TICKET DE REFERENCIA: {{ID del Ticket}}." },
                { titulo: "Escalado a IT Ops (Sistemas)", texto: "TICKET REASIGNADO AL EQUIPO DE OPERACIONES IT PARA REMEDIACIÓN TÉCNICA Y REINSTALACIÓN DE SOFTWARE AFECTADO EN EL HOST {{Hostname}}." },
                { titulo: "Escalado a IAM (Identidad)", texto: "SE REQUIERE SOPORTE DEL EQUIPO DE IDENTIDAD PARA REVISIÓN DE PERMISOS ANÓMALOS Y ROLES EN LA CUENTA DEL USUARIO {{Usuario}}." },
                { titulo: "Notificación Urgente al CISO (P1)", texto: "🚨 INCIDENTE CRÍTICO DE TIPO {{Tipo de Incidente}} DECLARADO. SE NOTIFICA AL CISO Y SE ACTIVA EL COMITÉ DE CRISIS (IRP) A LAS hh:mm HORAS." }
            ]
        },
        "🧠 Threat Intelligence": {
            "Generales": [
                { titulo: "Ingesta de IOCs Recibidos", texto: "SE PROCEDE A LA INGESTA EN EL SIEM Y EDR DE {{Cantidad}} INDICADORES DE COMPROMISO (IOCs) PROPORCIONADOS POR EL EQUIPO DE THREAT INTELLIGENCE VÍA MISP." },
                { titulo: "Búsqueda Retrospectiva (Retrohunt) Limpia", texto: "EJECUTADA BÚSQUEDA RETROSPECTIVA EN EL SIEM DE LOS ÚLTIMOS 30 DÍAS PARA EL IOC {{Indicador buscado}}. CERO COINCIDENCIAS ENCONTRADAS." }
            ]
        }
    },
    "📚 Base de Conocimiento": {
        "📖 Procedimientos y SLAs": {
            "General": [
                { 
                    titulo: "Consultar Matriz de Niveles de Severidad (SLA)", 
                    texto: tablaSlaHTML,
                    esInfo: true
                },
                {
                    titulo: "Consultar Matriz de Escalado Global",
                    texto: tablaEscaladoHTML,
                    esInfo: true
                },
                { 
                    titulo: "Triage Checklist Rápido", 
                    texto: "1. Identificar el host y usuario afectados.\n2. Aislar el host si hay indicadores críticos (Ransomware, C2).\n3. Extraer IP atacante y hashes maliciosos.\n4. Bloquear IOCs en Firewall/EDR.\n5. Escalar a N2 si el host es un Servidor Crítico.",
                    esInfo: true
                }
            ]
        }
    }
};