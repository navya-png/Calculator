let currentInput = "";
let angleMode = "DEG";
let calculatorMode = "standard";
let justCalculated = false;

const display = document.getElementById("display");
const expression = document.getElementById("expression");
const calculator = document.querySelector(".calculator");

function updateDisplay() {
    display.textContent = currentInput || "0";
}

function setMode(mode) {
    calculatorMode = mode;

    calculator.classList.toggle(
        "scientific-mode",
        mode === "scientific"
    );

    document.getElementById("standardMode").classList.toggle(
        "active", mode === "standard"
    );

    document.getElementById("scientificMode").classList.toggle(
        "active", mode === "scientific"
    );
}

function setAngle(mode) {
    angleMode = mode;

    document.getElementById("degBtn").classList.toggle(
        "active", mode === "DEG"
    );

    document.getElementById("radBtn").classList.toggle(
        "active", mode === "RAD"
    );
}

function appendNumber(number) {
    if (justCalculated) {
        currentInput = "";
        justCalculated = false;
    }

    if (currentInput === "0") {
        currentInput = number === "00" ? "0" : number;
    } else {
        currentInput += number;
    }

    updateDisplay();
}

function appendDecimal() {
    if (justCalculated) {
        currentInput = "";
        justCalculated = false;
    }

    const lastPart = currentInput.split(/[+\-×÷()^]/).pop();

    if (!lastPart.includes(".")) {
        currentInput += ".";
    }

    updateDisplay();
}

function insertText(value) {
    if (justCalculated) {
        if (/^[+\-×÷^!%)]/.test(value)) {
            justCalculated = false;
        } else {
            currentInput = "";
            justCalculated = false;
        }
    }

    currentInput += value;
    updateDisplay();
}

function insertFunction(name) {
    if (justCalculated) {
        currentInput = "";
        justCalculated = false;
    }

    currentInput += name + "(";
    updateDisplay();
}

function clearDisplay() {
    currentInput = "";
    expression.textContent = "";
    justCalculated = false;
    updateDisplay();
}

function clearEntry() {
    if (justCalculated) {
        currentInput = "";
        justCalculated = false;
    } else {
        currentInput = currentInput.replace(
            /(?:sin|cos|tan|asin|acos|atan|sqrt|log|ln|∛\(|\d*\.?\d+|π|e|[+\-×÷^!%().])$/,
            ""
        );
    }

    updateDisplay();
}

function backspace() {
    if (justCalculated) {
        currentInput = "";
        justCalculated = false;
    } else {
        currentInput = currentInput.slice(0, -1);
    }

    updateDisplay();
}

function toggleSign() {
    if (!currentInput) {
        currentInput = "-";
    } else if (currentInput.startsWith("-")) {
        currentInput = currentInput.slice(1);
    } else {
        currentInput = "-" + currentInput;
    }

    justCalculated = false;
    updateDisplay();
}

// Tokenizer
function tokenize(input) {
    const tokens = [];
    const regex = /\s*(\d*\.?\d+(?:e[+-]?\d+)?|sin|cos|tan|asin|acos|atan|sqrt|log|ln|π|∛|e|[()+\-×÷*/^!%])/gy;

    let position = 0;

    while (position < input.length) {
        regex.lastIndex = position;
        const match = regex.exec(input);

        if (!match) {
            throw new Error("Invalid expression");
        }

        tokens.push(match[1]);
        position = regex.lastIndex;
    }

    return tokens;
}

// Scientific expression parser
function evaluate(input) {
    const tokens = tokenize(input);
    let position = 0;

    function peek() {
        return tokens[position];
    }

    function consume() {
        return tokens[position++];
    }

    function parseExpression() {
        let value = parseTerm();

        while (peek() === "+" || peek() === "-") {
            const op = consume();
            const right = parseTerm();

            value = op === "+"
                ? value + right
                : value - right;
        }

        return value;
    }

    function parseTerm() {
        let value = parseUnary();

        while (true) {
            const op = peek();

            if (op === "×" || op === "*" || op === "÷" || op === "/") {
                consume();
                const right = parseUnary();

                if ((op === "÷" || op === "/") && right === 0) {
                    throw new Error("Cannot divide by zero");
                }

                value = op === "×" || op === "*"
                    ? value * right
                    : value / right;
            } else if (
                op === "(" || op === "π" || op === "e" ||
                op === "sin" || op === "cos" || op === "tan" ||
                op === "asin" || op === "acos" || op === "atan" ||
                op === "sqrt" || op === "log" || op === "ln" ||
                op === "∛" || (op !== undefined && /^[0-9.]/.test(op))
            ) {
                value *= parseUnary();
            } else {
                break;
            }
        }

        return value;
    }

    function parseUnary() {
        if (peek() === "+") {
            consume();
            return parseUnary();
        }

        if (peek() === "-") {
            consume();
            return -parseUnary();
        }

        return parsePower();
    }

    function parsePower() {
        let value = parsePostfix();

        if (peek() === "^") {
            consume();
            value = Math.pow(value, parseUnary());
        }

        return value;
    }

    function parsePostfix() {
        let value = parsePrimary();

        while (peek() === "!" || peek() === "%") {
            const op = consume();

            if (op === "!") {
                if (!Number.isInteger(value) || value < 0 || value > 170) {
                    throw new Error("Invalid factorial");
                }

                let result = 1;

                for (let i = 2; i <= value; i++) {
                    result *= i;
                }

                value = result;
            } else {
                value /= 100;
            }
        }

        return value;
    }

    function parsePrimary() {
        const token = consume();

        if (token === undefined) {
            throw new Error("Incomplete expression");
        }

        if (token === "(") {
            const value = parseExpression();

            if (consume() !== ")") {
                throw new Error("Missing closing bracket");
            }

            return value;
        }

        if (token === "π") return Math.PI;
        if (token === "e") return Math.E;

        if (/^[0-9.]/.test(token)) {
            const number = Number(token);

            if (!Number.isFinite(number)) {
                throw new Error("Invalid number");
            }

            return number;
        }

        if (token === "∛") {
            if (consume() !== "(") {
                throw new Error("Use cube root with brackets");
            }

            const value = parseExpression();

            if (consume() !== ")") {
                throw new Error("Missing closing bracket");
            }

            return Math.cbrt(value);
        }

        const functions = [
            "sin", "cos", "tan", "asin",
            "acos", "atan", "sqrt", "log", "ln"
        ];

        if (functions.includes(token)) {
            if (consume() !== "(") {
                throw new Error("Use brackets after function");
            }

            const value = parseExpression();

            if (consume() !== ")") {
                throw new Error("Missing closing bracket");
            }

            const angle = angleMode === "DEG"
                ? value * Math.PI / 180
                : value;

            switch (token) {
                case "sin":
                    return Math.sin(angle);

                case "cos":
                    return Math.cos(angle);

                case "tan":
                    if (Math.abs(Math.cos(angle)) < 1e-12) {
                        throw new Error("Undefined tangent");
                    }
                    return Math.tan(angle);

                case "asin":
                    if (value < -1 || value > 1) {
                        throw new Error("Invalid input");
                    }
                    return angleMode === "DEG"
                        ? Math.asin(value) * 180 / Math.PI
                        : Math.asin(value);

                case "acos":
                    if (value < -1 || value > 1) {
                        throw new Error("Invalid input");
                    }
                    return angleMode === "DEG"
                        ? Math.acos(value) * 180 / Math.PI
                        : Math.acos(value);

                case "atan":
                    return angleMode === "DEG"
                        ? Math.atan(value) * 180 / Math.PI
                        : Math.atan(value);

                case "sqrt":
                    if (value < 0) {
                        throw new Error("Invalid square root");
                    }
                    return Math.sqrt(value);

                case "log":
                    if (value <= 0) {
                        throw new Error("Invalid logarithm");
                    }
                    return Math.log10(value);

                case "ln":
                    if (value <= 0) {
                        throw new Error("Invalid logarithm");
                    }
                    return Math.log(value);
            }
        }

        throw new Error("Invalid expression");
    }

    const result = parseExpression();

    if (position !== tokens.length) {
        throw new Error("Invalid expression");
    }

    if (!Number.isFinite(result)) {
        throw new Error("Math error");
    }

    return result;
}

// Result formatting
function formatResult(number) {
    if (Math.abs(number) < 1e-12) {
        number = 0;
    }

    return Number(number.toPrecision(12)).toString();
}

// Calculate
function calculate() {
    if (!currentInput) return;

    try {
        const original = currentInput;
        const result = evaluate(original);
        const formatted = formatResult(result);

        expression.textContent = original + " =";
        currentInput = formatted;
        justCalculated = true;

        updateDisplay();
        saveHistory(original, formatted);

    } catch (error) {
        display.textContent = "Error";
        expression.textContent = error.message;
        justCalculated = true;
    }
}

// History
function getHistory() {
    try {
        return JSON.parse(
            localStorage.getItem("calculatorHistory") || "[]"
        );
    } catch {
        return [];
    }
}

function saveHistory(original, result) {
    const history = getHistory();

    history.unshift({
        expression: original,
        result: result
    });

    localStorage.setItem(
        "calculatorHistory",
        JSON.stringify(history.slice(0, 20))
    );

    showHistory();
}

function showHistory() {
    const history = getHistory();
    const historyList = document.getElementById("historyList");

    if (history.length === 0) {
        historyList.textContent = "No history yet";
        return;
    }

    historyList.innerHTML = "";

    history.forEach(item => {
        const div = document.createElement("div");
        div.className = "history-item";

        const equation = document.createElement("span");
        equation.textContent = item.expression + " =";

        const result = document.createElement("strong");
        result.textContent = item.result;

        div.appendChild(equation);
        div.appendChild(result);

        historyList.appendChild(div);
    });
}

function clearHistory() {
    localStorage.removeItem("calculatorHistory");
    showHistory();
}

// Keyboard support
document.addEventListener("keydown", function(event) {
    const key = event.key;

    if (/^[0-9]$/.test(key)) {
        appendNumber(key);
    } else if (key === ".") {
        appendDecimal();
    } else if (key === "+") {
        insertText("+");
    } else if (key === "-") {
        insertText("−");
    } else if (key === "*") {
        insertText("×");
    } else if (key === "/") {
        event.preventDefault();
        insertText("÷");
    } else if (key === "^") {
        insertText("^");
    } else if (key === "(" || key === ")") {
        insertText(key);
    } else if (key === "Enter" || key === "=") {
        event.preventDefault();
        calculate();
    } else if (key === "Backspace") {
        backspace();
    } else if (key === "Escape") {
        clearDisplay();
    } else if (key === "!") {
        insertText("!");
    } else if (key === "%") {
        insertText("%");
    }
});

// Initial setup
setMode("standard");
setAngle("DEG");
showHistory();
updateDisplay();

