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

setupOperations();
