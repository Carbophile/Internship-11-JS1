const MINUTE = 60_000;
const HOUR = 3_600_000;
const DAY = 86_400_000;

const resultEl = document.querySelector("#result");
const operationsEl = document.querySelector("#operations");
const historyEl = document.querySelector("#history");
const filtersEl = document.querySelector("#filters");
const shiftButton = document.querySelector("#shiftButton");
const historyButton = document.querySelector("#historyButton");
const powerButton = document.querySelector("#powerButton");
const operationFilterEl = document.querySelector("#operationFilter");
const inputFilterEl = document.querySelector("#inputFilter");
const clearFiltersButton = document.querySelector("#clearFilters");

let shift = false;
let powerOn = true;
const history = [];
const filters = { operation: null, input: null };

const operations = [
  {
    label: "+",
    shiftLabel: "!",
    params: 2,
    shiftParams: 1,
    run: (a, b) => a + b,
    shiftRun: (a) =>
      a < 0
        ? NaN
        : Array.from({ length: a }, (_, i) => i + 1).reduce(
            (acc, n) => acc * n,
            1,
          ),
    getLabel(shift) {
      return shift ? this.shiftLabel : this.label;
    },
    getParams(shift) {
      return shift ? this.shiftParams : this.params;
    },
  },
  {
    label: "-",
    shiftLabel: "x³",
    params: 2,
    shiftParams: 1,
    run: (a, b) => a - b,
    shiftRun: (a) => a ** 3,
    getLabel(shift) {
      return shift ? this.shiftLabel : this.label;
    },
    getParams(shift) {
      return shift ? this.shiftParams : this.params;
    },
  },
  {
    label: "x",
    shiftLabel: "log",
    params: 2,
    shiftParams: 1,
    run: (a, b) => a * b,
    shiftRun: (a) => Math.log(a),
    getLabel(shift) {
      return shift ? this.shiftLabel : this.label;
    },
    getParams(shift) {
      return shift ? this.shiftParams : this.params;
    },
  },
  {
    label: "÷",
    shiftLabel: "√x",
    params: 2,
    shiftParams: 1,
    run: (a, b) => (b === 0 ? NaN : a / b),
    shiftRun: (a) => Math.sqrt(a),
    getLabel(shift) {
      return shift ? this.shiftLabel : this.label;
    },
    getParams(shift) {
      return shift ? this.shiftParams : this.params;
    },
  },
  {
    label: "x²",
    shiftLabel: "∛x",
    params: 1,
    shiftParams: 1,
    run: (a) => a ** 2,
    shiftRun: (a) => Math.cbrt(a),
    getLabel(shift) {
      return shift ? this.shiftLabel : this.label;
    },
    getParams(shift) {
      return shift ? this.shiftParams : this.params;
    },
  },
];

const getInputs = (count) => {
  const inputs = [];
  for (let i = 0; i < count; i++) {
    const val = prompt(`Enter number ${i + 1}:`);
    if (val === null || val.trim() === "") return null;
    const num = Number(val);
    if (Number.isNaN(num)) return null;
    inputs.push(num);
  }
  return inputs;
};

const executeOperation = (operation, isShift) => {
  if (!powerOn) return;

  const fn = isShift ? operation.shiftRun : operation.run;
  const paramCount = operation.getParams(isShift);
  const label = operation.getLabel(isShift);

  const inputs = getInputs(paramCount);
  if (!inputs) return;

  let result = fn(...inputs);
  if (isNaN(result)) result = "undefined";

  resultEl.textContent = result;

  history.push({
    input: paramCount === 1 ? inputs[0] : inputs,
    operation: label,
    output: result,
    time: Date.now(),
  });
  renderHistory();
};

const setupOperations = () => {
  operationsEl.innerHTML = "";
  operations.forEach((op) => {
    const button = document.createElement("button");
    button.textContent = op.getLabel(shift);
    button.onclick = () => executeOperation(op, shift);
    button.disabled = !powerOn;
    operationsEl.appendChild(button);
  });
};

const shiftState = () => {
  shift = !shift;
  setupOperations();
};

const toggleHistory = () => {
  const newState = !historyEl.hidden;
  historyEl.hidden = newState;
  filtersEl.hidden = newState;
};

const getRelativeTime = (timestamp) => {
  const diff = Date.now() - timestamp;
  if (diff < HOUR) return `${Math.floor(diff / MINUTE)}m ago`;
  if (diff < DAY) return `${Math.floor(diff / HOUR)}h ago`;
  return `${Math.floor(diff / DAY)}d ago`;
};

const renderHistory = () => {
  historyEl.innerHTML = "";
  history
    .filter(({ operation, input }) => {
      if (filters.operation && operation !== filters.operation) return false;
      if (filters.input !== null) {
        if (Array.isArray(input)) return input.includes(filters.input);
        return input === filters.input;
      }
      return true;
    })
    .slice()
    .reverse()
    .forEach(({ input, operation, output, time }) => {
      const entry = document.createElement("div");
      const inputText = Array.isArray(input) ? input.join(", ") : input;
      entry.innerHTML = `${inputText} ${operation} = ${output} <span class="time" data-time="${time}">(${getRelativeTime(time)})</span>`;
      historyEl.appendChild(entry);
    });
};

const setupOperationFilter = () => {
  const labels = new Set();
  operations.forEach((op) => {
    labels.add(op.label);
    labels.add(op.shiftLabel);
  });
  labels.forEach((label) => {
    const option = document.createElement("option");
    option.value = label;
    option.textContent = label;
    operationFilterEl.appendChild(option);
  });

  operationFilterEl.onchange = () => {
    filters.operation = operationFilterEl.value || null;
    renderHistory();
  };
};

inputFilterEl.oninput = () => {
  const val = Number(inputFilterEl.value);
  filters.input = Number.isNaN(val) ? null : val;
  renderHistory();
};

clearFiltersButton.onclick = () => {
  filters.operation = null;
  filters.input = null;
  operationFilterEl.value = "";
  inputFilterEl.value = "";
  renderHistory();
};

powerButton.onclick = () => {
  powerOn = !powerOn;
  powerButton.textContent = powerOn ? "OFF" : "ON";
  resultEl.textContent = "";
  if (!powerOn) {
    history.length = 0;
    renderHistory();
    historyEl.hidden = true;
    filtersEl.hidden = true;
  }
  setupOperations();
  shiftButton.disabled = !powerOn;
  historyButton.disabled = !powerOn;
};

setInterval(() => {
  document.querySelectorAll("#history .time").forEach((el) => {
    const time = Number(el.dataset.time);
    el.textContent = `(${getRelativeTime(time)})`;
  });
}, MINUTE);

document.addEventListener("DOMContentLoaded", () => {
  setupOperations();
  setupOperationFilter();

  shiftButton.onclick = shiftState;
  historyButton.onclick = toggleHistory;
});
