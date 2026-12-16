let currentInput = "0";
let previousInput = "";
let operator = null;
let shouldResetScreen = false;

const display = document.getElementById("display");

// Display update
function updateDisplay() {
    display.textContent = currentInput;
}

// Number buttons
function appendNumber(number) {

    if (shouldResetScreen) {
        currentInput = "0";
        shouldResetScreen = false;
    }

    if (currentInput === "0") {
        currentInput = number === "00" ? "0" : number;
    } else {
        currentInput += number;
    }

    updateDisplay();
}

// Decimal button
function appendDecimal() {

    if (shouldResetScreen) {
        currentInput = "0";
        shouldResetScreen = false;
    }

    if (!currentInput.includes(".")) {
        currentInput += ".";
    }

    updateDisplay();
}

// Choose operator
function chooseOperator(selectedOperator) {

    if (operator !== null && !shouldResetScreen) {
        calculate();
    }

    previousInput = currentInput;
    operator = selectedOperator;
    shouldResetScreen = true;
}

// Calculation
function calculate() {

    if (operator === null || shouldResetScreen) {
        return;
    }

    const firstNumber = Number(previousInput);
    const secondNumber = Number(currentInput);

    let result;

    if (operator === "+") {
        result = firstNumber + secondNumber;
    }

    else if (operator === "-") {
        result = firstNumber - secondNumber;
    }

    currentInput = String(
        Number(result.toPrecision(12))
    );

    operator = null;
    previousInput = "";
    shouldResetScreen = true;

    updateDisplay();
}

// Clear all
function clearDisplay() {

    currentInput = "0";
    previousInput = "";
    operator = null;
    shouldResetScreen = false;

    updateDisplay();
}

// Clear current entry
function clearEntry() {

    currentInput = "0";
    shouldResetScreen = false;

    updateDisplay();
}

// Backspace
function backspace() {

    if (shouldResetScreen) {
        return;
    }

    currentInput = currentInput.slice(0, -1);

    if (currentInput === "" || currentInput === "-") {
        currentInput = "0";
    }

    updateDisplay();
}

// Positive / Negative
function toggleSign() {

    if (currentInput === "0") {
        return;
    }

    currentInput = currentInput.startsWith("-")
        ? currentInput.slice(1)
        : "-" + currentInput;

    updateDisplay();
}
