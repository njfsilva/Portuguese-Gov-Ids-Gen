const form = document.querySelector("#generator-form");
const numberType = document.querySelector("#number-type");
const quantity = document.querySelector("#quantity");
const nifPrefix = document.querySelector("#nif-prefix");
const nissPrefix = document.querySelector("#niss-prefix");
const nifPrefixField = document.querySelector("#nif-prefix-field");
const nissPrefixField = document.querySelector("#niss-prefix-field");
const formatted = document.querySelector("#formatted");
const resultList = document.querySelector("#result-list");
const summary = document.querySelector("#summary");
const status = document.querySelector("#status");
const copyButton = document.querySelector("#copy-results");
const downloadButton = document.querySelector("#download-results");
const validateInput = document.querySelector("#validate-input");
const validateOutput = document.querySelector("#validate-output");

const NIF_PREFIXES = ["1", "2", "5", "6", "7", "8", "9", "45"];
const NISS_PREFIXES = ["1", "2"];
const CC_ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";

let currentRows = [];

function randomInt(max) {
  return Math.floor(Math.random() * max);
}

function randomDigit() {
  return String(randomInt(10));
}

function randomDigits(length) {
  return Array.from({ length }, randomDigit).join("");
}

function choice(items) {
  return items[randomInt(items.length)];
}

function nifCheckDigit(firstEightDigits) {
  const weights = [9, 8, 7, 6, 5, 4, 3, 2];
  const sum = weights.reduce((total, weight, index) => {
    return total + Number(firstEightDigits[index]) * weight;
  }, 0);
  const control = 11 - (sum % 11);
  return control >= 10 ? "0" : String(control);
}

function generateNif(prefixValue = "random") {
  const prefix = prefixValue === "random" ? choice(NIF_PREFIXES) : prefixValue;
  const body = `${prefix}${randomDigits(8 - prefix.length)}`;
  return `${body}${nifCheckDigit(body)}`;
}

function isValidNif(value) {
  const digits = onlyDigits(value);
  if (!/^\d{9}$/.test(digits)) return false;
  if (new Set(digits).size === 1) return false;
  const prefixOk = NIF_PREFIXES.some((prefix) => digits.startsWith(prefix));
  return prefixOk && nifCheckDigit(digits.slice(0, 8)) === digits[8];
}

function nissCheckDigit(firstTenDigits) {
  const weights = [29, 23, 19, 17, 13, 11, 7, 5, 3, 2];
  const sum = weights.reduce((total, weight, index) => {
    return total + Number(firstTenDigits[index]) * weight;
  }, 0);
  return String(9 - (sum % 10));
}

function generateNiss(prefixValue = "random") {
  let body;
  let checkDigit;

  do {
    const prefix = prefixValue === "random" ? choice(NISS_PREFIXES) : prefixValue;
    body = `${prefix}${randomDigits(9)}`;
    checkDigit = nissCheckDigit(body);
  } while (checkDigit.length !== 1);

  return `${body}${checkDigit}`;
}

function isValidNiss(value) {
  const digits = onlyDigits(value);
  if (!/^[12]\d{10}$/.test(digits)) return false;
  if (new Set(digits).size === 1) return false;
  return nissCheckDigit(digits.slice(0, 10)) === digits[10];
}

function charToCcValue(char) {
  return CC_ALPHABET.indexOf(char);
}

function isValidCc(value) {
  const normalized = value.toUpperCase().replace(/[^0-9A-Z]/g, "");
  if (!/^\d{9}[0-9A-Z]{2}\d$/.test(normalized)) return false;

  let sum = 0;
  let doubleValue = false;

  for (let index = normalized.length - 1; index >= 0; index -= 1) {
    let valueAtIndex = charToCcValue(normalized[index]);
    if (valueAtIndex < 0) return false;

    if (doubleValue) {
      valueAtIndex *= 2;
      valueAtIndex = Math.floor(valueAtIndex / 10) + (valueAtIndex % 10);
    }

    sum += valueAtIndex;
    doubleValue = !doubleValue;
  }

  return sum % 10 === 0;
}

function generateCc() {
  const prefix = `${randomDigits(9)}${choice(CC_ALPHABET)}${choice(CC_ALPHABET)}`;

  for (let digit = 0; digit <= 9; digit += 1) {
    const candidate = `${prefix}${digit}`;
    if (isValidCc(candidate)) return candidate;
  }

  return generateCc();
}

function onlyDigits(value) {
  return String(value).replace(/\D/g, "");
}

function formatNif(value) {
  return value.replace(/(\d{3})(\d{3})(\d{3})/, "$1 $2 $3");
}

function formatNiss(value) {
  return value.replace(/(\d{3})(\d{6})(\d{2})/, "$1 $2 $3");
}

function formatCc(value) {
  return value.replace(/^(\d{8})(\d)([0-9A-Z]{2})(\d)$/i, "$1 $2 $3 $4");
}

function formatNumber(type, value) {
  if (!formatted.checked) return value;
  if (type === "nif") return formatNif(value);
  if (type === "niss") return formatNiss(value);
  return formatCc(value);
}

function labelForType(type) {
  if (type === "nif") return "NIF";
  if (type === "niss") return "NISS";
  return "CC";
}

function generateOne(type) {
  if (type === "nif") return generateNif(nifPrefix.value);
  if (type === "niss") return generateNiss(nissPrefix.value);
  return generateCc();
}

function renderRows(rows) {
  resultList.replaceChildren(
    ...rows.map((row, index) => {
      const item = document.createElement("li");
      const number = document.createElement("strong");
      const count = document.createElement("span");
      number.textContent = row.display;
      count.textContent = `#${String(index + 1).padStart(2, "0")}`;
      item.append(number, count);
      return item;
    })
  );
}

function updatePrefixFields() {
  const type = numberType.value;
  nifPrefixField.hidden = type !== "nif";
  nissPrefixField.hidden = type !== "niss";
}

function validateAny(value) {
  if (!value.trim()) return { valid: false, message: "Waiting for input." };
  if (isValidNif(value)) return { valid: true, message: "Valid NIF checksum." };
  if (isValidNiss(value)) return { valid: true, message: "Valid NISS checksum." };
  if (isValidCc(value)) return { valid: true, message: "Valid CC checksum." };
  return { valid: false, message: "No supported checksum matched." };
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const type = numberType.value;
  const count = Math.max(1, Math.floor(Number(quantity.value) || 1));
  const seen = new Set();
  const rows = [];

  while (rows.length < count) {
    const raw = generateOne(type);
    if (seen.has(raw)) continue;
    seen.add(raw);
    rows.push({
      type: labelForType(type),
      raw,
      display: formatNumber(type, raw)
    });
  }

  currentRows = rows;
  renderRows(rows);
  summary.textContent = `${rows.length} ${labelForType(type)} test number${rows.length === 1 ? "" : "s"} generated.`;
  status.textContent = "Ready";
});

numberType.addEventListener("change", updatePrefixFields);

copyButton.addEventListener("click", async () => {
  if (currentRows.length === 0) return;
  const text = currentRows.map((row) => row.raw).join("\n");

  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
  } else {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.append(textarea);
    textarea.select();
    document.execCommand("copy");
    textarea.remove();
  }

  status.textContent = "Copied";
});

downloadButton.addEventListener("click", () => {
  if (currentRows.length === 0) return;
  const csvRows = ["type,number", ...currentRows.map((row) => `${row.type},${row.raw}`)];
  const blob = new Blob([csvRows.join("\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "portugal-test-id-numbers.csv";
  link.click();
  URL.revokeObjectURL(url);
  status.textContent = "Downloaded";
});

validateInput.addEventListener("input", () => {
  const result = validateAny(validateInput.value);
  validateOutput.textContent = result.message;
  validateOutput.classList.toggle("valid", result.valid);
});

updatePrefixFields();
form.requestSubmit();
