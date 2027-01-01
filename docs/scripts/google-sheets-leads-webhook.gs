/**
 * Moyeda Studio Arquitectura — Webhook CRM en Google Sheets (Google Apps Script)
 *
 * Costo: $0 USD/mes | Sin base de datos | Defensa contra Formula Injection y Spam
 *
 * Instalación en 3 minutos:
 * 1. Crea una hoja de cálculo nueva en Google Sheets llamada "Moyeda Studio - Cotizaciones".
 * 2. Menú: Extensiones -> Apps Script. Pega este archivo completo y guarda.
 * 3. Menú lateral: Configuración del proyecto (engrane) -> Propiedades de la secuencia de comandos:
 *    Agrega la propiedad:
 *      - Clave: LEADS_WEBHOOK_SECRET
 *      - Valor: <genera un secreto aleatorio largo de 32+ caracteres>
 * 4. Botón "Implementar" -> "Nueva implementación" -> Tipo: "Aplicación web":
 *    - Ejecutar como: Yo (tu cuenta)
 *    - Quién tiene acceso: Cualquier usuario (el endpoint exige LEADS_WEBHOOK_SECRET)
 * 5. Copia la URL terminada en `/exec` y colócala en LEADS_WEBHOOK_URL (y el secreto en
 *    LEADS_WEBHOOK_SECRET en .env.local o GCP Secret Manager).
 */

const SHEET_NAME = "Cotizaciones";

const HEADERS = [
  "Fecha (MX)",
  "Request ID",
  "Estado",
  "Nombre",
  "Teléfono",
  "Correo",
  "Servicio",
  "Zona",
  "Superficie (m²)",
  "Acabado",
  "Rango Estimado",
  "Mensaje",
  "Idioma",
];

/**
 * Neutraliza Spreadsheet Formula Injection (=, +, -, @, tab, CR/LF)
 * prefijando apóstrofe para forzar texto plano literal en Google Sheets.
 */
function safeCell(value) {
  const str = String(value ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
  if (!str) return "";
  if (/^[=+\-@\t\r\n]/.test(str)) {
    return "'" + str;
  }
  return str.slice(0, 1500);
}

function getOrCreateSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
    const headerRange = sheet.getRange(1, 1, 1, HEADERS.length);
    headerRange.setFontWeight("bold");
    headerRange.setBackground("#141414");
    headerRange.setFontColor("#FDFBF8");
  }
  return sheet;
}

function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const expectedSecret =
      PropertiesService.getScriptProperties().getProperty("LEADS_WEBHOOK_SECRET") || "";
    if (!expectedSecret || expectedSecret.length < 16) {
      return jsonResponse({ ok: false, error: "Webhook secret not configured" });
    }

    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({ ok: false, error: "Empty body" });
    }

    const body = JSON.parse(e.postData.contents);
    if (!body || typeof body !== "object" || body.secret !== expectedSecret) {
      return jsonResponse({ ok: false, error: "Unauthorized" });
    }

    const lead = body.lead;
    if (!lead || typeof lead !== "object") {
      return jsonResponse({ ok: false, error: "Missing lead object" });
    }

    lock.waitLock(5000);
    const sheet = getOrCreateSheet();

    const timestampMx = Utilities.formatDate(
      new Date(),
      "America/Monterrey",
      "yyyy-MM-dd HH:mm:ss"
    );

    sheet.appendRow([
      timestampMx,
      safeCell(lead.requestId),
      "Nuevo",
      safeCell(lead.name),
      safeCell(lead.phone),
      safeCell(lead.email),
      safeCell(lead.service),
      safeCell(lead.zone),
      lead.areaM2 ? Number(lead.areaM2) : "",
      safeCell(lead.finish || "N/A"),
      safeCell(lead.estimatedRange || "N/A"),
      safeCell(lead.message),
      safeCell(lead.locale || "es"),
    ]);

    return jsonResponse({ ok: true, row: sheet.getLastRow() });
  } catch (err) {
    return jsonResponse({ ok: false, error: "Internal error" });
  } finally {
    try {
      lock.releaseLock();
    } catch (_) {
      // Ignore if lock was not acquired
    }
  }
}
