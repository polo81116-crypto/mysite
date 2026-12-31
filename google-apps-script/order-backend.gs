/**
 * Google Apps Script order backend for the coffee shop frontend.
 *
 * Setup:
 * 1. Create a Google Sheet.
 * 2. Paste this file into Apps Script.
 * 3. Run setupProperties() once.
 * 4. Deploy as Web app:
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Paste the deployed /exec URL into orderApiUrl in src/App.jsx.
 */

const CONFIG = {
  SPREADSHEET_ID: "1H_hP3TLB4PQb2rVRD-iqn71z7-sPc0pOgtttX4r39v4",
  SPREADSHEET_NAME: "\u5b98\u7db2\u4e0b\u55ae\u8cc7\u6599",
  ORDERS_SHEET_NAME: "\u5b98\u7db2\u4e0b\u55ae\u8cc7\u6599",
  LEGACY_ORDERS_SHEET_NAME: "Orders",
  PRINT_SHEET_NAME: "\u51fa\u8ca8\u55ae\u5217\u5370",
  SHIPMENT_SORT_SHEET_NAME: "\u51fa\u8ca8\u5206\u985e\u7e3d\u8868",
  TODAY_SHIPMENTS_SHEET_NAME: "\u4eca\u65e5\u5f85\u51fa\u8ca8",
  SALES_RANKING_SHEET_NAME: "\u5546\u54c1\u92b7\u552e\u6392\u540d",
  MONTHLY_SALES_SHEET_NAME: "\u6708\u92b7\u660e\u7d30",
  MYSHIP_SHEET_NAME: "\u8a02\u55ae\u532f\u5165",
  LOGS_SHEET_NAME: "ErrorLogs",
  ADMIN_EMAIL: "CAOBANCOFFEE@GMAIL.COM",
};

// Electronic-invoice preparation. Keep disabled until the merchant has an
// approved provider account and API credentials. Credentials belong only in
// Apps Script properties, never in this source file or the website.
const E_INVOICE = {
  ENABLED_PROPERTY: "E_INVOICE_ENABLED",
  PROVIDER_PROPERTY: "E_INVOICE_PROVIDER",
  API_URL_PROPERTY: "E_INVOICE_API_URL",
  MERCHANT_ID_PROPERTY: "E_INVOICE_MERCHANT_ID",
  API_KEY_PROPERTY: "E_INVOICE_API_KEY",
};

const ORDER_HEADERS = [
  "\u8a02\u55ae\u7de8\u865f",
  "\u5efa\u7acb\u6642\u9593",
  "\u6536\u4ef6\u4eba\u59d3\u540d",
  "\u6536\u4ef6\u4eba\u624b\u6a5f",
  "\u96fb\u5b50\u90f5\u4ef6",
  "\u8d85\u5546\u9580\u5e02",
  "\u9580\u5e02\u5e97\u865f",
  "\u9580\u5e02\u540d\u7a31",
  "\u9580\u5e02\u5730\u5740",
  "\u5546\u54c1\u660e\u7d30",
  "\u5546\u54c1\u6458\u8981",
  "\u5c0f\u8a08",
  "\u6298\u6263",
  "\u904b\u8cbb",
  "\u7e3d\u91d1\u984d",
  "\u7d71\u4e00\u7de8\u865f",
  "\u516c\u53f8\u62ac\u982d",
  "\u793e\u7fa4\u5e33\u865f",
  "\u8a02\u55ae\u5099\u8a3b",
  "\u8ce3\u8ca8\u4fbf\u6536\u4ef6\u4eba",
  "\u8ce3\u8ca8\u4fbf\u624b\u6a5f",
  "\u8ce3\u8ca8\u4fbf\u9580\u5e02\u4ee3\u865f",
  "\u8ce3\u8ca8\u4fbf\u9580\u5e02\u540d\u7a31",
  "\u8ce3\u8ca8\u4fbf\u9580\u5e02\u5730\u5740",
  "\u8ce3\u8ca8\u4fbf\u5099\u8a3b",
  "\u8ce3\u8ca8\u4fbf\u532f\u51fa\u6642\u9593",
  "\u539f\u59cb\u8cc7\u6599",
  "\u662f\u5426\u5df2\u51fa\u8ca8",
  "\u8ce3\u8ca8\u4fbf\u532f\u51fa\u72c0\u614b",
  "\u914d\u9001\u65b9\u5f0f",
  "\u6536\u4ef6\u5730\u5740",
  "\u7269\u6d41\u5206\u985e",
  "7-11 \u53d6\u4ef6\u8cc7\u6599",
  "\u5168\u5bb6\u53d6\u4ef6\u8cc7\u6599",
  "\u9806\u8c50\u6536\u4ef6\u8cc7\u6599",
  "\u767c\u7968\u865f\u78bc",
  "\u96fb\u5b50\u767c\u7968\u72c0\u614b",
  "\u96fb\u5b50\u767c\u7968\u670d\u52d9\u5546",
  "\u767c\u7968\u985e\u578b",
  "\u8f09\u5177\u985e\u578b",
  "\u8f09\u5177\u865f\u78bc",
  "\u767c\u7968\u958b\u7acb\u6642\u9593",
  "\u767c\u7968\u932f\u8aa4\u8a0a\u606f",
];

const ORDER_COLUMN = {
  ORDER_ID: "\u8a02\u55ae\u7de8\u865f",
  CREATED_AT: "\u5efa\u7acb\u6642\u9593",
  RAW_PAYLOAD: "\u539f\u59cb\u8cc7\u6599",
  SHIPPED: "\u662f\u5426\u5df2\u51fa\u8ca8",
  MYSHIP_EXPORTED_AT: "\u8ce3\u8ca8\u4fbf\u532f\u51fa\u6642\u9593",
  MYSHIP_EXPORT_STATUS: "\u8ce3\u8ca8\u4fbf\u532f\u51fa\u72c0\u614b",
  SHIPMENT_CATEGORY: "\u7269\u6d41\u5206\u985e",
  INVOICE_NUMBER: "\u767c\u7968\u865f\u78bc",
  E_INVOICE_STATUS: "\u96fb\u5b50\u767c\u7968\u72c0\u614b",
  E_INVOICE_CARRIER: "\u8f09\u5177\u865f\u78bc",
};

// Server-side price authority. Keep this in sync with the published product catalog.
const ORDER_PRICE_CATALOG = {
  "formula-blend-series-copy": { name: "炎之家配方", options: { "【中深】炎之家配方": 520 } },
  "shopee-medium-dark-1lb": { name: "中深焙推薦 一磅裝", options: { "【中深】巴西 摩羯座 甜濃縮": 400, "【中深】經典 黃金曼巴": 400, "【中深】衣索 耶加雪菲 水洗": 430, "【中深】肯亞 精選 AA 水洗": 430, "【中深】哥倫比亞 梅德琳": 390, "【中深】薩爾瓦多 巧克情深": 400, "【中深】薩爾瓦多 晨光餘暉": 490, "【中深】巴西 喜拉朵": 350, "【中深】瓜地馬拉 微微特南果": 350, "【中深】衣索 耶加雪菲 日曬": 450, "【中深】印尼 曼特寧": 430, "【中深】尼加 溫和風情 SHG": 380 } },
  "shopee-medium-dark-half-lb": { name: "中深焙推薦 半磅裝", options: { "【中深】巴西 摩羯座 甜濃縮": 215, "【中深】經典 黃金曼巴": 215, "【中深】衣索 耶加雪菲 水洗": 230, "【中深】肯亞 精選 AA 水洗": 230, "【中深】哥倫比亞 梅德琳": 210, "【中深】薩爾瓦多 巧克情深": 215, "【中深】薩爾瓦多 晨光餘暉": 260, "【中深】巴西 喜拉朵": 190, "【中深】瓜地馬拉 微微特南果": 190, "【中深】衣索 耶加雪菲 日曬": 240, "【中深】印尼 曼特寧": 230, "【中深】尼加 溫和風情 SHG": 205 } },
  "formula-blend-series": { name: "配方豆專區", options: { "【深】經典典藏配方": 350, "【中深】堅果小子配方": 400, "【中深】太妃糖姬配方": 450, "【中】冠軍精選配方": 500 } },
  "formula-blend-series-half": { name: "配方豆專區 227g", options: { "【深】經典典藏配方": 190, "【中深】堅果小子配方": 215, "【中深】太妃糖姬配方": 240, "【中】冠軍精選配方": 265 } },
  "golden-mandheling-drip": { name: "黃金曼巴 濾掛咖啡", options: { "單包": 15 } },
  "blue-mountain-flavor-drip": { name: "藍山風味 濾掛咖啡", options: { "單包": 18 } },
  "yirgacheffe-washed-drip": { name: "耶加雪菲 水洗 濾掛咖啡", options: { "單包": 25 } },
};

const SHIPPED_STATUS_OPTIONS = ["\u672a\u51fa\u8ca8", "\u5df2\u51fa\u8ca8"];

const SHIPMENT_SORT_HEADERS = [
  "7-11 \u8ce3\u8ca8\u4fbf",
  "\u5168\u5bb6\u5e97\u5230\u5e97",
  "\u9806\u8c50\u5feb\u905e",
  "\u51fa\u8ca8\u8655\u7406",
  "\u8a02\u55ae\u7de8\u865f",
  "\u5efa\u7acb\u6642\u9593",
  "\u6536\u4ef6\u4eba\u59d3\u540d",
  "\u6536\u4ef6\u4eba\u624b\u6a5f",
  "\u9580\u5e02\u6216\u5730\u5740",
  "\u9580\u5e02\u5e97\u865f",
  "\u5546\u54c1\u6458\u8981",
  "\u7e3d\u91d1\u984d",
  "\u904b\u8cbb",
  "\u662f\u5426\u5df2\u51fa\u8ca8",
  "\u532f\u51fa\u6216\u8655\u7406\u72c0\u614b",
  "\u8a02\u55ae\u5099\u8a3b",
  "\u5176\u4ed6\u8cc7\u8a0a",
];

const TODAY_SHIPMENTS_HEADERS = [
  "\u51fa\u8ca8\u65e5\u671f",
  "\u7269\u6d41\u65b9\u5f0f",
  "\u8a02\u55ae\u7de8\u865f",
  "\u5efa\u7acb\u6642\u9593",
  "\u6536\u4ef6\u4eba",
  "\u624b\u6a5f",
  "\u9580\u5e02\u6216\u5730\u5740",
  "\u5546\u54c1\u6458\u8981",
  "\u7e3d\u91d1\u984d",
  "\u8a02\u55ae\u5099\u8a3b",
  "\u532f\u51fa\u6216\u8655\u7406\u72c0\u614b",
  "\u8a02\u55ae\u985e\u578b",
];

const MYSHIP_HEADERS = [
  "\uff0a\u53d6\u4ef6\u4eba\u59d3\u540d",
  "\uff0a\u53d6\u4ef6\u4eba\u624b\u6a5f",
  "\uff0a\u53d6\u4ef6\u9580\u5e02",
  "* \u6eab\u5c64",
  "\uff0a\u5546\u54c1",
  "\uff0a\u8a02\u55ae\u91d1\u984d",
  "\uff0a\u904b\u8cbb\u91d1\u984d",
  "\u8cb7\u5bb6\u4e0b\u8a02\u65e5\u671f",
  "\u5546\u54c1\u5099\u8a3b",
  "\u5176\u4ed6\u8cc7\u8a0a(FB/LINE/IG\u5e33\u865f)",
];

const PRINT_HEADERS = [
  "\u8a02\u55ae\u7de8\u865f",
  "\u5efa\u7acb\u6642\u9593",
  "\u6536\u4ef6\u4eba\u59d3\u540d",
  "\u6536\u4ef6\u4eba\u624b\u6a5f",
  "\u8d85\u5546\u9580\u5e02",
  "\u5546\u54c1\u660e\u7d30",
  "\u5c0f\u8a08",
  "\u6298\u6263",
  "\u904b\u8cbb",
  "\u7e3d\u91d1\u984d",
  "\u8a02\u55ae\u5099\u8a3b",
  "\u662f\u5426\u5df2\u51fa\u8ca8",
  "\u8ce3\u8ca8\u4fbf\u532f\u51fa\u6642\u9593",
];

const SALES_RANKING_HEADERS = [
  "\u6392\u540d",
  "\u5546\u54c1\u540d\u7a31",
  "\u898f\u683c",
  "\u78e8\u7c89",
  "\u7d2f\u8a08\u6578\u91cf",
  "\u7d2f\u8a08\u92b7\u552e\u984d",
  "\u8a02\u55ae\u7b46\u6578",
];

const MONTHLY_SALES_HEADERS = [
  "\u6708\u4efd",
  "\u5546\u54c1\u540d\u7a31",
  "\u898f\u683c",
  "\u78e8\u7c89",
  "\u6578\u91cf",
  "\u92b7\u552e\u984d",
];

function setupProperties() {
  const properties = PropertiesService.getScriptProperties();
  properties.setProperties({
    SPREADSHEET_ID: CONFIG.SPREADSHEET_ID,
    ADMIN_EMAIL: CONFIG.ADMIN_EMAIL,
  });
  const invoiceDefaults = {
    E_INVOICE_ENABLED: "false",
    E_INVOICE_PROVIDER: "",
    E_INVOICE_API_URL: "",
    E_INVOICE_MERCHANT_ID: "",
  };
  Object.keys(invoiceDefaults).forEach((key) => {
    if (properties.getProperty(key) === null) properties.setProperty(key, invoiceDefaults[key]);
  });
}

function getElectronicInvoiceRecord(payload = {}) {
  const type = cleanText(payload.invoiceType);
  const labels = { mobile: "手機條碼載具", paper: "紙本隨貨附上", company: "公司戶發票" };
  if (type && !Object.prototype.hasOwnProperty.call(labels, type)) throw new Error("發票方式錯誤");
  const code = cleanText(payload.carrierNumber).toUpperCase();
  if (type === "mobile" ? !/^\/[A-Z0-9.+-]{7}$/.test(code) : !!code) throw new Error("載具資料錯誤");
  if (type === "company" && (!/^\d{8}$/.test(cleanText(payload.taxId)) || !cleanText(payload.companyTitle))) throw new Error("公司資料不完整");
  if (type && type !== "company" && (payload.taxId || payload.companyTitle)) throw new Error("發票資料衝突");
  const properties = PropertiesService.getScriptProperties();
  const enabled = properties.getProperty(E_INVOICE.ENABLED_PROPERTY) === "true";
  const provider = cleanText(properties.getProperty(E_INVOICE.PROVIDER_PROPERTY));
  return {
    status: enabled || type ? "待開立" : "功能已隱藏（待啟用）",
    provider,
    invoiceType: labels[type] || "",
    carrierType: type === "mobile" ? "手機條碼" : "",
    carrierNumber: code,
    issuedAt: "",
    errorMessage: "",
  };
}

// Run only after the provider connection has been configured and tested.
function setElectronicInvoiceEnabled(enabled) {
  PropertiesService.getScriptProperties().setProperty(
    E_INVOICE.ENABLED_PROPERTY,
    enabled ? "true" : "false"
  );
}

function doGet() {
  return jsonResponse({
    ok: true,
    service: "order-backend",
    message: "Order backend is running.",
  });
}

function doPost(e) {
  const lock = LockService.getScriptLock();

  try {
    lock.waitLock(10000);

    const payload = parsePayload(e);
    validatePayload(payload);
    recalculateOrderTotals(payload);
    enforceOrderRateLimit(payload);

    const orderId = createOrderId();
    const createdAt = Utilities.formatDate(new Date(), "Asia/Taipei", "yyyy/MM/dd HH:mm:ss");

    const spreadsheet = getSpreadsheet();
    const sheet = getOrdersSheet(spreadsheet);
    const orderRow = buildOrderRow(orderId, createdAt, payload);
    appendTextRow(sheet, orderRow, ORDER_HEADERS.length);
    const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    const shippedIndex = ensureOrderColumn(sheet, headers, ORDER_COLUMN.SHIPPED);
    const exportedAtIndex = ensureOrderColumn(sheet, headers, ORDER_COLUMN.MYSHIP_EXPORTED_AT);
    const exportStatusIndex = ensureOrderColumn(sheet, headers, ORDER_COLUMN.MYSHIP_EXPORT_STATUS);
    let exportedAt = "";
    if (isStorePickupPayload(payload)) {
      appendMyShipImportRow(orderId, createdAt, payload);
      exportedAt = markOrderMyShipExported(sheet, sheet.getLastRow(), shippedIndex, exportedAtIndex, exportStatusIndex);
    } else {
      sheet.getRange(sheet.getLastRow(), shippedIndex + 1).setValue("\u672a\u51fa\u8ca8");
      sheet.getRange(sheet.getLastRow(), exportedAtIndex + 1).clearContent();
      sheet.getRange(sheet.getLastRow(), exportStatusIndex + 1).setValue(isSelfPickup(payload) ? "待約自取" : "\u9806\u8c50\u5feb\u905e");
    }
    appendShipmentPrintRow(orderId, createdAt, payload, "\u672a\u51fa\u8ca8", exportedAt);
    appendShipmentSortRow(orderId, createdAt, payload, "\u672a\u51fa\u8ca8", exportedAt ? "\u5df2\u532f\u51fa" : "\u5f85\u8655\u7406");
    refreshTodayPendingShipments();
    applyOrderSheetFormatting(sheet);
    try {
      refreshSalesReports();
    } catch (reportError) {
      logError(reportError, e);
    }
    refreshShipmentSheetsNewestFirst();

    sendOrderEmails(orderId, createdAt, payload);

    return jsonResponse({
      ok: true,
      orderId,
      message: "Order received.",
    });
  } catch (error) {
    logError(error, e);

    return jsonResponse({
      ok: false,
      message: error.message || String(error),
    });
  } finally {
    try {
      lock.releaseLock();
    } catch (error) {
      // The lock may not have been acquired if Apps Script failed early.
    }
  }
}

function parsePayload(e) {
  if (!e) {
    throw new Error("Missing request event.");
  }

  if (e.parameter && e.parameter.payload) {
    return normalizeOrderPayload(JSON.parse(e.parameter.payload));
  }

  if (e.parameter && Object.keys(e.parameter).length > 0) {
    return normalizeOrderPayload(e.parameter);
  }

  if (e.postData && e.postData.contents) {
    const contents = e.postData.contents;

    try {
      return normalizeOrderPayload(JSON.parse(contents));
    } catch (error) {
      const params = parseFormEncoded(contents);
      if (params.payload) {
        return normalizeOrderPayload(JSON.parse(params.payload));
      }
      if (Object.keys(params).length > 0) {
        return normalizeOrderPayload(params);
      }
    }
  }

  throw new Error("Missing payload.");
}

function parseFormEncoded(contents) {
  return contents.split("&").reduce((params, pair) => {
    const parts = pair.split("=");
    const key = decodeURIComponent((parts[0] || "").replace(/\+/g, " "));
    const value = decodeURIComponent((parts.slice(1).join("=") || "").replace(/\+/g, " "));

    if (key) {
      params[key] = value;
    }

    return params;
  }, {});
}

function normalizeOrderPayload(payload) {
  if (!payload || typeof payload !== "object") {
    return payload;
  }

  const normalized = Object.assign({}, payload);
  const fieldMap = {
    orderTime: ["\u8cb7\u5bb6\u4e0b\u8a02\u65e5\u671f", "\u6642\u9593\u6233\u8a18"],
    recipient: ["\u53d6\u4ef6\u4eba\u59d3\u540d", "\u6536\u4ef6\u4eba\u59d3\u540d", "\u6536\u4ef6\u4eba"],
    phone: ["\u53d6\u4ef6\u4eba\u624b\u6a5f", "\u6536\u4ef6\u4eba\u624b\u6a5f", "\u624b\u6a5f", "\u624b\u6a5f\u865f\u78bc"],
    email: ["\u96fb\u5b50\u90f5\u4ef6\u5730\u5740", "Email", "email"],
    shippingMethod: ["\u914d\u9001\u65b9\u5f0f", "\u53d6\u8ca8\u65b9\u5f0f"],
    pickupMethod: ["\u53d6\u8ca8\u65b9\u5f0f", "\u914d\u9001\u65b9\u5f0f"],
    pickupStore: ["\u53d6\u4ef6\u9580\u5e02", "\u8d85\u5546\u9580\u5e02", "\u5df2\u9078\u9580\u5e02"],
    deliveryAddress: ["\u6536\u4ef6\u5730\u5740"],
    taxId: ["\u7d71\u4e00\u7de8\u865f"],
    companyTitle: ["\u516c\u53f8\u62ac\u982d"],
    note: ["\u5099\u8a3b", "\u8a02\u55ae\u5099\u8a3b"],
    items: ["\u5546\u54c1", "\u5546\u54c1\u660e\u7d30"],
    itemSummary: ["\u5546\u54c1\u6458\u8981", "\u5546\u54c1"],
    shippingFee: ["\u904b\u8cbb\u91d1\u984d", "\u904b\u8cbb", "\u914d\u9001\u904b\u8cbb"],
    total: ["\u8a02\u55ae\u91d1\u984d", "\u7e3d\u91d1\u984d"],
    totalNumber: ["\u8a02\u55ae\u91d1\u984d", "\u7e3d\u91d1\u984d"],
    myshipRemark: ["\u5546\u54c1\u5099\u8a3b", "\u5099\u8a3b"],
    socialAccount: ["\u5176\u4ed6\u8cc7\u8a0a(FB/LINE/IG\u5e33\u865f)", "\u5176\u4ed6\u8cc7\u8a0a"],
  };

  Object.keys(fieldMap).forEach((targetKey) => {
    if (cleanText(normalized[targetKey])) return;

    const sourceKey = fieldMap[targetKey].find((key) => cleanText(payload[key]));
    if (sourceKey) {
      normalized[targetKey] = payload[sourceKey];
    }
  });

  if (!cleanText(normalized.shippingMethod) && cleanText(normalized.pickupMethod)) {
    normalized.shippingMethod = normalized.pickupMethod;
  }
  if (!cleanText(normalized.pickupMethod) && cleanText(normalized.shippingMethod)) {
    normalized.pickupMethod = normalized.shippingMethod;
  }
  if (!cleanText(normalized.itemSummary) && cleanText(normalized.items)) {
    normalized.itemSummary = normalized.items;
  }
  if (!cleanText(normalized.myshipRemark)) {
    normalized.myshipRemark = cleanText(normalized.itemSummary || normalized.items || normalized.note);
  }

  const store = parseStoreParts(normalized.pickupStore);
  if (!cleanText(normalized.storeName) && store.storeName) {
    normalized.storeName = store.storeName;
  }
  if (!cleanText(normalized.storeId) && store.storeId) {
    normalized.storeId = store.storeId;
  }
  if (!cleanText(normalized.storeAddress) && store.storeAddress) {
    normalized.storeAddress = store.storeAddress;
  }
  if (!cleanText(normalized.myshipRecipientName) && cleanText(normalized.recipient)) {
    normalized.myshipRecipientName = normalized.recipient;
  }
  if (!cleanText(normalized.myshipRecipientPhone) && cleanText(normalized.phone)) {
    normalized.myshipRecipientPhone = normalized.phone;
  }
  if (!cleanText(normalized.myshipStoreId) && cleanText(normalized.storeId)) {
    normalized.myshipStoreId = normalized.storeId;
  }
  if (!cleanText(normalized.myshipStoreName) && cleanText(normalized.storeName)) {
    normalized.myshipStoreName = normalized.storeName;
  }
  if (!cleanText(normalized.myshipStoreAddress) && cleanText(normalized.storeAddress)) {
    normalized.myshipStoreAddress = normalized.storeAddress;
  }

  return normalized;
}

function parseStoreParts(value) {
  const parts = cleanText(value).split(/\||\uFF5C/).map((part) => part.trim()).filter(Boolean);
  const storeId = parts.find((part) => /^\d{6}$/.test(part)) || "";
  const addressPattern = /[\u7e23\u5e02\u9109\u93ae\u5340\u8def\u8857\u5df7\u865f]/;
  const storeName = parts.find((part) => part !== storeId && !addressPattern.test(part)) || parts[0] || "";
  const storeAddress = parts.find((part) => addressPattern.test(part)) || "";

  return { storeName, storeId, storeAddress };
}

function validatePayload(payload) {
  if (!payload || typeof payload !== "object") {
    throw new Error("Payload must be an object.");
  }

  const requiredFields = [
    ["recipient", "recipient"],
    ["phone", "phone"],
    ["email", "email"],
    ["items", "items"],
  ];
  if (isStorePickupPayload(payload)) {
    requiredFields.push(["pickupStore", "pickupStore"]);
  } else if (isSelfPickup(payload)) {
    if (!["取貨時付款", "先轉帳"].includes(payload.pickupPayment)) throw new Error("自取付款方式錯誤");
  } else {
    requiredFields.push(["deliveryAddress", "deliveryAddress"]);
  }

  const missingFields = requiredFields
    .filter(([key]) => !String(payload[key] || "").trim())
    .map(([, label]) => label);

  if (missingFields.length > 0) {
    throw new Error("Missing required fields: " + missingFields.join(", "));
  }

  if (isSevenElevenPayload(payload) && !/^\d{6}$/.test(getStoreId(payload))) {
    throw new Error("Missing valid 7-ELEVEN store id.");
  }

  if (!/^\S+@\S+\.\S+$/.test(cleanText(payload.email))) {
    throw new Error("Invalid email address.");
  }

  if (!Array.isArray(payload.lineItems) || payload.lineItems.length === 0 || payload.lineItems.length > 20) {
    throw new Error("Invalid order line items.");
  }

  payload.lineItems.forEach((item) => {
    const quantity = parseInt(item && item.quantity, 10);
    if (!item || !cleanText(item.productId) || !cleanText(item.packageLabel) || !Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
      throw new Error("Invalid order item.");
    }
  });
}

function enforceOrderRateLimit(payload) {
  const cache = CacheService.getScriptCache();
  const globalKey = "order-rate-global";
  const globalCount = Number(cache.get(globalKey) || "0");
  if (globalCount >= 20) {
    throw new Error("Order service is busy. Please try again later.");
  }
  cache.put(globalKey, String(globalCount + 1), 600);

  const fingerprint = Utilities.base64EncodeWebSafe(cleanText(payload.email).toLowerCase() + "|" + normalizePhone(payload.phone));
  const customerKey = "order-rate-customer-" + fingerprint;
  const customerCount = Number(cache.get(customerKey) || "0");
  if (customerCount >= 3) {
    throw new Error("Too many orders from this contact. Please try again later.");
  }
  cache.put(customerKey, String(customerCount + 1), 3600);
}

function recalculateOrderTotals(payload) {
  const trustedItems = payload.lineItems.map((item) => {
    const catalog = ORDER_PRICE_CATALOG[cleanText(item.productId)];
    const packageLabel = cleanText(item.packageLabel);
    const quantity = parseInt(item.quantity, 10);
    const unitPrice = catalog && catalog.options[packageLabel];
    if (!catalog || !Number.isFinite(unitPrice)) throw new Error("Product or price is no longer available.");
    return { productId: cleanText(item.productId), name: catalog.name, packageLabel, grindLabel: cleanText(item.grindLabel) || "不需研磨", quantity, unitPrice, lineTotal: unitPrice * quantity, excludeGlobalDiscount: Boolean(catalog.excludeGlobalDiscount) };
  });
  const subtotal = trustedItems.reduce((sum, item) => sum + item.lineTotal, 0);
  const discount = Math.round(trustedItems.filter((item) => !item.excludeGlobalDiscount).reduce((sum, item) => sum + item.lineTotal, 0) * 0.15);
  const discountedSubtotal = subtotal - discount;
  const method = cleanText(payload.shippingMethod || payload.pickupMethod);
  const baseShipping = isSelfPickup(payload) ? 0 : method.indexOf("7-11") !== -1 ? 38 : method.indexOf("全家") !== -1 ? 65 : 120;
  const shippingFee = discountedSubtotal >= 1000 ? 0 : baseShipping;
  const total = discountedSubtotal + shippingFee;
  if (total < 100) throw new Error("Order total does not meet the minimum amount.");
  payload.lineItems = trustedItems;
  payload.items = trustedItems.map((item) => item.name + "｜" + item.packageLabel + "｜" + item.grindLabel + "｜" + item.quantity + "件｜單價$" + item.unitPrice + "｜小計$" + item.lineTotal).join("\n");
  payload.itemSummary = trustedItems.map((item) => item.name + " " + item.packageLabel + " " + item.grindLabel + " x" + item.quantity).join("；");
  payload.subtotal = subtotal;
  payload.discount = discount;
  payload.shippingFee = shippingFee;
  payload.total = total;
  payload.totalNumber = total;
}

function buildOrderRow(orderId, createdAt, payload) {
  const electronicInvoice = getElectronicInvoiceRecord(payload);
  return [
    orderId,
    createdAt,
    cleanText(payload.recipient),
    cleanText(payload.phone),
    cleanText(payload.email),
    cleanText(payload.pickupStore),
    cleanText(payload.storeId),
    cleanText(payload.storeName),
    cleanText(payload.storeAddress),
    cleanText(payload.items),
    cleanText(payload.itemSummary),
    cleanText(payload.subtotal),
    cleanText(payload.discount),
    cleanText(payload.shippingFee),
    cleanText(payload.total || payload.totalNumber),
    cleanText(payload.taxId),
    cleanText(payload.companyTitle),
    cleanText(payload.socialAccount),
    cleanText(payload.note),
    cleanText(payload.myshipRecipientName || payload.recipient),
    cleanText(payload.myshipRecipientPhone || payload.phone),
    cleanText(payload.myshipStoreId || payload.storeId),
    cleanText(payload.myshipStoreName || payload.storeName),
    cleanText(payload.myshipStoreAddress || payload.storeAddress),
    cleanText(payload.myshipRemark),
    "",
    JSON.stringify(payload),
    "\u672a\u51fa\u8ca8",
    "\u672a\u532f\u51fa",
    cleanText(payload.shippingMethod || payload.pickupMethod),
    cleanText(payload.deliveryAddress),
    ...buildOrderShipmentLookupColumns(payload),
    "",
    electronicInvoice.status,
    electronicInvoice.provider,
    electronicInvoice.invoiceType,
    electronicInvoice.carrierType,
    electronicInvoice.carrierNumber,
    electronicInvoice.issuedAt,
    electronicInvoice.errorMessage,
  ];
}

function buildShipmentPrintRow(orderId, createdAt, payload, shippedStatus, exportedAt) {
  return [
    cleanText(orderId),
    cleanText(createdAt),
    cleanText(payload.recipient),
    cleanText(payload.phone),
    cleanText(payload.pickupStore),
    cleanText(payload.items),
    cleanText(payload.subtotal),
    cleanText(payload.discount),
    cleanText(payload.shippingFee),
    cleanText(payload.total || payload.totalNumber),
    cleanText(payload.note),
    cleanText(shippedStatus || "\u672a\u51fa\u8ca8"),
    cleanText(exportedAt),
  ];
}

function buildShipmentSortRow(orderId, createdAt, payload, shippedStatus, processStatus) {
  return [
    ...buildShipmentMethodColumns(payload),
    getShipmentActionLabel(payload),
    cleanText(orderId),
    cleanText(createdAt),
    cleanText(payload.recipient),
    cleanText(payload.phone),
    getShipmentDestination(payload),
    getStoreId(payload),
    cleanText(payload.itemSummary || payload.items),
    cleanText(payload.total || payload.totalNumber),
    cleanText(payload.shippingFee),
    cleanText(shippedStatus || "\u672a\u51fa\u8ca8"),
    cleanText(processStatus || getDefaultShipmentProcessStatus(payload)),
    cleanText(payload.note),
    cleanText(payload.socialAccount),
  ];
}

function buildOrderShipmentLookupColumns(payload) {
  const carrier = getShipmentCarrier(payload);
  const destination = getShipmentDestination(payload);
  const storeId = getStoreId(payload);
  const storeInfo = [destination, storeId].filter(Boolean).join(" / ");

  return [
    carrier,
    carrier === "7-11" ? storeInfo : "",
    carrier === "\u5168\u5bb6" ? storeInfo : "",
    carrier === "\u9806\u8c50" ? destination : "",
  ];
}

function appendMyShipImportRow(orderId, createdAt, payload) {
  const sheet = getOrCreateSheet(getSpreadsheet(), CONFIG.MYSHIP_SHEET_NAME, MYSHIP_HEADERS);
  prepareMyShipSheet(sheet);

  const rowNumber = sheet.getLastRow() + 1;
  appendTextRow(sheet, buildMyShipImportRow(orderId, createdAt, payload), MYSHIP_HEADERS.length);
  sheet.getRange(rowNumber, 11).setValue(formatMyShipSortDate(createdAt));
  // A cell note does not affect the MyShip import columns, but allows safe later deletion.
  sheet.getRange(rowNumber, 1).setNote("orderId:" + cleanText(orderId));
  organizeMyShipImportSheet(sheet);
}

function appendShipmentPrintRow(orderId, createdAt, payload, shippedStatus, exportedAt) {
  const sheet = getOrCreateSheet(getSpreadsheet(), CONFIG.PRINT_SHEET_NAME, PRINT_HEADERS);
  prepareShipmentPrintSheet(sheet);
  const rowNumber = sheet.getLastRow() + 1;
  appendTextRow(sheet, buildShipmentPrintRow(orderId, createdAt, payload, shippedStatus, exportedAt), PRINT_HEADERS.length);
  sheet.getRange(rowNumber, 1, 1, PRINT_HEADERS.length).setWrap(true);
}

function appendShipmentSortRow(orderId, createdAt, payload, shippedStatus, processStatus) {
  const sheet = getOrCreateSheet(getSpreadsheet(), CONFIG.SHIPMENT_SORT_SHEET_NAME, SHIPMENT_SORT_HEADERS);
  prepareShipmentSortSheet(sheet);
  const rowNumber = sheet.getLastRow() + 1;
  appendTextRow(sheet, buildShipmentSortRow(orderId, createdAt, payload, shippedStatus, processStatus), SHIPMENT_SORT_HEADERS.length);
  applyShipmentRowStyle(sheet, rowNumber, getShipmentCategory(payload));
}

function rebuildShipmentPrintSheet() {
  const spreadsheet = getSpreadsheet();
  const ordersSheet = getOrdersSheet(spreadsheet);

  if (!ordersSheet || ordersSheet.getLastRow() < 2) {
    const emptySheet = getOrCreateSheet(spreadsheet, CONFIG.PRINT_SHEET_NAME, PRINT_HEADERS);
    emptySheet.clearContents();
    emptySheet.appendRow(PRINT_HEADERS);
    prepareShipmentPrintSheet(emptySheet);
    return 0;
  }

  const values = ordersSheet.getDataRange().getValues();
  const headers = values[0];
  const rawPayloadIndex = headers.indexOf(ORDER_COLUMN.RAW_PAYLOAD);
  const orderIdIndex = headers.indexOf(ORDER_COLUMN.ORDER_ID);
  const createdAtIndex = headers.indexOf(ORDER_COLUMN.CREATED_AT);
  const shippedIndex = ensureOrderColumn(ordersSheet, headers, ORDER_COLUMN.SHIPPED);
  const exportedAtIndex = ensureOrderColumn(ordersSheet, headers, ORDER_COLUMN.MYSHIP_EXPORTED_AT);

  if (rawPayloadIndex === -1) {
    throw new Error("Orders sheet is missing raw_payload.");
  }

  const sheet = getOrCreateSheet(spreadsheet, CONFIG.PRINT_SHEET_NAME, PRINT_HEADERS);
  sheet.clearContents();
  sheet.appendRow(PRINT_HEADERS);
  prepareShipmentPrintSheet(sheet);

  values.slice(1).forEach((row) => {
    const rawPayload = row[rawPayloadIndex];
    if (!rawPayload) return;

    let payload;
    try {
      payload = normalizeOrderPayload(JSON.parse(rawPayload));
    } catch (error) {
      return;
    }

    const orderId = row[orderIdIndex] || createOrderId();
    const createdAt = row[createdAtIndex] || "";
    const shippedStatus = cleanText(row[shippedIndex]) || "\u672a\u51fa\u8ca8";
    const exportedAt = cleanText(row[exportedAtIndex]);
    appendTextRow(
      sheet,
      buildShipmentPrintRow(orderId, createdAt, payload, shippedStatus, exportedAt),
      PRINT_HEADERS.length
    );
  });

  sheet.getDataRange().setWrap(true);

  return sheet.getLastRow() - 1;
}

function rebuildShipmentSortSheet() {
  const spreadsheet = getSpreadsheet();
  const ordersSheet = getOrdersSheet(spreadsheet);

  if (!ordersSheet || ordersSheet.getLastRow() < 2) {
    const emptySheet = getOrCreateSheet(spreadsheet, CONFIG.SHIPMENT_SORT_SHEET_NAME, SHIPMENT_SORT_HEADERS);
    emptySheet.clearContents();
    emptySheet.appendRow(SHIPMENT_SORT_HEADERS);
    prepareShipmentSortSheet(emptySheet);
    return 0;
  }

  const values = ordersSheet.getDataRange().getValues();
  const headers = values[0];
  const rawPayloadIndex = headers.indexOf(ORDER_COLUMN.RAW_PAYLOAD);
  const orderIdIndex = headers.indexOf(ORDER_COLUMN.ORDER_ID);
  const createdAtIndex = headers.indexOf(ORDER_COLUMN.CREATED_AT);
  const shippedIndex = ensureOrderColumn(ordersSheet, headers, ORDER_COLUMN.SHIPPED);
  const exportStatusIndex = ensureOrderColumn(ordersSheet, headers, ORDER_COLUMN.MYSHIP_EXPORT_STATUS);

  if (rawPayloadIndex === -1) {
    throw new Error("Orders sheet is missing raw_payload.");
  }

  const sheet = getOrCreateSheet(spreadsheet, CONFIG.SHIPMENT_SORT_SHEET_NAME, SHIPMENT_SORT_HEADERS);
  sheet.clearContents();
  sheet.appendRow(SHIPMENT_SORT_HEADERS);
  prepareShipmentSortSheet(sheet);

  values.slice(1).forEach((row) => {
    const rawPayload = row[rawPayloadIndex];
    if (!rawPayload) return;

    let payload;
    try {
      payload = normalizeOrderPayload(JSON.parse(rawPayload));
    } catch (error) {
      return;
    }

    const orderId = row[orderIdIndex] || createOrderId();
    const createdAt = row[createdAtIndex] || "";
    const shippedStatus = cleanText(row[shippedIndex]) || "\u672a\u51fa\u8ca8";
    const processStatus = cleanText(row[exportStatusIndex]) || getDefaultShipmentProcessStatus(payload);
    appendShipmentSortRow(orderId, createdAt, payload, shippedStatus, processStatus);
  });

  return sheet.getLastRow() - 1;
}

// Rebuild the operator-facing daily queue. This sheet is intentionally separate
// from the MyShip import sheet so daily checking never changes the import format.
function refreshTodayPendingShipments(spreadsheetOverride) {
  const spreadsheet = spreadsheetOverride || getSpreadsheet();
  const ordersSheet = getOrdersSheet(spreadsheet);
  const sheet = getOrCreateSheet(spreadsheet, CONFIG.TODAY_SHIPMENTS_SHEET_NAME, TODAY_SHIPMENTS_HEADERS);

  sheet.clearContents();
  sheet.appendRow(TODAY_SHIPMENTS_HEADERS);
  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, 1, TODAY_SHIPMENTS_HEADERS.length)
    .setFontWeight("bold")
    .setBackground("#2a1a10")
    .setFontColor("#fff8ec");

  if (!ordersSheet || ordersSheet.getLastRow() < 2) return 0;

  const values = ordersSheet.getDataRange().getValues();
  const headers = values[0];
  const orderIdIndex = headers.indexOf(ORDER_COLUMN.ORDER_ID);
  const createdAtIndex = headers.indexOf(ORDER_COLUMN.CREATED_AT);
  const rawPayloadIndex = headers.indexOf(ORDER_COLUMN.RAW_PAYLOAD);
  const shippedIndex = headers.indexOf(ORDER_COLUMN.SHIPPED);
  const processStatusIndex = headers.indexOf(ORDER_COLUMN.MYSHIP_EXPORT_STATUS);
  const today = formatMyShipDate(new Date());
  const rows = [];

  values.slice(1).forEach((row) => {
    if (formatMyShipDate(row[createdAtIndex]) !== today) return;
    if (cleanText(row[shippedIndex]) === "\u5df2\u51fa\u8ca8") return;

    let payload;
    try {
      payload = normalizeOrderPayload(JSON.parse(row[rawPayloadIndex]));
    } catch (error) {
      return;
    }
    const isTest = isTestOrder(row[orderIdIndex], payload);

    rows.push([
      today,
      getShipmentCategory(payload),
      cleanText(row[orderIdIndex]),
      cleanText(row[createdAtIndex]),
      cleanText(payload.recipient),
      cleanText(payload.phone),
      getShipmentDestination(payload),
      cleanText(payload.itemSummary || payload.items),
      cleanText(payload.total || payload.totalNumber),
      cleanText(payload.note),
      cleanText(row[processStatusIndex] || getDefaultShipmentProcessStatus(payload)),
      isTest ? "\u6e2c\u8a66\u8a02\u55ae" : "\u6b63\u5f0f\u8a02\u55ae",
    ]);
  });

  if (rows.length === 0) return 0;

  rows.sort((left, right) => left[1].localeCompare(right[1], "zh-Hant") || left[3].localeCompare(right[3], "zh-Hant"));
  sheet.getRange(2, 1, rows.length, TODAY_SHIPMENTS_HEADERS.length).setValues(rows);
  sheet.getRange(1, 1, rows.length + 1, TODAY_SHIPMENTS_HEADERS.length).setWrap(true);
  sheet.getRange(1, 1, rows.length + 1, TODAY_SHIPMENTS_HEADERS.length).setNumberFormat("@");
  rows.forEach((row, index) => {
    if (row[row.length - 1] === "\u6e2c\u8a66\u8a02\u55ae") {
      sheet.getRange(index + 2, 1, 1, TODAY_SHIPMENTS_HEADERS.length).setBackground("#fff1d6");
    }
  });
  return rows.length;
}

function isTestOrder(orderId, payload) {
  const testText = [
    orderId,
    payload.recipient,
    payload.email,
    payload.itemSummary,
    payload.items,
    payload.note,
  ].map(cleanText).join(" ");

  return /test|\u6e2c\u8a66/i.test(testText);
}

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu("\u8a02\u55ae\u5de5\u5177")
    .addItem("\u522a\u9664\u55ae\u4e00\u8a02\u55ae", "deleteOrderWithPrompt")
    .addItem("\u91cd\u6574\u4eca\u65e5\u5f85\u51fa\u8ca8", "refreshTodayPendingShipments")
    .addItem("\u4f9d\u65e5\u671f\u6574\u7406\u8a02\u55ae\u532f\u5165", "organizeMyShipImport")
    .addItem("\u4f9d\u65b0\u81f3\u820a\u6392\u5e8f\u51fa\u8ca8\u8cc7\u6599", "sortAllOrderSheetsNewestFirst")
    .addItem("\u91cd\u5efa\u51fa\u8ca8\u8cc7\u6599\uff08\u65b0\u81f3\u820a\uff09", "refreshShipmentSheetsNewestFirst")
    .addToUi();
}

function onEdit(e) {
  if (!e || !e.range || e.range.getRow() < 2 || e.range.getNumRows() !== 1 || e.range.getNumColumns() !== 1) return;

  const sheet = e.range.getSheet();
  if (sheet.getName() !== CONFIG.PRINT_SHEET_NAME && sheet.getName() !== CONFIG.SHIPMENT_SORT_SHEET_NAME) return;

  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getDisplayValues()[0];
  const shippedColumn = headers.indexOf(ORDER_COLUMN.SHIPPED) + 1;
  const orderIdColumn = headers.indexOf(ORDER_COLUMN.ORDER_ID) + 1;
  if (!shippedColumn || !orderIdColumn || e.range.getColumn() !== shippedColumn) return;

  const shippedStatus = cleanText(e.range.getDisplayValue());
  if (SHIPPED_STATUS_OPTIONS.indexOf(shippedStatus) === -1) return;

  const orderId = cleanText(sheet.getRange(e.range.getRow(), orderIdColumn).getDisplayValue());
  if (!orderId) return;

  syncShippedStatusAcrossSheets(e.source, orderId, shippedStatus);
}

function syncShippedStatusAcrossSheets(spreadsheet, orderId, shippedStatus) {
  const sheets = [
    spreadsheet.getSheetByName(CONFIG.ORDERS_SHEET_NAME),
    spreadsheet.getSheetByName(CONFIG.PRINT_SHEET_NAME),
    spreadsheet.getSheetByName(CONFIG.SHIPMENT_SORT_SHEET_NAME),
  ].filter(Boolean);

  sheets.forEach((sheet) => updateShippedStatusInSheet(sheet, orderId, shippedStatus));
  refreshTodayPendingShipments(spreadsheet);
}

function updateShippedStatusInSheet(sheet, orderId, shippedStatus) {
  const lastRow = sheet.getLastRow();
  const lastColumn = sheet.getLastColumn();
  if (lastRow < 2 || lastColumn < 1) return false;

  const headers = sheet.getRange(1, 1, 1, lastColumn).getDisplayValues()[0];
  const shippedColumn = headers.indexOf(ORDER_COLUMN.SHIPPED) + 1;
  const orderIdColumn = headers.indexOf(ORDER_COLUMN.ORDER_ID) + 1;
  if (!shippedColumn || !orderIdColumn) return false;

  const orderIds = sheet.getRange(2, orderIdColumn, lastRow - 1, 1).getDisplayValues().flat();
  const rowIndex = orderIds.findIndex((value) => cleanText(value) === orderId);
  if (rowIndex === -1) return false;

  sheet.getRange(rowIndex + 2, shippedColumn).setValue(shippedStatus);
  return true;
}

function organizeMyShipImport() {
  const spreadsheet = getSpreadsheet();
  const sheet = getOrCreateSheet(spreadsheet, CONFIG.MYSHIP_SHEET_NAME, MYSHIP_HEADERS);
  prepareMyShipSheet(sheet);
  return organizeMyShipImportSheet(sheet);
}

function sortAllOrderSheetsNewestFirst() {
  const spreadsheet = getSpreadsheet();
  const ordersSheet = getOrdersSheet(spreadsheet);
  const printSheet = getOrCreateSheet(spreadsheet, CONFIG.PRINT_SHEET_NAME, PRINT_HEADERS);
  const sortSheet = getOrCreateSheet(spreadsheet, CONFIG.SHIPMENT_SORT_SHEET_NAME, SHIPMENT_SORT_HEADERS);

  return {
    orders: sortSheetByCreatedAtNewestFirst(ordersSheet, ORDER_COLUMN.CREATED_AT),
    print: sortSheetByCreatedAtNewestFirst(printSheet, ORDER_COLUMN.CREATED_AT),
    shipmentSort: sortSheetByCreatedAtNewestFirst(sortSheet, ORDER_COLUMN.CREATED_AT),
  };
}

function refreshShipmentSheetsNewestFirst() {
  const spreadsheet = getSpreadsheet();
  const ordersSheet = getOrdersSheet(spreadsheet);

  // Use the website order sheet as the single source of truth, then rebuild both
  // operator sheets. This also fixes older rows that may have been outside a filter.
  sortSheetByCreatedAtNewestFirst(ordersSheet, ORDER_COLUMN.CREATED_AT);
  rebuildShipmentPrintSheet();
  rebuildShipmentSortSheet();
  return sortAllOrderSheetsNewestFirst();
}

function sortSheetByCreatedAtNewestFirst(sheet, createdAtHeader) {
  const lastRow = sheet.getLastRow();
  const lastColumn = sheet.getLastColumn();
  if (lastRow < 3 || lastColumn < 1) return Math.max(lastRow - 1, 0);

  const headers = sheet.getRange(1, 1, 1, lastColumn).getValues()[0];
  const createdAtColumn = headers.indexOf(createdAtHeader) + 1;
  if (!createdAtColumn) {
    throw new Error(sheet.getName() + " \u627e\u4e0d\u5230\u5efa\u7acb\u6642\u9593\u6b04\u4f4d\u3002");
  }

  const activeFilter = sheet.getFilter();
  if (activeFilter) activeFilter.remove();

  sheet.getRange(2, 1, lastRow - 1, lastColumn).sort({ column: createdAtColumn, ascending: false });

  if (sheet.getName() === CONFIG.SHIPMENT_SORT_SHEET_NAME) {
    sheet.getRange(1, 1, lastRow, lastColumn).createFilter();
  }
  return lastRow - 1;
}

function deleteOrderWithPrompt() {
  const ui = SpreadsheetApp.getUi();
  const response = ui.prompt(
    "\u522a\u9664\u55ae\u4e00\u8a02\u55ae",
    "\u8acb\u8f38\u5165\u5b8c\u6574\u8a02\u55ae\u7de8\u865f\uff08\u522a\u9664\u5f8c\u7121\u6cd5\u81ea\u52d5\u5fa9\u539f\uff09\uff1a",
    ui.ButtonSet.OK_CANCEL
  );

  if (response.getSelectedButton() !== ui.Button.OK) return;

  try {
    const result = deleteOrderById(response.getResponseText());
    ui.alert("\u5df2\u522a\u9664\u8a02\u55ae", result.orderId + " \u5df2\u5f9e\u539f\u59cb\u8a02\u55ae\u8207\u76f8\u95dc\u51fa\u8ca8\u8cc7\u6599\u4e2d\u79fb\u9664\u3002", ui.ButtonSet.OK);
  } catch (error) {
    ui.alert("\u7121\u6cd5\u522a\u9664\u8a02\u55ae", error.message, ui.ButtonSet.OK);
  }
}

function deleteOrderById(orderId) {
  const normalizedOrderId = cleanText(orderId);
  if (!normalizedOrderId) {
    throw new Error("\u8acb\u8f38\u5165\u8a02\u55ae\u7de8\u865f\u3002");
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    const spreadsheet = getSpreadsheet();
    const ordersSheet = getOrdersSheet(spreadsheet);
    const values = ordersSheet.getDataRange().getValues();
    const headers = values[0];
    const orderIdIndex = headers.indexOf(ORDER_COLUMN.ORDER_ID);
    const createdAtIndex = headers.indexOf(ORDER_COLUMN.CREATED_AT);
    const rawPayloadIndex = headers.indexOf(ORDER_COLUMN.RAW_PAYLOAD);
    const orderIndex = values.findIndex((row, index) => index > 0 && cleanText(row[orderIdIndex]) === normalizedOrderId);

    if (orderIndex === -1) {
      throw new Error("\u627e\u4e0d\u5230\u9019\u7b46\u8a02\u55ae\u7de8\u865f\u3002");
    }

    let payload;
    try {
      payload = normalizeOrderPayload(JSON.parse(values[orderIndex][rawPayloadIndex]));
    } catch (error) {
      throw new Error("\u8a02\u55ae\u539f\u59cb\u8cc7\u6599\u7121\u6cd5\u8b80\u53d6\uff0c\u5df2\u505c\u6b62\u522a\u9664\u3002");
    }

    const myShipSheet = spreadsheet.getSheetByName(CONFIG.MYSHIP_SHEET_NAME);
    const myShipRows = myShipSheet
      ? findMyShipOrderRows(myShipSheet, normalizedOrderId, values[orderIndex][createdAtIndex], payload)
      : [];

    if (myShipRows.length > 1) {
      throw new Error("\u8cc7\u6599\u5339\u914d\u5230\u591a\u7b46\u8ce3\u8ca8\u4fbf\u532f\u5165\u8cc7\u6599\uff0c\u70ba\u907f\u514d\u8aa4\u522a\uff0c\u8acb\u5148\u806f\u7d61\u7ba1\u7406\u54e1\u8655\u7406\u3002");
    }

    if (myShipRows.length === 1) {
      myShipSheet.deleteRow(myShipRows[0]);
    }
    ordersSheet.deleteRow(orderIndex + 1);

    rebuildShipmentPrintSheet();
    rebuildShipmentSortSheet();
    refreshTodayPendingShipments();
    refreshSalesReports();

    return { orderId: normalizedOrderId };
  } finally {
    lock.releaseLock();
  }
}

function findMyShipOrderRows(sheet, orderId, createdAt, payload) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];

  const values = sheet.getRange(2, 1, lastRow - 1, MYSHIP_HEADERS.length).getDisplayValues();
  const notes = sheet.getRange(2, 1, lastRow - 1, 1).getNotes();
  const expected = buildMyShipImportRow(orderId, createdAt, payload).map(cleanText);

  return values.reduce((matchingRows, row, index) => {
    const hasOrderNote = cleanText(notes[index][0]) === "orderId:" + orderId;
    const hasExactValues = row.every((value, columnIndex) => cleanText(value) === expected[columnIndex]);
    if (hasOrderNote || hasExactValues) matchingRows.push(index + 2);
    return matchingRows;
  }, []);
}

function refreshSalesReports() {
  const spreadsheet = getSpreadsheet();
  const ordersSheet = getOrdersSheet(spreadsheet);

  if (!ordersSheet || ordersSheet.getLastRow() < 2) {
    writeSalesRankingSheet(spreadsheet, []);
    writeMonthlySalesSheet(spreadsheet, []);
    return { rankingCount: 0, monthlyCount: 0 };
  }

  const values = ordersSheet.getDataRange().getValues();
  const headers = values[0];
  const rawPayloadIndex = headers.indexOf(ORDER_COLUMN.RAW_PAYLOAD);
  const orderIdIndex = headers.indexOf(ORDER_COLUMN.ORDER_ID);
  const createdAtIndex = headers.indexOf(ORDER_COLUMN.CREATED_AT);

  if (rawPayloadIndex === -1) {
    throw new Error("Orders sheet is missing raw_payload.");
  }

  const rankingMap = new Map();
  const monthlyMap = new Map();

  values.slice(1).forEach((row) => {
    const rawPayload = row[rawPayloadIndex];
    if (!rawPayload) return;

    let payload;
    try {
      payload = normalizeOrderPayload(JSON.parse(rawPayload));
    } catch (error) {
      return;
    }

    const orderMonth = formatOrderMonth(row[createdAtIndex] || payload.orderTime || "");
    const lineItems = extractOrderLineItems(payload);

    lineItems.forEach((item) => {
      const salesKey = buildSalesKey(item);
      const rankingItem = rankingMap.get(salesKey) || {
        name: item.name,
        packageLabel: item.packageLabel,
        grindLabel: item.grindLabel,
        quantity: 0,
        amount: 0,
        orderIds: new Set(),
      };
      rankingItem.quantity += item.quantity;
      rankingItem.amount += item.lineTotal;
      rankingItem.orderIds.add(cleanText(row[orderIdIndex] || ""));
      rankingMap.set(salesKey, rankingItem);

      const monthlyKey = `${orderMonth}__${salesKey}`;
      const monthlyItem = monthlyMap.get(monthlyKey) || {
        month: orderMonth,
        name: item.name,
        packageLabel: item.packageLabel,
        grindLabel: item.grindLabel,
        quantity: 0,
        amount: 0,
      };
      monthlyItem.quantity += item.quantity;
      monthlyItem.amount += item.lineTotal;
      monthlyMap.set(monthlyKey, monthlyItem);
    });
  });

  const rankingRows = Array.from(rankingMap.values())
    .sort((a, b) => b.quantity - a.quantity || b.amount - a.amount || a.name.localeCompare(b.name, "zh-Hant"))
    .map((item, index) => [
      String(index + 1),
      item.name,
      buildItemSpecLabel(item.packageLabel, item.grindLabel),
      item.packageLabel || "",
      String(item.quantity),
      String(item.amount),
      String(item.orderIds.size),
    ]);

  const monthlyRows = Array.from(monthlyMap.values())
    .sort((a, b) => a.month.localeCompare(b.month, "zh-Hant") || b.quantity - a.quantity || a.name.localeCompare(b.name, "zh-Hant"))
    .map((item) => [
      item.month,
      item.name,
      item.packageLabel || "",
      item.grindLabel || "",
      String(item.quantity),
      String(item.amount),
    ]);

  writeSalesRankingSheet(spreadsheet, rankingRows);
  writeMonthlySalesSheet(spreadsheet, monthlyRows);

  return { rankingCount: rankingRows.length, monthlyCount: monthlyRows.length };
}

function rebuildAllReports() {
  const shipmentLookupCount = backfillShipmentLookupColumns();
  const printCount = rebuildShipmentPrintSheet();
  const shipmentSortCount = rebuildShipmentSortSheet();
  const stats = refreshSalesReports();

  return {
    shipmentLookupCount,
    printCount,
    shipmentSortCount,
    rankingCount: stats.rankingCount,
    monthlyCount: stats.monthlyCount,
  };
}

function backfillShipmentLookupColumns() {
  const spreadsheet = getSpreadsheet();
  const sheet = getOrdersSheet(spreadsheet);

  if (!sheet || sheet.getLastRow() < 2) {
    return 0;
  }

  const values = sheet.getDataRange().getValues();
  const headers = values[0];
  const rawPayloadIndex = headers.indexOf(ORDER_COLUMN.RAW_PAYLOAD);
  const categoryIndex = ensureOrderColumn(sheet, headers, ORDER_COLUMN.SHIPMENT_CATEGORY);
  const sevenElevenIndex = ensureOrderColumn(sheet, headers, "7-11 \u53d6\u4ef6\u8cc7\u6599");
  const familyMartIndex = ensureOrderColumn(sheet, headers, "\u5168\u5bb6\u53d6\u4ef6\u8cc7\u6599");
  const sfIndex = ensureOrderColumn(sheet, headers, "\u9806\u8c50\u6536\u4ef6\u8cc7\u6599");

  if (rawPayloadIndex === -1) {
    throw new Error("Orders sheet is missing raw_payload.");
  }

  let updatedCount = 0;
  values.slice(1).forEach((row, rowIndex) => {
    const rawPayload = row[rawPayloadIndex];
    if (!rawPayload) return;

    let payload;
    try {
      payload = normalizeOrderPayload(JSON.parse(rawPayload));
    } catch (error) {
      return;
    }

    const lookupColumns = buildOrderShipmentLookupColumns(payload);
    const rowNumber = rowIndex + 2;
    sheet.getRange(rowNumber, categoryIndex + 1).setValue(lookupColumns[0]);
    sheet.getRange(rowNumber, sevenElevenIndex + 1).setValue(lookupColumns[1]);
    sheet.getRange(rowNumber, familyMartIndex + 1).setValue(lookupColumns[2]);
    sheet.getRange(rowNumber, sfIndex + 1).setValue(lookupColumns[3]);
    updatedCount += 1;
  });

  applyOrderSheetFormatting(sheet);
  return updatedCount;
}

function rebuildMyShipImportSheet() {
  const spreadsheet = getSpreadsheet();
  const ordersSheet = getOrdersSheet(spreadsheet);

  if (!ordersSheet || ordersSheet.getLastRow() < 2) {
    throw new Error("No orders found.");
  }

  const values = ordersSheet.getDataRange().getValues();
  const headers = values[0];
  const rawPayloadIndex = headers.indexOf(ORDER_COLUMN.RAW_PAYLOAD);
  const orderIdIndex = headers.indexOf(ORDER_COLUMN.ORDER_ID);
  const createdAtIndex = headers.indexOf(ORDER_COLUMN.CREATED_AT);
  const shippedIndex = ensureOrderColumn(ordersSheet, headers, ORDER_COLUMN.SHIPPED);
  const exportedAtIndex = ensureOrderColumn(ordersSheet, headers, ORDER_COLUMN.MYSHIP_EXPORTED_AT);
  const exportStatusIndex = ensureOrderColumn(ordersSheet, headers, ORDER_COLUMN.MYSHIP_EXPORT_STATUS);

  if (rawPayloadIndex === -1) {
    throw new Error("Orders sheet is missing raw_payload.");
  }

  const sheet = getOrCreateSheet(spreadsheet, CONFIG.MYSHIP_SHEET_NAME, MYSHIP_HEADERS);
  sheet.clearContents();
  sheet.appendRow(MYSHIP_HEADERS);
  prepareMyShipSheet(sheet);

  let exportedCount = 0;
  values.slice(1).forEach((row, rowIndex) => {
    const rawPayload = row[rawPayloadIndex];
    const exportedAt = row[exportedAtIndex];

    if (!rawPayload) return;
    if (cleanText(exportedAt)) return;

    let payload;
    try {
      payload = normalizeOrderPayload(JSON.parse(rawPayload));
    } catch (error) {
      return;
    }
    if (!isStorePickupPayload(payload)) return;
    const orderId = row[orderIdIndex] || createOrderId();
    const createdAt = row[createdAtIndex] || "";
    appendTextRow(sheet, buildMyShipImportRow(orderId, createdAt, payload), MYSHIP_HEADERS.length);
    markOrderMyShipExported(ordersSheet, rowIndex + 2, shippedIndex, exportedAtIndex, exportStatusIndex);
    exportedCount += 1;
  });

  return exportedCount;
}

function buildMyShipImportRow(orderId, createdAt, payload) {
  const shippingFee = amountNumber(payload.shippingFee);
  const total = amountNumber(payload.totalNumber || payload.total);
  const orderAmount = Math.max(total - shippingFee, 0);
  const itemText = truncateText(cleanText(payload.itemSummary || payload.items), 200);
  const itemNote = truncateText(cleanText(payload.myshipRemark || payload.note || orderId), 200);

  return [
    truncateText(cleanText(payload.recipient), 10),
    normalizePhone(payload.phone),
    getStoreId(payload),
    "\u5e38\u6eab",
    itemText,
    String(orderAmount),
    String(shippingFee),
    formatMyShipDate(createdAt || payload.orderTime),
    itemNote,
    truncateText(cleanText(payload.socialAccount), 200),
  ];
}

function prepareMyShipSheet(sheet) {
  sheet.setFrozenRows(1);
  sheet.getRange("A:J").setNumberFormat("@");
  sheet.getRange(1, 11).setValue("\u7cfb\u7d71\u65e5\u671f\uff08\u52ff\u532f\u5165\uff09");
  sheet.getRange("K:K").setNumberFormat("@");
}

// Sort the import staging sheet for checking. MyShip's required columns A:J stay intact;
// column K is an internal display-only date and must not be included in the upload.
function organizeMyShipImportSheet(sheet) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return 0;

  const range = sheet.getRange(2, 1, lastRow - 1, 11);
  const values = range.getValues();
  const systemDates = values.map((row) => {
    const hasImportData = row.slice(0, MYSHIP_HEADERS.length).some((value) => cleanText(value));
    return [hasImportData ? cleanText(row[10]) || formatMyShipSortDate(row[7]) : ""];
  });

  sheet.getRange(2, 11, lastRow - 1, 1).setValues(systemDates);
  range.sort({ column: 11, ascending: false });
  applyMyShipDateGroupStyle(sheet);
  return values.filter((row) => row.slice(0, MYSHIP_HEADERS.length).some((value) => cleanText(value))).length;
}

function applyMyShipDateGroupStyle(sheet) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return;

  const dates = sheet.getRange(2, 11, lastRow - 1, 1).getDisplayValues().flat();
  let groupIndex = 0;
  let previousDate = "";
  const backgrounds = dates.map((date) => {
    if (date && date !== previousDate) groupIndex += 1;
    previousDate = date;
    const color = !date ? "#ffffff" : groupIndex % 2 === 0 ? "#fff8ec" : "#f4ead8";
    return Array(11).fill(color);
  });

  sheet.getRange(2, 1, lastRow - 1, 11).setBackgrounds(backgrounds);
}

function prepareShipmentPrintSheet(sheet) {
  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, Math.max(sheet.getLastRow(), 1), PRINT_HEADERS.length).setWrap(true);
  sheet.getRange("A:M").setNumberFormat("@");
  applyShippedStatusDropdown(sheet, PRINT_HEADERS);
}

function prepareShipmentSortSheet(sheet) {
  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, Math.max(sheet.getLastRow(), 1), SHIPMENT_SORT_HEADERS.length).setWrap(true);
  sheet.getRange(1, 1, Math.max(sheet.getLastRow(), 1), SHIPMENT_SORT_HEADERS.length).setNumberFormat("@");
  sheet.getRange(1, 1, 1, SHIPMENT_SORT_HEADERS.length).setFontWeight("bold").setBackground("#2a1a10").setFontColor("#fff8ec");
  applyShippedStatusDropdown(sheet, SHIPMENT_SORT_HEADERS);
  if (!sheet.getFilter()) {
    sheet.getRange(1, 1, Math.max(sheet.getLastRow(), 1), SHIPMENT_SORT_HEADERS.length).createFilter();
  }
}

function applyShippedStatusDropdown(sheet, headers) {
  const shippedIndex = headers.indexOf(ORDER_COLUMN.SHIPPED);
  if (shippedIndex === -1) return;

  const maxRows = Math.max(sheet.getMaxRows() - 1, 1);
  const rule = SpreadsheetApp
    .newDataValidation()
    .requireValueInList(SHIPPED_STATUS_OPTIONS, true)
    .setAllowInvalid(false)
    .build();

  sheet.getRange(2, shippedIndex + 1, maxRows, 1).setDataValidation(rule);
}

function applyOrderSheetFormatting(sheet) {
  const lastRow = sheet.getLastRow();
  const lastColumn = sheet.getLastColumn();
  if (lastRow < 1 || lastColumn < 1) return;

  sheet.getRange(1, 1, 1, lastColumn).setFontWeight("bold").setBackground("#2a1a10").setFontColor("#fff8ec");
  const headers = sheet.getRange(1, 1, 1, lastColumn).getValues()[0];
  applyShipmentCategoryDropdown(sheet, headers);
  if (!sheet.getFilter()) {
    sheet.getRange(1, 1, Math.max(lastRow, 1), lastColumn).createFilter();
  }

  const shippingMethodIndex = headers.indexOf("\u914d\u9001\u65b9\u5f0f");
  if (shippingMethodIndex === -1 || lastRow < 2) return;

  const method = cleanText(sheet.getRange(lastRow, shippingMethodIndex + 1).getValue());
  sheet.getRange(lastRow, 1, 1, lastColumn).setBackground(getShipmentBackgroundColor(method));
}

function applyShipmentCategoryDropdown(sheet, headers) {
  const categoryIndex = headers.indexOf(ORDER_COLUMN.SHIPMENT_CATEGORY);
  if (categoryIndex === -1) return;

  const maxRows = Math.max(sheet.getMaxRows() - 1, 1);
  const rule = SpreadsheetApp
    .newDataValidation()
    .requireValueInList(["7-11", "\u5168\u5bb6", "\u9806\u8c50", "\u672a\u5206\u985e", "預約自取"], true)
    .setAllowInvalid(false)
    .build();

  sheet.getRange(2, categoryIndex + 1, maxRows, 1).setDataValidation(rule);
}

function applyShipmentRowStyle(sheet, rowNumber, shipmentCategory) {
  if (rowNumber < 2) return;

  sheet.getRange(rowNumber, 1, 1, SHIPMENT_SORT_HEADERS.length)
    .setBackground(getShipmentBackgroundColor(shipmentCategory))
    .setWrap(true);
}

function writeSalesRankingSheet(spreadsheet, rows) {
  const sheet = getOrCreateSheet(spreadsheet, CONFIG.SALES_RANKING_SHEET_NAME, SALES_RANKING_HEADERS);
  sheet.clearContents();
  sheet.appendRow(SALES_RANKING_HEADERS);
  sheet.setFrozenRows(1);
  if (rows.length > 0) {
    appendTextRow(sheet, rows[0], SALES_RANKING_HEADERS.length);
    for (let index = 1; index < rows.length; index += 1) {
      appendTextRow(sheet, rows[index], SALES_RANKING_HEADERS.length);
    }
  }
}

function writeMonthlySalesSheet(spreadsheet, rows) {
  const sheet = getOrCreateSheet(spreadsheet, CONFIG.MONTHLY_SALES_SHEET_NAME, MONTHLY_SALES_HEADERS);
  sheet.clearContents();
  sheet.appendRow(MONTHLY_SALES_HEADERS);
  sheet.setFrozenRows(1);
  if (rows.length > 0) {
    appendTextRow(sheet, rows[0], MONTHLY_SALES_HEADERS.length);
    for (let index = 1; index < rows.length; index += 1) {
      appendTextRow(sheet, rows[index], MONTHLY_SALES_HEADERS.length);
    }
  }
}

function appendTextRow(sheet, rowValues, columnCount) {
  const rowNumber = sheet.getLastRow() + 1;
  const values = rowValues.slice(0, columnCount).map((value) => safeSheetText(value));
  const range = sheet.getRange(rowNumber, 1, 1, columnCount);

  range.setNumberFormat("@");
  range.setValues([values]);
}

function extractOrderLineItems(payload) {
  const structuredItems = Array.isArray(payload.lineItems)
    ? payload.lineItems
    : Array.isArray(payload.cartItems)
      ? payload.cartItems
      : [];

  if (structuredItems.length > 0) {
    return structuredItems.map(normalizeLineItem).filter(Boolean);
  }

  const lines = cleanText(payload.items || payload.itemSummary)
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  return lines.map(parseOrderLineItem).filter(Boolean);
}

function normalizeLineItem(item) {
  if (!item || typeof item !== "object") {
    return null;
  }

  const productId = cleanText(item.productId || item.id);
  const name = cleanText(item.name || item.productName || item.title);
  const packageLabel = cleanText(item.packageLabel || item.package || item.size || item.variant);
  const grindLabel = cleanText(item.grindLabel || item.grind || item.option || "\u4e0d\u9700\u7814\u78e8");
  const quantity = Math.max(parseInt(item.quantity, 10) || 0, 0);
  const unitPrice = amountNumber(item.price || item.unitPrice || item.amount);
  const lineTotal = amountNumber(item.lineTotal || item.total || item.subtotal) || unitPrice * quantity;

  if (!productId || !name || quantity <= 0) {
    return null;
  }

  return {
    productId,
    name,
    packageLabel,
    grindLabel,
    quantity,
    unitPrice,
    lineTotal,
  };
}

function parseOrderLineItem(line) {
  const parts = line.split(/[\uFF5C|]/).map((part) => part.trim()).filter(Boolean);
  const name = cleanText(parts[0]);
  const packageLabel = cleanText(parts[1]);
  const grindLabel = cleanText(parts[2] || "\u4e0d\u9700\u7814\u78e8");
  let quantity = extractInteger(parts[3]);
  let unitPrice = amountNumber(parts[4]);
  let lineTotal = amountNumber(parts[5]);

  if (!quantity) {
    const quantityMatch = line.match(/(\d+)\s*\u4ef6/);
    if (quantityMatch) {
      quantity = Number(quantityMatch[1]);
    }
  }

  if (!lineTotal && unitPrice && quantity) {
    lineTotal = unitPrice * quantity;
  }

  if (!unitPrice && lineTotal && quantity) {
    unitPrice = Math.round(lineTotal / quantity);
  }

  if (!name || !quantity) {
    return null;
  }

  return {
    name,
    packageLabel,
    grindLabel,
    quantity,
    unitPrice,
    lineTotal: lineTotal || unitPrice * quantity,
  };
}

function buildSalesKey(item) {
  return [cleanText(item.name), cleanText(item.packageLabel), cleanText(item.grindLabel)].join("||");
}

function buildItemSpecLabel(packageLabel, grindLabel) {
  const packageText = cleanText(packageLabel);
  const grindText = cleanText(grindLabel);

  if (packageText && grindText) {
    return packageText + " / " + grindText;
  }

  return packageText || grindText || "";
}

function formatOrderMonth(value) {
  const text = cleanText(value);
  if (!text) {
    return "";
  }

  const monthMatch = text.match(/^(\d{4})[\/-](\d{1,2})/);
  if (monthMatch) {
    return monthMatch[1] + "-" + String(monthMatch[2]).padStart(2, "0");
  }

  const parsed = new Date(text);
  if (!isNaN(parsed.getTime())) {
    return Utilities.formatDate(parsed, "Asia/Taipei", "yyyy-MM");
  }

  return text.slice(0, 7).replace(/[\/]/g, "-");
}

function extractInteger(value) {
  const match = cleanText(value).match(/(\d+)/);
  return match ? Number(match[1]) : 0;
}

function markOrderMyShipExported(sheet, rowNumber, shippedIndex, exportedAtIndex, exportStatusIndex) {
  const exportedAt = Utilities.formatDate(new Date(), "Asia/Taipei", "yyyy/MM/dd HH:mm:ss");

  sheet.getRange(rowNumber, shippedIndex + 1).setValue("\u672a\u51fa\u8ca8");
  sheet.getRange(rowNumber, exportedAtIndex + 1).setValue(exportedAt);
  if (exportStatusIndex !== undefined && exportStatusIndex !== -1) {
    sheet.getRange(rowNumber, exportStatusIndex + 1).setValue("\u5df2\u532f\u51fa");
  }

  return exportedAt;
}

function safeSheetText(value) {
  const text = cleanText(value);
  // Prevent untrusted order fields from being interpreted as Google Sheets formulas.
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function resetMyShipExportStatus(orderId) {
  const sheet = getOrdersSheet(getSpreadsheet());

  if (!sheet) {
    throw new Error("Orders sheet not found.");
  }

  const values = sheet.getDataRange().getValues();
  const headers = values[0];
  const orderIdIndex = headers.indexOf(ORDER_COLUMN.ORDER_ID);
  const shippedIndex = ensureOrderColumn(sheet, headers, ORDER_COLUMN.SHIPPED);
  const exportedAtIndex = ensureOrderColumn(sheet, headers, ORDER_COLUMN.MYSHIP_EXPORTED_AT);
  const exportStatusIndex = ensureOrderColumn(sheet, headers, ORDER_COLUMN.MYSHIP_EXPORT_STATUS);

  if (orderIdIndex === -1) {
    throw new Error("Orders sheet is missing order_id.");
  }

  for (let index = 1; index < values.length; index += 1) {
    if (cleanText(values[index][orderIdIndex]) === cleanText(orderId)) {
      sheet.getRange(index + 1, shippedIndex + 1).setValue("\u672a\u51fa\u8ca8");
      sheet.getRange(index + 1, exportedAtIndex + 1).clearContent();
      sheet.getRange(index + 1, exportStatusIndex + 1).setValue("\u672a\u532f\u51fa");
      return orderId;
    }
  }

  throw new Error("Order not found: " + orderId);
}

function ensureOrderColumn(sheet, headers, columnName) {
  let index = headers.indexOf(columnName);

  if (index !== -1) {
    return index;
  }

  index = headers.length;
  sheet.getRange(1, index + 1).setValue(columnName);
  headers.push(columnName);

  return index;
}

function getSpreadsheet() {
  const spreadsheetId =
    CONFIG.SPREADSHEET_ID ||
    PropertiesService.getScriptProperties().getProperty("SPREADSHEET_ID");

  if (!spreadsheetId || spreadsheetId === "PASTE_YOUR_GOOGLE_SHEET_ID_HERE") {
    throw new Error("Please set SPREADSHEET_ID first.");
  }

  const spreadsheet = SpreadsheetApp.openById(spreadsheetId);
  ensureSpreadsheetName(spreadsheet);
  return spreadsheet;
}

function getOrCreateSheet(spreadsheet, sheetName, headers) {
  const sheet = spreadsheet.getSheetByName(sheetName) || spreadsheet.insertSheet(sheetName);

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.setFrozenRows(1);
  }

  return sheet;
}

function getOrdersSheet(spreadsheet) {
  ensureSpreadsheetName(spreadsheet);

  let sheet = spreadsheet.getSheetByName(CONFIG.ORDERS_SHEET_NAME);
  const legacySheet = spreadsheet.getSheetByName(CONFIG.LEGACY_ORDERS_SHEET_NAME);

  if (!sheet && legacySheet) {
    legacySheet.setName(CONFIG.ORDERS_SHEET_NAME);
    sheet = legacySheet;
  }

  if (!sheet) {
    sheet = spreadsheet.insertSheet(CONFIG.ORDERS_SHEET_NAME);
  }

  ensureOrderSheetHeaders(sheet);
  return sheet;
}

function ensureSpreadsheetName(spreadsheet) {
  if (typeof spreadsheet.setName === "function" && spreadsheet.getName() !== CONFIG.SPREADSHEET_NAME) {
    spreadsheet.setName(CONFIG.SPREADSHEET_NAME);
  }
}

function ensureOrderSheetHeaders(sheet) {
  if (sheet.getMaxColumns() < ORDER_HEADERS.length) {
    sheet.insertColumnsAfter(sheet.getMaxColumns(), ORDER_HEADERS.length - sheet.getMaxColumns());
  }

  sheet.getRange(1, 1, 1, ORDER_HEADERS.length).setValues([ORDER_HEADERS]);
  const invoiceColumn = ORDER_HEADERS.indexOf(ORDER_COLUMN.INVOICE_NUMBER) + 1;
  if (invoiceColumn) {
    sheet.getRange(2, invoiceColumn, Math.max(sheet.getMaxRows() - 1, 1), 1).setNumberFormat("@");
  }
  const carrierColumn = ORDER_HEADERS.indexOf(ORDER_COLUMN.E_INVOICE_CARRIER) + 1;
  if (carrierColumn) {
    sheet.getRange(2, carrierColumn, Math.max(sheet.getMaxRows() - 1, 1), 1).setNumberFormat("@");
  }
  sheet.setFrozenRows(1);
}

function sendOrderEmails(orderId, createdAt, payload) {
  notifyCustomer(orderId, createdAt, payload);
  notifyAdmin(orderId, createdAt, payload);
}

function notifyCustomer(orderId, createdAt, payload) {
  const email = cleanText(payload.email);

  if (!email) {
    return;
  }

  const subject = "\u652a\u62cc\u5496\u5561\u5546\u884c\u8a02\u55ae\u660e\u7d30\uff1a" + orderId;
  const body = buildCustomerTextEmail(orderId, createdAt, payload);
  const htmlBody = buildCustomerHtmlEmail(orderId, createdAt, payload);

  MailApp.sendEmail(email, subject, body, { htmlBody });
}

function notifyAdmin(orderId, createdAt, payload) {
  const email =
    PropertiesService.getScriptProperties().getProperty("ADMIN_EMAIL") ||
    CONFIG.ADMIN_EMAIL;

  if (!email) {
    return;
  }

  const shippingMethod = getShipmentCategory(payload);
  const subject = "\u5b98\u7db2\u5ba2\u6236\u4e0b\u55ae\uff08" + shippingMethod + "\uff09";
  const body = buildAdminTextEmail(orderId, createdAt, payload);
  const htmlBody = buildAdminHtmlEmail(orderId, createdAt, payload);

  MailApp.sendEmail(email, subject, body, { htmlBody });
}

function buildCustomerTextEmail(orderId, createdAt, payload) {
  return [
    cleanText(payload.recipient) + " \u60a8\u597d\uff0c",
    "",
    "\u611f\u8b1d\u60a8\u7684\u8a02\u8cfc\uff0c\u6211\u5011\u5df2\u6536\u5230\u60a8\u7684\u8a02\u55ae\u660e\u7d30\u5982\u4e0b\u3002",
    "",
    "\u8a02\u55ae\u7de8\u865f\uff1a" + orderId,
    "\u8a02\u8cfc\u6642\u9593\uff1a" + createdAt,
    "\u6536\u4ef6\u4eba\uff1a" + cleanText(payload.recipient),
    "\u624b\u6a5f\uff1a" + cleanText(payload.phone),
    "Email: " + cleanText(payload.email),
    "\u914d\u9001\u65b9\u5f0f\uff1a" + cleanText(payload.shippingMethod || payload.pickupMethod),
    "\u53d6\u4ef6\u9580\u5e02\uff1a" + cleanText(payload.pickupStore),
    "\u6536\u4ef6\u5730\u5740\uff1a" + cleanText(payload.deliveryAddress),
    "",
    "\u5546\u54c1\u660e\u7d30\uff1a",
    cleanText(payload.items),
    "",
    "\u5c0f\u8a08\uff1a" + cleanText(payload.subtotal),
    "\u6298\u6263\uff1a" + cleanText(payload.discount),
    "\u904b\u8cbb\uff1a" + cleanText(payload.shippingFee),
    "\u7e3d\u91d1\u984d\uff1a" + cleanText(payload.total || payload.totalNumber),
    "",
    "\u5099\u8a3b\uff1a",
    cleanText(payload.note) || "\u7121",
    "",
    "\u6211\u5011\u6703\u76e1\u5feb\u70ba\u60a8\u5b89\u6392\u51fa\u8ca8\u3002",
    "",
    "\u652a\u62cc\u5496\u5561\u5546\u884c",
  ].join("\n");
}

function buildAdminTextEmail(orderId, createdAt, payload) {
  return [
    "\u6709\u4e00\u7b46\u65b0\u8a02\u55ae\uff0c\u8acb\u5b89\u6392\u51fa\u8ca8\u3002",
    "",
    "\u8a02\u55ae\u7de8\u865f\uff1a" + orderId,
    "\u8a02\u8cfc\u6642\u9593\uff1a" + createdAt,
    "\u6536\u4ef6\u4eba\uff1a" + cleanText(payload.recipient),
    "\u624b\u6a5f\uff1a" + cleanText(payload.phone),
    "Email: " + cleanText(payload.email),
    "\u914d\u9001\u65b9\u5f0f\uff1a" + cleanText(payload.shippingMethod || payload.pickupMethod),
    "\u53d6\u4ef6\u9580\u5e02\uff1a" + cleanText(payload.pickupStore),
    "\u6536\u4ef6\u5730\u5740\uff1a" + cleanText(payload.deliveryAddress),
    "\u9580\u5e02\u5e97\u865f\uff1a" + cleanText(payload.storeId),
    "\u9580\u5e02\u540d\u7a31\uff1a" + cleanText(payload.storeName),
    "\u9580\u5e02\u5730\u5740\uff1a" + cleanText(payload.storeAddress),
    "",
    "\u5546\u54c1\u660e\u7d30\uff1a",
    cleanText(payload.items),
    "",
    "\u5c0f\u8a08\uff1a" + cleanText(payload.subtotal),
    "\u6298\u6263\uff1a" + cleanText(payload.discount),
    "\u904b\u8cbb\uff1a" + cleanText(payload.shippingFee),
    "\u7e3d\u91d1\u984d\uff1a" + cleanText(payload.total || payload.totalNumber),
    "",
    "\u7d71\u4e00\u7de8\u865f\uff1a" + cleanText(payload.taxId),
    "\u516c\u53f8\u62ac\u982d\uff1a" + cleanText(payload.companyTitle),
    "\u5176\u4ed6\u8cc7\u8a0a\uff1a" + cleanText(payload.socialAccount),
    "\u5099\u8a3b\uff1a" + (cleanText(payload.note) || "\u7121"),
  ].join("\n");
}

function buildCustomerHtmlEmail(orderId, createdAt, payload) {
  return buildOrderHtmlEmail({
    preheader: "\u60a8\u7684\u652a\u62cc\u5496\u5561\u8a02\u55ae\u5df2\u6536\u5230\u3002",
    eyebrow: "\u8a02\u55ae\u78ba\u8a8d",
    title: "\u8b1d\u8b1d\u60a8\u7684\u8a02\u8cfc",
    intro: "\u6211\u5011\u5df2\u6536\u5230\u8a02\u55ae\uff0c\u6703\u7528\u5fc3\u70ba\u60a8\u6e96\u5099\u3002",
    orderId,
    createdAt,
    payload,
    actionLabel: "\u5df2\u6536\u5230\u8a02\u55ae",
    showStoreDetails: false,
  });
}

function buildAdminHtmlEmail(orderId, createdAt, payload) {
  const shippingMethod = getShipmentCategory(payload);
  return buildOrderHtmlEmail({
    preheader: "\u6709\u4e00\u7b46\u65b0\u8a02\u55ae\u9700\u8981\u5b89\u6392\u51fa\u8ca8\u3002",
    eyebrow: "\u5b98\u7db2\u5ba2\u6236\u4e0b\u55ae",
    title: "\u5b98\u7db2\u5ba2\u6236\u4e0b\u55ae\uff08" + shippingMethod + "\uff09",
    intro: "\u8acb\u78ba\u8a8d\u91d1\u984d\u3001\u8a02\u8cfc\u660e\u7d30\u8207\u51fa\u8ca8\u8cc7\u8a0a\u3002",
    orderId,
    createdAt,
    payload,
    actionLabel: "\u5f85\u51fa\u8ca8",
    showStoreDetails: true,
  });
}

function buildOrderHtmlEmail(options) {
  const payload = options.payload;
  const recipientRows = [
    ["\u6536\u4ef6\u4eba", payload.recipient],
    ["\u624b\u6a5f", payload.phone],
    ["Email", payload.email],
    ["\u914d\u9001\u65b9\u5f0f", payload.shippingMethod || payload.pickupMethod],
    ["\u53d6\u4ef6\u9580\u5e02", payload.pickupStore],
    ["\u6536\u4ef6\u5730\u5740", payload.deliveryAddress],
  ];
  const storeRows = options.showStoreDetails
    ? [
        ["\u9580\u5e02\u5e97\u865f", payload.storeId],
        ["\u9580\u5e02\u540d\u7a31", payload.storeName],
        ["\u9580\u5e02\u5730\u5740", payload.storeAddress],
      ]
    : [];
  const summaryRows = [
    ["\u5c0f\u8a08", payload.subtotal],
    ["\u6298\u6263", payload.discount],
    ["\u904b\u8cbb", payload.shippingFee],
    ["\u7e3d\u91d1\u984d", payload.total || payload.totalNumber],
  ];
  const extraRows = [
    ["\u7d71\u4e00\u7de8\u865f", payload.taxId],
    ["\u516c\u53f8\u62ac\u982d", payload.companyTitle],
    ["\u5176\u4ed6\u8cc7\u8a0a", payload.socialAccount],
    ["\u5099\u8a3b", cleanText(payload.note) || "\u7121"],
  ];

  return [
    '<div style="display:none;max-height:0;overflow:hidden;color:#f6efe4;">',
    escapeHtml(options.preheader),
    "</div>",
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f6efe4;margin:0;padding:32px 12px;font-family:Arial,Helvetica,sans-serif;color:#2a1a10;">',
    "<tr><td align=\"center\">",
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:680px;background:#fff8ec;border-radius:28px;overflow:hidden;border:1px solid #dccbb2;box-shadow:0 18px 50px rgba(42,26,16,0.16);">',
    '<tr><td style="background:#2a1a10;padding:34px 32px;color:#fff8ec;">',
    '<div style="font-size:12px;letter-spacing:3px;font-weight:700;color:#f3c178;">' + escapeHtml(options.eyebrow) + "</div>",
    '<h1 style="margin:10px 0 8px;font-size:30px;line-height:1.2;color:#fff8ec;">' + escapeHtml(options.title) + "</h1>",
    '<p style="margin:0;font-size:15px;line-height:1.7;color:#ead8bf;">' + escapeHtml(options.intro) + "</p>",
    "</td></tr>",
    '<tr><td style="padding:28px 32px 8px;">',
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr>',
    '<td style="padding:14px 16px;background:#efe2cf;border-radius:16px;"><div style="font-size:12px;color:#8a603b;font-weight:700;">\u8a02\u55ae\u7de8\u865f</div><div style="margin-top:5px;font-size:17px;font-weight:800;">' + escapeHtml(options.orderId) + "</div></td>",
    '<td style="width:12px;"></td>',
    '<td style="padding:14px 16px;background:#efe2cf;border-radius:16px;"><div style="font-size:12px;color:#8a603b;font-weight:700;">\u72c0\u614b</div><div style="margin-top:5px;font-size:17px;font-weight:800;">' + escapeHtml(options.actionLabel) + "</div></td>",
    "</tr></table>",
    '<div style="margin-top:12px;font-size:13px;color:#66513f;">\u8a02\u8cfc\u6642\u9593\uff1a' + escapeHtml(options.createdAt) + "</div>",
    "</td></tr>",
    sectionHtml("\u6536\u4ef6\u8cc7\u6599", recipientRows),
    options.showStoreDetails ? sectionHtml("\u9580\u5e02\u8cc7\u8a0a", storeRows) : "",
    itemsHtml(payload.items),
    sectionHtml("\u91d1\u984d\u6458\u8981", summaryRows, true),
    sectionHtml("\u5176\u4ed6\u8cc7\u8a0a", extraRows),
    '<tr><td style="padding:8px 32px 32px;">',
    '<div style="border-top:1px solid #dccbb2;padding-top:18px;font-size:13px;line-height:1.7;color:#66513f;">\u652a\u62cc\u5496\u5561\u5546\u884c<br>\u6b64\u4fe1\u4ef6\u7531\u8a02\u55ae\u7cfb\u7d71\u81ea\u52d5\u7522\u751f\u3002</div>',
    "</td></tr>",
    "</table>",
    "</td></tr>",
    "</table>",
  ].join("");
}

function sectionHtml(title, rows, emphasizeLastRow) {
  const rowHtml = rows
    .filter((row) => cleanText(row[1]))
    .map((row, index, filteredRows) => {
      const isLast = emphasizeLastRow && index === filteredRows.length - 1;
      const valueStyle = isLast ? "font-size:22px;font-weight:900;color:#2a1a10;" : "font-weight:700;color:#2a1a10;";
      return [
        '<tr><td style="padding:10px 0;border-bottom:1px solid #efe2cf;color:#8a603b;font-size:13px;">',
        escapeHtml(row[0]),
        '</td><td align="right" style="padding:10px 0;border-bottom:1px solid #efe2cf;',
        valueStyle,
        '">',
        escapeHtml(row[1]),
        "</td></tr>",
      ].join("");
    })
    .join("");

  return [
    '<tr><td style="padding:20px 32px 0;">',
    '<h2 style="margin:0 0 10px;font-size:18px;color:#5a341d;">' + escapeHtml(title) + "</h2>",
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#ffffff;border-radius:18px;padding:6px 16px;border:1px solid #efe2cf;">',
    rowHtml,
    "</table>",
    "</td></tr>",
  ].join("");
}

function itemsHtml(items) {
  const lines = cleanText(items).split("\n").filter(Boolean);
  const itemRows = lines.length > 0 ? lines : ["\u7121\u5546\u54c1\u660e\u7d30"];
  const html = itemRows
    .map((line) => '<div style="padding:12px 0;border-bottom:1px solid #efe2cf;font-size:14px;line-height:1.6;color:#2a1a10;">' + escapeHtml(line) + "</div>")
    .join("");

  return [
    '<tr><td style="padding:20px 32px 0;">',
    '<h2 style="margin:0 0 10px;font-size:18px;color:#5a341d;">\u5546\u54c1\u660e\u7d30</h2>',
    '<div style="background:#ffffff;border-radius:18px;padding:6px 16px;border:1px solid #efe2cf;">',
    html,
    "</div>",
    "</td></tr>",
  ].join("");
}

function escapeHtml(value) {
  return cleanText(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function logError(error, e) {
  try {
    const sheet = getOrCreateSheet(getSpreadsheet(), CONFIG.LOGS_SHEET_NAME, [
      "created_at",
      "message",
      "stack",
      "request_body",
    ]);

    sheet.appendRow([
      Utilities.formatDate(new Date(), "Asia/Taipei", "yyyy/MM/dd HH:mm:ss"),
      error.message || String(error),
      error.stack || "",
      e && e.postData ? e.postData.contents : "",
    ]);
  } catch (loggingError) {
    console.error(loggingError);
  }
}

function testWriteOrder() {
  const payload = buildTestPayload("test@example.com");
  const orderId = createOrderId();
  const createdAt = Utilities.formatDate(new Date(), "Asia/Taipei", "yyyy/MM/dd HH:mm:ss");
  const sheet = getOrdersSheet(getSpreadsheet());

  sheet.appendRow(buildOrderRow(orderId, createdAt, payload));
  appendMyShipImportRow(orderId, createdAt, payload);
  appendShipmentPrintRow(orderId, createdAt, payload);
  refreshSalesReports();

  return orderId;
}

function testSendOrderEmails() {
  const payload = buildTestPayload(CONFIG.ADMIN_EMAIL);
  const orderId = createOrderId();
  const createdAt = Utilities.formatDate(new Date(), "Asia/Taipei", "yyyy/MM/dd HH:mm:ss");

  sendOrderEmails(orderId, createdAt, payload);

  return orderId;
}

function buildTestPayload(email) {
  return {
    recipient: "Test User",
    phone: "0912345678",
    email,
    pickupStore: "Test Store | TEST001 | Test Address",
    storeId: "TEST001",
    storeName: "Test Store",
    storeAddress: "Test Address",
    items: "Test Item x1",
    itemSummary: "Test Item x1",
    subtotal: "$100",
    discount: "$0",
    shippingFee: "$0",
    total: "$100",
    totalNumber: 100,
    lineItems: [
      {
        productId: "test-product",
        name: "Test Item",
        packageLabel: "100g",
        grindLabel: "\u4e0d\u9700\u7814\u78e8",
        quantity: 1,
        unitPrice: 100,
        lineTotal: 100,
      },
    ],
    taxId: "",
    companyTitle: "",
    socialAccount: "",
    note: "Manual Apps Script test",
  };
}

function getStoreId(payload) {
  const explicitStoreId = cleanText(payload.storeId || payload.myshipStoreId);
  if (explicitStoreId) {
    return explicitStoreId;
  }

  const parts = cleanText(payload.pickupStore).split(/\||\uFF5C/).map((part) => part.trim());
  const numericPart = parts.find((part) => /^\d{6}$/.test(part));

  return numericPart || "";
}

function getShippingMethod(payload) {
  return cleanText(payload.shippingMethod || payload.pickupMethod);
}

function getShipmentCategory(payload) {
  const carrier = getShipmentCarrier(payload);

  if (carrier === "7-11") {
    return "7-11 \u8ce3\u8ca8\u4fbf";
  }

  if (carrier === "\u5168\u5bb6") {
    return "\u5168\u5bb6\u5e97\u5230\u5e97";
  }

  if (carrier === "\u9806\u8c50") {
    return "\u9806\u8c50\u5feb\u905e\u8ca8\u5230\u4ed8\u6b3e";
  }

  const method = getShippingMethod(payload);
  return method || "\u672a\u5206\u985e";
}

function getShipmentCarrier(payload) {
  if (isSelfPickup(payload)) return "預約自取";
  if (getShippingMethod(payload).includes("順豐")) return "順豐";
  const text = [
    getShippingMethod(payload),
    payload.pickupStore,
    payload.deliveryAddress,
  ].map(cleanText).join(" ");

  if (text.indexOf("7-11") !== -1 || text.indexOf("711") !== -1) {
    return "7-11";
  }

  if (text.indexOf("\u5168\u5bb6") !== -1) {
    return "\u5168\u5bb6";
  }

  if (text.indexOf("\u9806\u8c50") !== -1 || text.toLowerCase().indexOf("sf") !== -1) {
    return "\u9806\u8c50";
  }

  return "\u672a\u5206\u985e";
}

function getShipmentActionLabel(payload) {
  if (isSelfPickup(payload)) return "LINE 確認自取";
  const category = getShipmentCategory(payload);

  if (category.indexOf("7-11") !== -1) {
    return "\u532f\u5165\u8ce3\u8ca8\u4fbf";
  }

  if (category.indexOf("\u5168\u5bb6") !== -1) {
    return "\u5168\u5bb6\u5e97\u5230\u5e97\u51fa\u8ca8";
  }

  if (category.indexOf("\u9806\u8c50") !== -1) {
    return "\u9806\u8c50\u6536\u4ef6\u5730\u5740\u51fa\u8ca8";
  }

  return "\u5f85\u78ba\u8a8d\u51fa\u8ca8\u65b9\u5f0f";
}

function buildShipmentMethodColumns(payload) {
  const category = getShipmentCategory(payload);
  const destination = getShipmentDestination(payload);
  const label = [category, destination].filter(Boolean).join("\uff5c");

  return [
    category.indexOf("7-11") !== -1 ? label : "",
    category.indexOf("\u5168\u5bb6") !== -1 ? label : "",
    category.indexOf("\u9806\u8c50") !== -1 ? label : "",
  ];
}

function getShipmentDestination(payload) {
  if (isSelfPickup(payload)) return "LINE 約定時間與地點";
  if (isStorePickupPayload(payload)) {
    const storeParts = [
      cleanText(payload.pickupStore),
      cleanText(payload.storeAddress),
    ].filter(Boolean);
    return storeParts.join(" / ");
  }

  return cleanText(payload.deliveryAddress);
}

function getDefaultShipmentProcessStatus(payload) {
  if (isSelfPickup(payload)) return "待約自取";
  return isStorePickupPayload(payload) ? "\u5f85\u532f\u51fa" : "\u5f85\u5b89\u6392\u9806\u8c50";
}

function getShipmentBackgroundColor(value) {
  const text = cleanText(value);

  if (text.indexOf("7-11") !== -1) {
    return "#e8f5e9";
  }

  if (text.indexOf("\u5168\u5bb6") !== -1) {
    return "#e3f2fd";
  }

  if (text.indexOf("\u9806\u8c50") !== -1) {
    return "#fff3e0";
  }

  return "#fff8ec";
}

function isSevenElevenPayload(payload) {
  return getShipmentCarrier(payload) === "7-11";
}

function isStorePickupPayload(payload) {
  return !isSelfPickup(payload) && getShipmentCarrier(payload) !== "順豐";
}

function isSelfPickup(payload) {
  return getShippingMethod(payload) === "預約自取";
}

function normalizePhone(value) {
  return cleanText(value).replace(/\D/g, "").slice(0, 10);
}

function amountNumber(value) {
  if (typeof value === "number" && Number.isFinite(value)) {
    return Math.round(value);
  }

  const numeric = cleanText(value).replace(/[^\d.-]/g, "");
  const parsed = Number(numeric);

  return Number.isFinite(parsed) ? Math.round(parsed) : 0;
}

function formatMyShipDate(value) {
  if (value instanceof Date) {
    return Utilities.formatDate(value, "Asia/Taipei", "yyyy/M/d");
  }

  const text = cleanText(value);
  if (!text) {
    return Utilities.formatDate(new Date(), "Asia/Taipei", "yyyy/M/d");
  }

  const dateText = text.split(" ")[0].replace(/-/g, "/");
  const parts = dateText.split("/");

  if (parts.length >= 3) {
    return [parts[0], String(Number(parts[1])), String(Number(parts[2]))].join("/");
  }

  return Utilities.formatDate(new Date(), "Asia/Taipei", "yyyy/M/d");
}

function formatMyShipSortDate(value) {
  const dateText = formatMyShipDate(value);
  const parts = dateText.split("/");

  if (parts.length >= 3) {
    return [parts[0], String(Number(parts[1])).padStart(2, "0"), String(Number(parts[2])).padStart(2, "0")].join("-");
  }

  return Utilities.formatDate(new Date(), "Asia/Taipei", "yyyy-MM-dd");
}

function truncateText(value, maxLength) {
  const text = cleanText(value);

  return text.length > maxLength ? text.slice(0, maxLength) : text;
}

function createOrderId() {
  const timestamp = Utilities.formatDate(new Date(), "Asia/Taipei", "yyyyMMddHHmmss");
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, "0");

  return "ORD-" + timestamp + "-" + random;
}

function cleanText(value) {
  if (value === null || value === undefined) {
    return "";
  }

  return String(value).replace(/\r\n/g, "\n").trim();
}

function jsonResponse(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}


