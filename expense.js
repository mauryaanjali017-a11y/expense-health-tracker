// ==========================================
// EXPENSE TRACKER - CLEAN VERSION
// ==========================================

// -------------------------------
// Local Storage
// -------------------------------

let budgets = JSON.parse(localStorage.getItem("budgets")) || {};
let expenses = JSON.parse(localStorage.getItem("expenses")) || [];

// -------------------------------
// State
// -------------------------------

let editId = null;
let lastBudgetAlert = false;

// -------------------------------
// Elements
// -------------------------------

const budgetMonth = document.getElementById("budgetMonth");
const budgetInput = document.getElementById("budgetInput");

const saveBudget = document.getElementById("saveBudget");
const editBudget = document.getElementById("editBudget");

const budgetDisplay = document.getElementById("budgetDisplay");
const spentDisplay = document.getElementById("spentDisplay");
const remainingDisplay = document.getElementById("remainingDisplay");

const expenseForm = document.getElementById("expenseForm");

const expenseName = document.getElementById("expenseName");
const category = document.getElementById("category");
const amount = document.getElementById("amount");
const buyDate = document.getElementById("buyDate");
const finishDate = document.getElementById("finishDate");
const payment = document.getElementById("payment");
const note = document.getElementById("note");

const expenseTable = document.getElementById("expenseTable");
const search = document.getElementById("search");

// -------------------------------
// Month Setup
// -------------------------------

const currentMonth = new Date().toISOString().slice(0, 7);
budgetMonth.value = currentMonth;

// -------------------------------
// Storage Helpers
// -------------------------------

function saveBudgets() {
    localStorage.setItem("budgets", JSON.stringify(budgets));
}

function saveExpenses() {
    localStorage.setItem("expenses", JSON.stringify(expenses));
}

// -------------------------------
// Calculations
// -------------------------------

function getSpent(month) {
    return expenses
        .filter(e => e.month === month)
        .reduce((sum, e) => sum + Number(e.amount), 0);
}

// -------------------------------
// Dashboard
// -------------------------------

function updateDashboard() {
    const month = budgetMonth.value;
    const budget = budgets[month] || 0;
    const spent = getSpent(month);
    const remaining = budget - spent;

    budgetDisplay.innerText = "₹" + budget.toLocaleString();
    spentDisplay.innerText = "₹" + spent.toLocaleString();
    remainingDisplay.innerText = "₹" + remaining.toLocaleString();

    checkBudgetWarning(month, budget, spent);
}

// -------------------------------
// Budget Load
// -------------------------------

function loadBudget() {
    const month = budgetMonth.value;
    budgetInput.value = budgets[month] || "";
    updateDashboard();
}

// -------------------------------
// Save Budget
// -------------------------------

saveBudget.addEventListener("click", () => {
    const month = budgetMonth.value;
    const value = Number(budgetInput.value);

    if (value <= 0) return alert("Invalid budget");

    budgets[month] = value;
    saveBudgets();

    updateDashboard();
    alert("Budget Saved");
});

// -------------------------------
// Edit Budget
// -------------------------------

editBudget.addEventListener("click", () => {
    const month = budgetMonth.value;
    if (!budgets[month]) return alert("No budget found");
    budgetInput.focus();
});

// -------------------------------
// Month Change
// -------------------------------

budgetMonth.addEventListener("change", () => {
    loadBudget();
    displayExpenses();
});

// -------------------------------
// Add / Edit Expense
// -------------------------------

expenseForm.addEventListener("submit", (e) => {
    e.preventDefault();

    if (!expenseName.value || !amount.value) {
        return alert("Fill required fields");
    }

    if (editId) {
        const exp = expenses.find(e => e.id === editId);
        if (exp) {
            Object.assign(exp, {
                name: expenseName.value,
                category: category.value,
                amount: Number(amount.value),
                buying: buyDate.value,
                finish: finishDate.value,
                payment: payment.value,
                note: note.value
            });
        }
        editId = null;
    } else {
        expenses.push({
            id: Date.now(),
            month: budgetMonth.value,
            name: expenseName.value,
            category: category.value,
            amount: Number(amount.value),
            buying: buyDate.value,
            finish: finishDate.value,
            payment: payment.value,
            note: note.value
        });
    }

    saveExpenses();
    expenseForm.reset();

    loadBudget();
    updateDashboard();
    displayExpenses();
});

// -------------------------------
// Display Expenses
// -------------------------------

function displayExpenses() {
    expenseTable.innerHTML = "";

    const month = budgetMonth.value;

    expenses
        .filter(e => e.month === month)
        .forEach(e => {
            expenseTable.innerHTML += `
            <tr>
                <td>${e.name}</td>
                <td>${e.category}</td>
                <td>₹${e.amount}</td>
                <td>${e.buying || "-"}</td>
                <td>${e.finish || "-"}</td>
                <td>${e.payment}</td>
                <td>
                    <button onclick="editExpense(${e.id})">Edit</button>
                    <button onclick="deleteExpense(${e.id})">Delete</button>
                </td>
            </tr>`;
        });
}

// -------------------------------
// Delete Expense
// -------------------------------

function deleteExpense(id) {
    if (!confirm("Delete expense?")) return;

    expenses = expenses.filter(e => e.id !== id);
    saveExpenses();

    updateDashboard();
    displayExpenses();
}

// -------------------------------
// Edit Expense
// -------------------------------

function editExpense(id) {
    const e = expenses.find(x => x.id === id);
    if (!e) return;

    expenseName.value = e.name;
    category.value = e.category;
    amount.value = e.amount;
    buyDate.value = e.buying;
    finishDate.value = e.finish;
    payment.value = e.payment;
    note.value = e.note;

    editId = id;
}

// -------------------------------
// Search
// -------------------------------

search.addEventListener("keyup", () => {
    const val = search.value.toLowerCase();
    [...expenseTable.rows].forEach(row => {
        row.style.display =
            row.innerText.toLowerCase().includes(val)
                ? ""
                : "none";
    });
});

// -------------------------------
// Budget Warning (fixed spam)
// -------------------------------

function checkBudgetWarning(month, budget, spent) {
    if (budget <= 0) return;

    const key = month + "_warn";

    if (spent >= budget && !lastBudgetAlert) {
        alert("⚠️ Budget exceeded!");
        lastBudgetAlert = true;
    } else if (spent >= budget * 0.8 && !sessionStorage.getItem(key)) {
        alert("⚠️ 80% budget used");
        sessionStorage.setItem(key, "1");
    }
}

// -------------------------------
// INIT
// -------------------------------

loadBudget();
updateDashboard();
displayExpenses();