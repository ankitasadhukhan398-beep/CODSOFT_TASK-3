const transactionForm = document.getElementById("transactionForm");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");
const submitBtn = document.getElementById("submitBtn");

const transactionList = document.getElementById("transactionList");
const filterType = document.getElementById("filterType");
const filterCategory = document.getElementById("filterCategory");

const totalIncome = document.getElementById("totalIncome");
const totalExpenses = document.getElementById("totalExpenses");
const balance = document.getElementById("balance");

let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
let editingId = null;

// Set today's date automatically
dateInput.value = new Date().toISOString().split("T")[0];

// Save transactions in Local Storage
function saveTransactions() {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );
}

// Add or Update Transaction
transactionForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;

    if (!description || !date || !Number.isFinite(amount) || amount <= 0) {
        alert("Please enter valid transaction details!");
        return;
    }

    if (editingId !== null) {
        const transaction = transactions.find(
            item => item.id === editingId
        );

        if (transaction) {
            transaction.description = description;
            transaction.amount = amount;
            transaction.type = type;
            transaction.category = category;
            transaction.date = date;
        }

        editingId = null;
        submitBtn.textContent = "Add Transaction";

    } else {
        const newTransaction = {
            id: Date.now(),
            description,
            amount,
            type,
            category,
            date
        };

        transactions.push(newTransaction);
    }

    saveTransactions();
    transactionForm.reset();
    dateInput.value = new Date().toISOString().split("T")[0];

    displayTransactions();
});

// Calculate Financial Summary
function updateSummary() {
    const income = transactions
        .filter(item => item.type === "income")
        .reduce((sum, item) => sum + item.amount, 0);

    const expenses = transactions
        .filter(item => item.type === "expense")
        .reduce((sum, item) => sum + item.amount, 0);

    const currentBalance = income - expenses;

    totalIncome.textContent = "₹" + income.toFixed(2);
    totalExpenses.textContent = "₹" + expenses.toFixed(2);
    balance.textContent = "₹" + currentBalance.toFixed(2);
}

// Display Transaction History
function displayTransactions() {
    transactionList.innerHTML = "";

    const selectedType = filterType.value;
    const selectedCategory = filterCategory.value;

    const filteredTransactions = transactions
        .filter(item => {
            const typeMatch =
                selectedType === "all" ||
                item.type === selectedType;

            const categoryMatch =
                selectedCategory === "all" ||
                item.category === selectedCategory;

            return typeMatch && categoryMatch;
        })
        .sort((a, b) => b.date.localeCompare(a.date));

    if (filteredTransactions.length === 0) {
        transactionList.innerHTML =
            '<p class="empty-message">No transactions found!</p>';
    }

    filteredTransactions.forEach(transaction => {
        const item = document.createElement("div");
        item.className = "transaction-item";

        const info = document.createElement("div");
        info.className = "transaction-info";

        const title = document.createElement("h3");
        title.textContent = transaction.description;

        const details = document.createElement("p");
        details.textContent =
            `${transaction.category} | ${transaction.date}`;

        info.appendChild(title);
        info.appendChild(details);

        const amount = document.createElement("div");
        amount.className = "transaction-amount";

        if (transaction.type === "income") {
            amount.classList.add("income-amount");
            amount.textContent =
                "+ ₹" + transaction.amount.toFixed(2);
        } else {
            amount.classList.add("expense-amount");
            amount.textContent =
                "- ₹" + transaction.amount.toFixed(2);
        }

        const actions = document.createElement("div");
        actions.className = "transaction-actions";

        // Edit Button
        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        editBtn.className = "edit-btn";

        editBtn.addEventListener("click", function() {
            descriptionInput.value = transaction.description;
            amountInput.value = transaction.amount;
            typeInput.value = transaction.type;
            categoryInput.value = transaction.category;
            dateInput.value = transaction.date;

            editingId = transaction.id;
            submitBtn.textContent = "Update Transaction";

            descriptionInput.focus();
            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });
        });

        // Delete Button
        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.className = "delete-btn";

        deleteBtn.addEventListener("click", function() {
            if (confirm("Delete this transaction?")) {
                transactions = transactions.filter(
                    item => item.id !== transaction.id
                );

                if (editingId === transaction.id) {
                    editingId = null;
                    transactionForm.reset();
                    dateInput.value =
                        new Date().toISOString().split("T")[0];
                    submitBtn.textContent = "Add Transaction";
                }

                saveTransactions();
                displayTransactions();
            }
        });

        actions.appendChild(editBtn);
        actions.appendChild(deleteBtn);

        item.appendChild(info);
        item.appendChild(amount);
        item.appendChild(actions);

        transactionList.appendChild(item);
    });

    updateSummary();
}

// Filtering
filterType.addEventListener("change", displayTransactions);
filterCategory.addEventListener("change", displayTransactions);

// Initial Display
displayTransactions();