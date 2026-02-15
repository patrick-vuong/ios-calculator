const expressionEl = document.getElementById('expression');
const resultEl = document.getElementById('result');

let currentInput = '0';
let previousInput = '';
let operator = null;
let shouldResetInput = false;

function updateDisplay() {
  resultEl.textContent = currentInput;

  // Auto-shrink for long numbers
  resultEl.classList.remove('shrink-1', 'shrink-2', 'shrink-3');
  const len = currentInput.length;
  if (len > 12) resultEl.classList.add('shrink-3');
  else if (len > 9) resultEl.classList.add('shrink-2');
  else if (len > 7) resultEl.classList.add('shrink-1');

  if (operator && previousInput) {
    const opSymbol = { add: '+', subtract: '−', multiply: '×', divide: '÷' }[operator];
    expressionEl.textContent = `${previousInput} ${opSymbol}`;
  } else {
    expressionEl.textContent = '';
  }

  updateOperatorHighlight();
}

function updateOperatorHighlight() {
  document.querySelectorAll('.btn.operator').forEach(btn => {
    btn.classList.remove('active');
  });
  if (operator && shouldResetInput) {
    const btn = document.querySelector(`.btn.operator[data-action="${operator}"]`);
    if (btn) btn.classList.add('active');
  }
}

function inputDigit(digit) {
  if (shouldResetInput) {
    currentInput = digit;
    shouldResetInput = false;
  } else {
    currentInput = currentInput === '0' ? digit : currentInput + digit;
  }
}

function inputDecimal() {
  if (shouldResetInput) {
    currentInput = '0.';
    shouldResetInput = false;
    return;
  }
  if (!currentInput.includes('.')) {
    currentInput += '.';
  }
}

function handleOperator(nextOperator) {
  const value = parseFloat(currentInput);

  if (operator && !shouldResetInput) {
    const prev = parseFloat(previousInput);
    const result = calculate(prev, value, operator);
    currentInput = formatResult(result);
    previousInput = currentInput;
  } else {
    previousInput = currentInput;
  }

  operator = nextOperator;
  shouldResetInput = true;
}

function calculate(a, b, op) {
  switch (op) {
    case 'add': return a + b;
    case 'subtract': return a - b;
    case 'multiply': return a * b;
    case 'divide': return b !== 0 ? a / b : 'Error';
    default: return b;
  }
}

function formatResult(value) {
  if (value === 'Error') return 'Error';
  const str = parseFloat(value.toPrecision(12)).toString();
  return str.length > 12 ? parseFloat(value).toExponential(4) : str;
}

function handleEquals() {
  if (!operator) return;

  const value = parseFloat(currentInput);
  const prev = parseFloat(previousInput);
  const result = calculate(prev, value, operator);

  const opSymbol = { add: '+', subtract: '−', multiply: '×', divide: '÷' }[operator];
  expressionEl.textContent = `${previousInput} ${opSymbol} ${currentInput} =`;
  currentInput = formatResult(result);
  resultEl.textContent = currentInput;

  operator = null;
  previousInput = '';
  shouldResetInput = true;
  updateOperatorHighlight();
}

function clear() {
  currentInput = '0';
  previousInput = '';
  operator = null;
  shouldResetInput = false;
}

function toggleSign() {
  if (currentInput !== '0' && currentInput !== 'Error') {
    currentInput = currentInput.startsWith('-')
      ? currentInput.slice(1)
      : '-' + currentInput;
  }
}

function handlePercent() {
  currentInput = formatResult(parseFloat(currentInput) / 100);
}

// Click handler
document.querySelector('.buttons').addEventListener('click', (e) => {
  const btn = e.target.closest('.btn');
  if (!btn) return;

  const action = btn.dataset.action;

  if (currentInput === 'Error' && action !== 'clear') {
    clear();
  }

  if (/^[0-9]$/.test(action)) {
    inputDigit(action);
  } else {
    switch (action) {
      case 'decimal': inputDecimal(); break;
      case 'clear': clear(); break;
      case 'toggle-sign': toggleSign(); break;
      case 'percent': handlePercent(); break;
      case 'equals': handleEquals(); return;
      case 'add':
      case 'subtract':
      case 'multiply':
      case 'divide':
        handleOperator(action); break;
    }
  }

  updateDisplay();
});

// Keyboard support
document.addEventListener('keydown', (e) => {
  const key = e.key;

  if (key >= '0' && key <= '9') inputDigit(key);
  else if (key === '.') inputDecimal();
  else if (key === '+') handleOperator('add');
  else if (key === '-') handleOperator('subtract');
  else if (key === '*') handleOperator('multiply');
  else if (key === '/') { e.preventDefault(); handleOperator('divide'); }
  else if (key === 'Enter' || key === '=') { handleEquals(); return; }
  else if (key === 'Escape') clear();
  else if (key === '%') handlePercent();
  else if (key === 'Backspace') {
    currentInput = currentInput.length > 1 ? currentInput.slice(0, -1) : '0';
  }
  else return;

  updateDisplay();
});
