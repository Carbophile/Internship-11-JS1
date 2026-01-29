const operations = [
  {
    label: "+",
    shiftLabel: "!",
    params: 2,
    shiftParams: 1,
    run: (a, b) => a + b,
    shiftRun: (a) => {
      if (a < 0) return "undefined";

      let result = 1;
      for (let i = 2; i <= a; i++) {
        result *= i;
      }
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
