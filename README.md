# 🛡️ CGR - SOC Playbooks Manager

![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![Zero Backend](https://img.shields.io/badge/Zero_Backend-10B981?style=for-the-badge&logo=shield&logoColor=white)

**CGR (Centro de Gestión de Resoluciones)** es una herramienta táctica frontend desarrollada para optimizar el flujo de trabajo de los analistas en un **Security Operations Center (SOC)**.

## 🎯 El Problema y la Solución

En entornos de monitorización de seguridad críticos, como un iSOC, el volumen de señales y alertas es inmenso. El analista trabaja bajo una presión constante donde los **niveles de servicio (SLAs) son extremadamente exigentes**. Redactar resoluciones, partes de incidentes, escalados o comprobaciones técnicas a mano es un proceso lento, repetitivo e ineficiente que aumenta drásticamente el riesgo de errores humanos (errores tipográficos, falta de estandarización en los partes, etc.).

Como analista, decidí automatizar esta tarea para aportar valor real y agilidad a mi puesto. Desarrollé este **Portapapeles Inteligente** desde cero en JavaScript puro. Esta herramienta permite a los analistas generar respuestas corporativas impecables, parametrizadas y estandarizadas a golpe de clic, reduciendo los tiempos de cierre de ticket de forma drástica.

---

## ✨ Características Principales

* 🧠 **Variables Inteligentes y Sanitizadas:** Si un playbook requiere datos específicos (IPs, Hostnames, Horas, etc.), el sistema despliega un modal pidiendo los datos. Cuenta con validación estricta en tiempo real (ej: auto-corrección de horas, bloqueo de letras en campos numéricos como puertos o teléfonos).
* 🧰 **Checklist de Pruebas Modular:** Incorpora una "macro" especial que abre un panel dinámico para marcar OK/KO en pruebas individualizadas (CCTV, IP, RTB, GPRS), construyendo la resolución final de forma dinámica.
* 🧹 **La "Apisonadora" de Formato:** El motor convierte todo el texto final a MAYÚSCULAS PURAS para una estética corporativa impecable al pegar en el sistema de Ticketing, pero detecta y **protege acrónimos técnicos VIP** (CRA, CCTV, EDR, SIEM, IOC, MFA, Firewall) para que siempre se vean correctos.
* 📊 **Analítica de Turno Integrada (Chart.js):** Un panel que monitoriza la actividad de monitorización del analista en tiempo real (Top categorías usadas, volumen por hora). Todo se calcula y guarda localmente. **Zero Trust: No se envía ni un solo dato a servidores externos.**
* 🛠️ **Modo Edición en Vivo:** InterfazDrag&Drop para crear, borrar, editar y mover resoluciones y grupos principales al vuelo sin tocar el código fuente. Soporta importación/exportación en formato `.json`.
* 🌙 **Dark Mode Nativo:** Adaptado ergonómicamente para entornos de monitorización continua (24/7).

---

## 📸 Vistazo Rápido

### 1. El Arsenal de Playbooks (Vista Principal)
Estructura jerárquica de playbooks organizados por vectores de ataque y tecnología (Endpoint, Network, Email Security...). Un clic, y al portapapeles.
![Vista Principal](img/CGR-Main.png)

### 2. Variables Inteligentes y Sanitización
Modal de parametrización con previsualización en vivo. Sanitización estricta de formato de hora y tipo de dato (IP/Números).
![Modal Variables](img/CGR-Variables.png)

### 3. Dashboard Analítico de Actividad
Monitorización de KPIs de rendimiento personal del analista, basados puramente en LocalStorage.
![Dashboard Analítico](img/CGR-Analytics.png)

### 4. Modo Edición y Gestión Local
Controles dinámicos para personalizar, organizar y mantener la base de conocimiento localmente.
![Modo Edicion](img/CGR-EditMode.png)

---

## 🔒 Disclaimer de Confidencialidad (NDA)

**Nota Importante:** Por motivos estrictos de seguridad y cumplimiento de acuerdos de no divulgación (NDA), **toda la base de datos real, procedimientos, IPs y configuraciones del cliente han sido eliminados de este repositorio público.** Los datos que se muestran por defecto en el código y en las capturas (playbooks de Ransomware, Phishing, IPs de ejemplo) son una **simulación con datos ficticios genéricos orientados a SOC L1/L2** creada única y exclusivamente para demostrar la capacidad técnica y el funcionamiento del motor de JavaScript.

---
*Desarrollado con ❤️ por y para analistas de ciberseguridad.*