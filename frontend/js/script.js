let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

function updateDashboard() {
    let totalIncome = 0;
    let totalExpense = 0;

    transactions.forEach(item => {
        if (item.type === "income") {
            totalIncome += item.amount;
        } else {
            totalExpense += item.amount;
        }
    });
    const incomeList = document.querySelector("#incomeSection");

if (incomeList) {
    const incomeItems = transactions.filter(item => item.type === "income");

    incomeList.innerHTML = "<h2>Income</h2>";

    if (incomeItems.length === 0) {
        incomeList.innerHTML += "<p>No income transactions yet.</p>";
    } else {
        incomeItems.forEach(item => {
            incomeList.innerHTML += `
                <p>${item.name} - ₹${item.amount.toFixed(2)}</p>
            `;
        });
    }
}
// EXPENSES CODE
const expenseList = document.querySelector("#expensesSection");

    if (expenseList) {
        const expenseItems = transactions.filter(item => item.type === "expense");

        expenseList.innerHTML = "<h2>Expenses</h2>";

        if (expenseItems.length === 0) {
            expenseList.innerHTML += "<p>No expense transactions yet.</p>";
        } else {
            expenseItems.forEach(item => {
                expenseList.innerHTML += `
                    <p>${item.name} - ₹${item.amount.toFixed(2)}</p>
                `;
            });
        }
    }
const analyticsIncome = document.getElementById("analyticsIncome");
    const analyticsExpense = document.getElementById("analyticsExpense");
    const analyticsBalance = document.getElementById("analyticsBalance");

    if (analyticsIncome && analyticsExpense && analyticsBalance) {
        analyticsIncome.textContent = "Total Income: ₹" + totalIncome.toFixed(2);
        analyticsExpense.textContent = "Total Expenses: ₹" + totalExpense.toFixed(2);
        analyticsBalance.textContent = "Balance: ₹" + (totalIncome - totalExpense).toFixed(2);
    }
    document.getElementById("totalIncome").textContent =
        "₹" + totalIncome.toFixed(2);

    document.getElementById("totalExpense").textContent =
        "₹" + totalExpense.toFixed(2);

    document.getElementById("totalBalance").textContent =
        "₹" + (totalIncome - totalExpense).toFixed(2);

    const list = document.getElementById("transactionList");
    list.innerHTML = "";

    if (transactions.length === 0) {
        list.innerHTML =
            '<tr><td colspan="4">No transactions yet.</td></tr>';
        return;
    }

    transactions.forEach(item => {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${item.name}</td>
            <td>${item.category}</td>
            <td>${item.date}</td>
            <td>₹${item.amount.toFixed(2)}</td>
        `;

        list.appendChild(row);
    });
}

function addTransaction(type) {
    const name = prompt("Enter transaction name:");
    if (!name) return;

    const amount = Number(prompt("Enter amount:"));

    if (!Number.isFinite(amount) || amount <= 0) {
        alert("Enter a valid amount.");
        return;
    }

    const category = prompt("Enter category:");
    if (!category) return;

    transactions.unshift({
        name,
        amount,
        category,
        date: new Date().toLocaleDateString("en-IN"),
        type
    });

    localStorage.setItem("transactions", JSON.stringify(transactions));

    updateDashboard();
}
if (document.getElementById("transactionForm")) {

document.getElementById("addIncomeBtn").addEventListener("click", () => {
    document.getElementById("transactionType").value = "income";
    document.getElementById("transactionFormSection").scrollIntoView({ behavior: "smooth" });
});

document.getElementById("addExpenseBtn").addEventListener("click", () => {
    document.getElementById("transactionType").value = "expense";
    document.getElementById("transactionFormSection").scrollIntoView({ behavior: "smooth" });
});

document.getElementById("transactionForm").addEventListener("submit", async function(event) {
    event.preventDefault();

    const userId = localStorage.getItem("userId");

    if (!userId) {
        alert("Please login first.");
        return;
    }

    const type = document.getElementById("transactionType").value;
    const name = document.getElementById("transactionName").value.trim();
    const amount = Number(document.getElementById("transactionAmount").value);
    const category = document.getElementById("transactionCategory").value;

    if (!name || !Number.isFinite(amount) || amount <= 0 || !category) {
        alert("Please enter valid transaction details.");
        return;
    }

    try {
        const response = await fetch(
            `http://localhost:5000/api/transactions/${userId}`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name: name,
                    amount: amount,
                    category: category,
                    type: type,
                    transactionDate: new Date().toISOString().split("T")[0]
                })
            }
        );

        const result = await response.json();

        if (response.ok) {
            transactions.unshift({
                name: name,
                amount: amount,
                category: category,
                date: new Date().toLocaleDateString("en-IN"),
                type: type
            });

            localStorage.setItem("transactions", JSON.stringify(transactions));

            updateDashboard();
            this.reset();

            alert("Transaction saved successfully!");
        } else {
            alert(result.message || "Could not save transaction.");
        }

    } catch (error) {
        alert("Cannot connect to the Java backend.");
    }
});

updateDashboard();
}

// REGISTER USER
const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const name = document.getElementById("registerName").value;
        const email = document.getElementById("registerEmail").value;
        const password = document.getElementById("registerPassword").value;
        const confirmPassword = document.getElementById("confirmPassword").value;

        if (password !== confirmPassword) {
            alert("Passwords do not match!");
            return;
        }

        try {
            const response = await fetch("http://localhost:5000/api/users/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ name, email, password })
            });

            const result = await response.json();

            if (response.ok) {
                alert("Registration successful! Please login.");
                window.location.href = "login.html";
            } else {
                alert(result.message);
            }
        } catch (error) {
            alert("Cannot connect to the backend.");
        }
    });
}

// LOGIN USER
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const email = document.getElementById("loginEmail").value;
        const password = document.getElementById("loginPassword").value;

        try {
            const response = await fetch("http://localhost:5000/api/users/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ email, password })
            });

            const result = await response.json();

            if (response.ok) {
                localStorage.setItem("userId", result.id);
                localStorage.setItem("userName", result.name);

                alert("Login successful!");
                window.location.href = "dashboard.html";
            } else {
                alert(result.message);
            }
        } catch (error) {
            alert("Cannot connect to the backend.");
        }
    });
}

async function loadTransactionsFromDatabase() {

    const userId = localStorage.getItem("userId");

    if (!userId) {
        return;
    }

    try {
        const response = await fetch(
            `http://localhost:5000/api/transactions/${userId}`
        );

        if (!response.ok) {
            alert("Could not load transactions.");
            return;
        }

        const data = await response.json();

        transactions = data.map(item => ({
            name: item.name,
            amount: Number(item.amount),
            category: item.category,
            date: item.transactionDate,
            type: item.type
        }));

        localStorage.setItem("transactions", JSON.stringify(transactions));

        updateDashboard();

    } catch (error) {
        alert("Cannot connect to the backend.");
    }
}

if (document.getElementById("transactionForm")) {
    loadTransactionsFromDatabase();
}

// LOGOUT
function logout() {
    localStorage.removeItem("userId");
    localStorage.removeItem("userName");
    localStorage.removeItem("transactions");

    alert("Logged out successfully!");

    window.location.href = "login.html";
}