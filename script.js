(function (global) {
  "use strict";

  const SYSTEMS = {
    1: { name: "Decimal", base: 10, hint: "Digits 0–9", placeholder: "e.g. 255" },
    2: { name: "Binary", base: 2, hint: "Only 0 and 1", placeholder: "e.g. 11111111" },
    3: { name: "Octal", base: 8, hint: "Digits 0–7", placeholder: "e.g. 377" },
    4: { name: "Hexadecimal", base: 16, hint: "0–9 and A–F", placeholder: "e.g. FF" },
    5: { name: "Gray Code", base: null, hint: "Only 0 and 1", placeholder: "e.g. 1011" },
    6: { name: "BCD", base: null, hint: "Groups of 4 bits (0000–1001); spaces okay", placeholder: "e.g. 0011 0101" }
  };

  const SYSTEMS_ORDER = [1, 2, 3, 4, 5, 6];

  function fail(message) {
    return { ok: false, error: message };
  }

  function normalizeInput(value, source) {
    let cleaned = String(value).trim();
    if (source === 6) cleaned = cleaned.replace(/[\s_]/g, "");
    if (!cleaned) return fail("Enter a number first.");

    if (source === 1 && !/^[0-9]+$/.test(cleaned)) {
      return fail("Decimal can only contain digits 0–9.");
    }
    if ((source === 2 || source === 5) && !/^[01]+$/.test(cleaned)) {
      return fail(source === 2 ? "Binary can only contain 0 and 1." : "Gray code can only contain 0 and 1.");
    }
    if (source === 3 && !/^[0-7]+$/.test(cleaned)) {
      return fail("Octal can only contain digits 0–7.");
    }
    if (source === 4 && !/^[0-9A-Fa-f]+$/.test(cleaned)) {
      return fail("Hexadecimal can contain 0–9 and A–F.");
    }
    if (source === 6) {
      if (!/^[01]+$/.test(cleaned)) return fail("BCD can only contain 0 and 1.");
      if (cleaned.length % 4 !== 0) return fail("BCD length must be a multiple of 4 bits.");
      for (let i = 0; i < cleaned.length; i += 4) {
        if (cleaned.slice(i, i + 4) > "1001") {
          return fail("Each BCD group must be between 0000 and 1001.");
        }
      }
    }

    return { ok: true, value: cleaned };
  }

  function binaryToGray(binary) {
    let gray = binary[0];
    for (let i = 1; i < binary.length; i++) {
      gray += binary[i - 1] === binary[i] ? "0" : "1";
    }
    return gray;
  }

  function grayToBinary(gray) {
    let binary = gray[0];
    for (let i = 1; i < gray.length; i++) {
      binary += binary[i - 1] === gray[i] ? "0" : "1";
    }
    return binary;
  }

  function toDecimal(value, source) {
    const normalized = normalizeInput(value, source);
    if (!normalized.ok) throw new Error(normalized.error);

    const v = normalized.value;
    if (source === 1) return BigInt(v);
    if (source === 2) return BigInt("0b" + v);
    if (source === 3) return BigInt("0o" + v);
    if (source === 4) return BigInt("0x" + v);
    if (source === 5) return BigInt("0b" + grayToBinary(v));

    let decimal = "";
    for (let i = 0; i < v.length; i += 4) {
      const digit = parseInt(v.slice(i, i + 4), 2);
      if (digit > 9) throw new Error("Each BCD group must be between 0000 and 1001.");
      decimal += digit;
    }
    return BigInt(decimal || "0");
  }

  function fromDecimal(value, target) {
    if (target === 1) return value.toString();
    if (target === 2) return value.toString(2);
    if (target === 3) return value.toString(8);
    if (target === 4) return value.toString(16).toUpperCase();
    if (target === 5) return binaryToGray(value.toString(2));
    if (target === 6) {
      return value.toString().split("").map((digit) => Number(digit).toString(2).padStart(4, "0")).join("");
    }
    throw new Error("Unknown target number system.");
  }

  function convert(value, source, target) {
    try {
      const decimal = toDecimal(value, source);
      return {
        ok: true,
        result: fromDecimal(decimal, target),
        decimal: decimal.toString()
      };
    } catch (error) {
      return { ok: false, error: error.message || "Invalid input." };
    }
  }

  function allFormats(value, source) {
    const decimal = toDecimal(value, source);
    return SYSTEMS_ORDER.map((system) => ({
      system,
      name: SYSTEMS[system].name,
      value: fromDecimal(decimal, system)
    }));
  }

  const api = {
    SYSTEMS,
    SYSTEMS_ORDER,
    normalizeInput,
    grayToBinary,
    binaryToGray,
    toDecimal,
    fromDecimal,
    convert,
    allFormats
  };

  global.LogicConverter = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;

  if (typeof document === "undefined") return;

  function init() {
    const input = document.getElementById("numberInput");
    const sourceSelect = document.getElementById("sourceSelect");
    const targetSelect = document.getElementById("targetSelect");
    const modeHint = document.getElementById("modeHint");
    const inputHelper = document.getElementById("inputHelper");
    const convertBtn = document.getElementById("convertBtn");
    const clearBtn = document.getElementById("clearBtn");
    const swapBtn = document.getElementById("swapBtn");
    const errorBox = document.getElementById("error");
    const resultValue = document.getElementById("resultValue");
    const resultMeta = document.getElementById("resultMeta");
    const copyBtn = document.getElementById("copyBtn");
    const formatsEl = document.getElementById("allFormats");
    const exampleChips = document.getElementById("exampleChips");
    const toastEl = document.getElementById("toast");

    let lastResult = "";
    let toastTimer = null;

    function systemLabel(system) {
      const systemInfo = SYSTEMS[system];
      return systemInfo.base ? `${systemInfo.name} (${systemInfo.base})` : systemInfo.name;
    }

    function updateHints() {
      const sourceNumber = Number(sourceSelect.value);
      const targetNumber = Number(targetSelect.value);
      if (!sourceNumber || !targetNumber || !SYSTEMS[sourceNumber] || !SYSTEMS[targetNumber]) {
        inputHelper.textContent = "Choose a number system";
        input.placeholder = "Enter a number";
        modeHint.textContent = "From → To";
        return;
      }
      const sourceInfo = SYSTEMS[sourceNumber];
      const targetInfo = SYSTEMS[targetNumber];
      inputHelper.textContent = sourceInfo.hint;
      input.placeholder = sourceInfo.placeholder;
      modeHint.textContent = `${systemLabel(sourceNumber)} → ${systemLabel(targetNumber)}`;
    }

    function showError(message) {
      errorBox.textContent = message;
      errorBox.hidden = false;
      resultValue.textContent = "—";
      resultMeta.textContent = "Fix the input to see the result.";
      copyBtn.disabled = true;
      formatsEl.innerHTML = "";
    }

    function hideError() {
      errorBox.hidden = true;
      errorBox.textContent = "";
    }

    function clearResult() {
      lastResult = "";
      resultValue.textContent = "—";
      resultMeta.textContent = "Enter a number and press Convert.";
      copyBtn.disabled = true;
      formatsEl.innerHTML = "";
    }

    function renderFormats(value, source) {
      const formats = allFormats(value, source);
      formatsEl.innerHTML = formats
        .map((format) => `
          <div class="format-card">
            <div class="format-label">${format.name}</div>
            <div class="format-value">${format.value}</div>
          </div>
        `)
        .join("");
    }

    function performConvert() {
      const source = Number(sourceSelect.value);
      const target = Number(targetSelect.value);
      if (!source || !target || !SYSTEMS[source] || !SYSTEMS[target]) {
        showError("Choose both a From and a To number system.");
        return;
      }
      const raw = input.value;
      const result = convert(raw, source, target);

      if (!result.ok) {
        showError(result.error);
        return;
      }

      lastResult = result.result;
      hideError();
      resultValue.textContent = result.result;
      resultMeta.textContent = `${systemLabel(source)} ${raw.trim()} → ${systemLabel(target)} ${result.result}  ·  decimal ${result.decimal}`;
      copyBtn.disabled = false;
      renderFormats(raw, source);
    }

    function clearAll() {
      input.value = "";
      sourceSelect.value = "";
      targetSelect.value = "";
      updateHints();
      hideError();
      clearResult();
      input.focus();
    }

    function swap() {
      const oldSource = sourceSelect.value;
      const oldTarget = targetSelect.value;
      sourceSelect.value = oldTarget;
      targetSelect.value = oldSource;

      if (lastResult) {
        input.value = lastResult;
        performConvert();
      } else {
        updateHints();
      }
    }

    function toast(message) {
      toastEl.textContent = message;
      toastEl.classList.add("show");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toastEl.classList.remove("show"), 1800);
    }

    async function copyResult() {
      if (!lastResult) return;
      try {
        await navigator.clipboard.writeText(lastResult);
      } catch (error) {
        const helper = document.createElement("textarea");
        helper.value = lastResult;
        helper.setAttribute("readonly", "");
        helper.style.position = "fixed";
        helper.style.opacity = "0";
        document.body.appendChild(helper);
        helper.select();
        document.execCommand("copy");
        helper.remove();
      }
      copyBtn.textContent = "Copied";
      toast("Copied to clipboard");
      setTimeout(() => { copyBtn.textContent = "Copy"; }, 1600);
    }

    const examples = [
      { label: "255 → Binary", value: "255", source: 1, target: 2 },
      { label: "FF → Decimal", value: "FF", source: 4, target: 1 },
      { label: "1011 → Gray", value: "1011", source: 2, target: 5 },
      { label: "BCD 0011 0101 → Decimal", value: "0011 0101", source: 6, target: 1 },
      { label: "377 → Binary", value: "377", source: 3, target: 2 },
      { label: "1101 → Binary", value: "1101", source: 5, target: 2 }
    ];

    exampleChips.innerHTML = examples
      .map(
        (example, index) =>
          `<button class="chip" type="button" data-index="${index}">${example.label}</button>`
      )
      .join("");

    exampleChips.addEventListener("click", (event) => {
      const button = event.target.closest(".chip");
      if (!button) return;
      const example = examples[Number(button.dataset.index)];
      sourceSelect.value = String(example.source);
      targetSelect.value = String(example.target);
      input.value = example.value;
      updateHints();
      performConvert();
    });

    convertBtn.addEventListener("click", performConvert);
    clearBtn.addEventListener("click", clearAll);
    swapBtn.addEventListener("click", swap);
    copyBtn.addEventListener("click", copyResult);

    sourceSelect.addEventListener("change", () => {
      updateHints();
      clearResult();
      hideError();
    });
    targetSelect.addEventListener("change", () => {
      updateHints();
      clearResult();
      hideError();
    });

    input.addEventListener("input", () => {
      updateHints();
      clearResult();
      hideError();
    });

    updateHints();
  }

  init();
})(typeof window !== "undefined" ? window : globalThis);