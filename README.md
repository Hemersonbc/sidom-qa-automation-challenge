# 📦 QA Automation Challenge – Playwright

## 📌 Descripción del proyecto

Este repositorio contiene la solución al examen técnico de automatización para la plataforma SIDOM. Se han automatizado flujos críticos utilizando **Playwright** con **TypeScript**, aplicando el patrón de diseño **Page Object Model (POM)**.

## 🛠️ Tecnologías y Librerías
* **Playwright Test**: Framework principal de automatización.
* **TypeScript**: Tipado estático para un código más robusto.
* **XLSX (SheetJS)**: Utilizado para la validación de integridad de reportes Excel.
* **Dotenv**: Gestión de variables de entorno (Seguridad).

---
## 🚀 Decisiones Técnicas y Notas de Implementación

### 1. Cambio de Alcance: Módulo de Documentos
Durante el desarrollo del **Caso 4 (Descargas)**, se detectaron errores de respuesta (HTTP 500/404) y fallos de carga en el módulo de *Embarques* del ambiente UAT. 
* **Decisión**: Siguiendo la flexibilidad permitida en la consigna, se procedió a realizar las validaciones de exportación en el módulo de **Documentos**.
* **Validación**: Se automatizó la búsqueda, la apertura del modal de exportación, la descarga efectiva del archivo `.xls` y la validación de sus encabezados internos.

### 2. Estrategia de esperas (No Sleeps)
Se evitaron estrictamente los `page.waitForTimeout()`. En su lugar, se implementaron:
* Esperas por estado de red.
* Validación de desaparición de loaders (`.blockUI`).
* `waitForEvent('download')` para capturar archivos de forma asíncrona.

### 3. Seguridad de Credenciales
Cumpliendo con las buenas prácticas, las credenciales **no están hardcodeadas**. 
* Se utiliza un archivo `.env` (ignorado en Git).
* Se provee un archivo `.env.example` con la estructura necesaria.
---
## ⚙️ Instalación

```bash
npm install
```

---

## 🔐 Configuración de variables de entorno

1. Crear un archivo `.env` en la raíz del proyecto
2. Usar como referencia `.env.example`

### Ejemplo:

```env
BASE_URL=https://example.com
USER_EMAIL=tu_usuario
USER_PASSWORD=tu_password
```

---

## ▶️ Ejecución de pruebas

```bash
npx playwright test
```

### Ejecutar en modo UI (opcional)

```bash
npx playwright test --ui
```

---

## 📊 Reporte de resultados

```bash
npx playwright show-report
```

---

## 🧪 Casos automatizados

Los escenarios cubiertos corresponden a:

1. **Acceso al módulo Embarques**
2. **Aplicación de filtros en módulo Embarques**
3. **Visualización de detalle de embarque**
4. **Descarga desde Embarques**
4. **Descarga desde Documentos**

---

## 🧱 Estructura del proyecto

```text
tests/          → specs (Embarques y Documentos)
pages/          → Page Object Model (EmbarquesPage, DocumentosPage, etc.)
helpers/        → dropdownHelper (lógica de filtros dinámica)
test-results/   → Almacenamiento temporal de descargas (excluido de Git)
```

---

## 🧠 Decisiones de diseño

* Implementación de **Page Object Model (POM)** para separar lógica de UI
* Centralización de filtros mediante helper dinámico
* Validaciones desacopladas en métodos específicos
* Manejo de downloads con validación de:

  * extensión
  * integridad
  * contenido
* Uso de `soft assertions` solo donde no bloquea el objetivo del test

---

## 🧹 Buenas prácticas aplicadas

* Separación clara entre **test y lógica**
* Selectores estables y legibles
* Manejo de errores explícito
* Código preparado para escalabilidad
* Archivos generados excluidos mediante `.gitignore`

---

## 📁 Notas adicionales

* Los archivos descargados se almacenan en:

```
/test-results/
```

* Estos archivos no se versionan

---

## 👨‍💻 Elaborado por:  **Hemerson Barrios**

## 🎯 Observación final

La automatización no solo valida flujos correctos, sino que también está diseñada para:

> **detectar fallos reales del sistema**, aportando valor en escenarios negativos.


