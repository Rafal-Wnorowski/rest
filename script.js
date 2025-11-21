class Calculator {
    constructor() {
        this.displayElement = document.querySelector('.display-text');
        this.buttons = document.querySelectorAll('.btn');
        this.currentValue = '0';
        this.previousValue = null;
        this.operation = null;
        this.waitingForOperand = false;
        this.justCalculated = false;

        this.initializeEventListeners();
    }

    initializeEventListeners() {
        this.buttons.forEach(button => {
            button.addEventListener('click', (e) => {
                const target = e.currentTarget;

                if (target.classList.contains('number')) {
                    const number = target.dataset.number;
                    if (number !== undefined) {
                        this.inputNumber(number);
                    }
                }

                const action = target.dataset.action;
                if (action) {
                    this.handleAction(action);
                }
            });
        });

        // Keyboard support
        document.addEventListener('keydown', (e) => {
            e.preventDefault();
            this.handleKeyboard(e.key);
        });
    }

    handleKeyboard(key) {
        if (key >= '0' && key <= '9') {
            this.inputNumber(key);
        } else if (key === '.' || key === ',') {
            this.handleAction('decimal');
        } else if (key === 'Enter' || key === '=') {
            this.handleAction('equals');
        } else if (key === 'Escape' || key === 'c' || key === 'C') {
            this.handleAction('clear');
        } else if (key === '+') {
            this.handleAction('add');
        } else if (key === '-') {
            this.handleAction('subtract');
        } else if (key === '*') {
            this.handleAction('multiply');
        } else if (key === '/') {
            this.handleAction('divide');
        } else if (key === '%') {
            this.handleAction('percent');
        } else if (key === 'Backspace') {
            this.backspace();
        }
    }

    inputNumber(num) {
        if (this.waitingForOperand || this.justCalculated) {
            this.currentValue = num;
            this.waitingForOperand = false;
            this.justCalculated = false;
        } else {
            this.currentValue = this.currentValue === '0' ? num : this.currentValue + num;
        }
        this.updateDisplay();
    }

    handleAction(action) {
        switch (action) {
            case 'clear':
                this.clear();
                break;
            case 'toggle-sign':
                this.toggleSign();
                break;
            case 'percent':
                this.percent();
                break;
            case 'decimal':
                this.addDecimal();
                break;
            case 'add':
            case 'subtract':
            case 'multiply':
            case 'divide':
                this.setOperation(action);
                break;
            case 'equals':
                this.calculate();
                break;
        }
    }

    clear() {
        this.currentValue = '0';
        this.previousValue = null;
        this.operation = null;
        this.waitingForOperand = false;
        this.justCalculated = false;
        this.clearOperatorHighlight();
        this.updateDisplay();
    }

    toggleSign() {
        if (this.currentValue !== '0') {
            this.currentValue = this.currentValue.startsWith('-')
                ? this.currentValue.substring(1)
                : '-' + this.currentValue;
            this.updateDisplay();
        }
    }

    percent() {
        const value = parseFloat(this.currentValue);
        this.currentValue = (value / 100).toString();
        this.updateDisplay();
    }

    addDecimal() {
        if (this.waitingForOperand) {
            this.currentValue = '0,';
            this.waitingForOperand = false;
        } else if (!this.currentValue.includes(',')) {
            this.currentValue += ',';
        }
        this.updateDisplay();
    }

    setOperation(op) {
        if (this.previousValue === null) {
            this.previousValue = this.currentValue;
        } else if (this.operation && !this.waitingForOperand) {
            this.calculate();
            this.previousValue = this.currentValue;
        }

        this.operation = op;
        this.waitingForOperand = true;
        this.justCalculated = false;

        this.highlightOperator(op);
    }

    calculate() {
        if (this.operation === null || this.previousValue === null) {
            return;
        }

        const prev = parseFloat(this.previousValue.replace(',', '.'));
        const current = parseFloat(this.currentValue.replace(',', '.'));
        let result = 0;

        switch (this.operation) {
            case 'add':
                result = prev + current;
                break;
            case 'subtract':
                result = prev - current;
                break;
            case 'multiply':
                result = prev * current;
                break;
            case 'divide':
                result = current !== 0 ? prev / current : 0;
                break;
        }

        // Format result
        this.currentValue = this.formatNumber(result);
        this.previousValue = null;
        this.operation = null;
        this.waitingForOperand = false;
        this.justCalculated = true;
        this.clearOperatorHighlight();
        this.updateDisplay();
    }

    formatNumber(num) {
        // Handle very long numbers
        if (Math.abs(num) > 999999999) {
            return num.toExponential(2).replace('.', ',');
        }

        // Round to avoid floating point errors
        const rounded = Math.round(num * 100000000) / 100000000;

        // Convert to string and replace dot with comma
        let str = rounded.toString().replace('.', ',');

        // Limit decimal places if too long
        if (str.includes(',')) {
            const parts = str.split(',');
            if (parts[1].length > 8) {
                str = parts[0] + ',' + parts[1].substring(0, 8);
            }
            // Remove trailing zeros after comma
            str = str.replace(/,?0+$/, '');
            if (str.endsWith(',')) {
                str = str.slice(0, -1);
            }
        }

        return str;
    }

    backspace() {
        if (!this.waitingForOperand && this.currentValue.length > 1) {
            this.currentValue = this.currentValue.slice(0, -1);
        } else {
            this.currentValue = '0';
        }
        this.updateDisplay();
    }

    updateDisplay() {
        this.displayElement.textContent = this.currentValue;

        // Adjust font size based on length
        const length = this.currentValue.length;
        this.displayElement.classList.remove('long', 'very-long');

        if (length > 9) {
            this.displayElement.classList.add('very-long');
        } else if (length > 6) {
            this.displayElement.classList.add('long');
        }
    }

    highlightOperator(operation) {
        this.clearOperatorHighlight();
        const operatorButton = document.querySelector(`[data-action="${operation}"]`);
        if (operatorButton) {
            operatorButton.classList.add('active');
        }
    }

    clearOperatorHighlight() {
        document.querySelectorAll('.operator').forEach(btn => {
            btn.classList.remove('active');
        });
    }
}

// Initialize calculator when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new Calculator();
});
