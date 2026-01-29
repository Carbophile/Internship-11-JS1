const operations = [
  {
    label: "+",
    shiftLabel: "!",
    params: 2,
    shiftParams: 1,
    run: (a, b) => a + b,
    shiftRun: (a) => {
      if (a < 0) return NaN;
      let result = 1;
      for (let i = 2; i <= a; i++) result *= i;
      return result;
    },
  },
  {
    label: "-",
    shiftLabel: "x³",
    params: 2,
    shiftParams: 1,
    run: (a, b) => a - b,
    shiftRun: (a) => a ** 3,
  },
  {
    label: "x",
    shiftLabel: "log",
    params: 2,
    shiftParams: 1,
    run: (a, b) => a * b,
    shiftRun: (a) => Math.log(a),
  },
  {
    label: "÷",
    shiftLabel: "√x",
    params: 2,
    shiftParams: 1,
    run: (a, b) => a / b,
    shiftRun: (a) => Math.sqrt(a),
  },
  {
    label: "x²",
    shiftLabel: "∛x",
    params: 1,
    shiftParams: 1,
    run: (a) => a ** 2,
    shiftRun: (a) => Math.cbrt(a),
  },
];

let shift = false;
const history = [];

const getInputs = (count) =>
  Array.from({ length: count }, (_, i) =>
    Number(prompt(`Enter number ${i + 1}:`)),
  );

const executeOperation = (operation, isShift) => {
  const fn = isShift ? operation.shiftRun : operation.run;
  const paramCount = isShift ? operation.shiftParams : operation.params;
  const label = isShift ? operation.shiftLabel : operation.label;

  const inputs = getInputs(paramCount);
  let result = fn(...inputs);

  if (isNaN(result)) result = "undefined";

  document.querySelector("#result").textContent = result;

  history.push({
    input: paramCount === 1 ? inputs[0] : inputs,
    operation: label,
    output: result,
    time: Date.now(),
  });

  renderHistory();
};

const setupOperations = () => {
  const buttons = document.querySelector("#operations");
  buttons.innerHTML = "";

  operations.forEach((operation) => {
    const button = document.createElement("button");

    button.textContent = shift ? operation.shiftLabel : operation.label;

    button.onclick = () => executeOperation(operation, shift);

    buttons.appendChild(button);
  });
};

const shiftState = () => {
  shift = !shift;
  setupOperations();
};

const historyEl = document.querySelector("#history");

const getRelativeTime = (timestamp) => {
  const diff = Date.now() - timestamp;

  const units = [
    { limit: 3_600_000, divisor: 60_000, label: "m" },
    { limit: 86_400_000, divisor: 3_600_000, label: "h" },
    { limit: Infinity, divisor: 86_400_000, label: "d" },
  ];

  for (const { limit, divisor, label } of units) {
    if (diff < limit) {
      return `${Math.floor(diff / divisor)}${label} ago`;
    }
  }
};

setInterval(() => {
  document.querySelectorAll("#history .time").forEach((el) => {
    const time = Number(el.dataset.time);
    el.textContent = `(${getRelativeTime(time)})`;
  });
}, 60_000);

const renderHistory = () => {
  historyEl.innerHTML = "";

  history
    .filter(({ operation, input }) => {
      if (filters.operation && operation !== filters.operation) {
        return false;
      }

      if (filters.input !== null) {
        if (Array.isArray(input)) {
          return input.includes(filters.input);
        }
        return input === filters.input;
      }

      return true;
    })
    .slice()
    .reverse()
    .forEach(({ input, operation, output, time }) => {
      const entry = document.createElement("div");

      const inputText = Array.isArray(input) ? input.join(", ") : input;

      entry.innerHTML = `
        ${inputText} ${operation} = ${output}
        <span class="time" data-time="${time}">
          (${getRelativeTime(time)})
        </span>
      `;

      historyEl.appendChild(entry);
    });
};

const toggleHistory = () => {
  const newState = !historyEl.hidden;

  historyEl.hidden = newState;
  filtersEl.hidden = newState;
};

const filters = {
  operation: null,
  input: null,
};

const filtersEl = document.querySelector("#filters");

const setupOperationFilter = () => {
  const select = document.querySelector("#operationFilter");

  const labels = new Set();
  operations.forEach((op) => {
    labels.add(op.label);
    labels.add(op.shiftLabel);
  });

  labels.forEach((label) => {
    const option = document.createElement("option");
    option.value = label;
    option.textContent = label;
    select.appendChild(option);
  });

  select.onchange = () => {
    filters.operation = select.value || null;
    renderHistory();
  };
};

const inputFilterEl = document.querySelector("#inputFilter");

inputFilterEl.oninput = () => {
  const value = Number(inputFilterEl.value);
  filters.input = Number.isNaN(value) ? null : value;
  renderHistory();
};

document.querySelector("#clearFilters").onclick = () => {
  filters.operation = null;
  filters.input = null;

  document.querySelector("#operationFilter").value = "";
  document.querySelector("#inputFilter").value = "";

  renderHistory();
};

setupOperations();
setupOperationFilter();
