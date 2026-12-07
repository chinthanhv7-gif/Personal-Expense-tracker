// Load transactions from localStorage

let transactions = JSON.parse(
    localStorage.getItem("transactions")
) || [];

const form = document.getElementById("transaction-form");

// Save transactions to localStorage
function saveTransactions() {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );
}

form.addEventListener("submit", function(event) {

    event.preventDefault();

    const description =
        document.getElementById("description").value;

    const amount =
        Number(document.getElementById("amount").value);

    const type =
        document.getElementById("type").value;

    const category =
        document.getElementById("category").value;

    const date =
        document.getElementById("date").value;

    if (!description.trim() || amount <= 0) {

        alert("Enter valid details!");
        return;
    }

    const transaction = {

        id: Date.now(),
        description,
        amount,
        type,
        category,
        date
    };

    transactions.push(transaction);

    saveTransactions();
    displayTransactions();
    updateMonthlyReport();

    form.reset();
});

// Display transactions
function displayTransactions() {

    const list =
        document.getElementById("transaction-list");

    const filter =
        document.getElementById("filter").value;

    list.innerHTML = "";

    let income = 0;
    let expense = 0;

    // Calculate totals
    transactions.forEach(function(item) {

        if (item.type === "income") {
            income += item.amount;
        } else {
            expense += item.amount;
        }
    });

    // Apply filter
    const filtered = transactions.filter(function(item) {

        return (
            filter === "all" ||
            item.category === filter
        );
    });

    if (filtered.length === 0) {

        list.innerHTML = "<li>No transactions found.</li>";
    }

    filtered.forEach(function(item) {

        const li = document.createElement("li");

        const details = document.createElement("span");

        details.textContent =
            `${item.description} | ${item.category} | ${item.date || "Old entry"}`;

        const amount = document.createElement("span");

        amount.textContent =
            `${item.type === "income" ? "+" : "-"}₹${item.amount.toFixed(2)}`;

        amount.style.color =
            item.type === "income" ? "green" : "red";

        const button = document.createElement("button");

        button.textContent = "Delete";
        button.className = "delete-btn";

        button.addEventListener("click", function() {

            deleteTransaction(item.id);
        });

        li.append(details, amount, button);
        list.appendChild(li);
    });

    document.getElementById("income").textContent =
        "₹" + income.toFixed(2);

    document.getElementById("expense").textContent =
        "₹" + expense.toFixed(2);

    document.getElementById("balance").textContent =
        "₹" + (income - expense).toFixed(2);
}

// Delete transaction
function deleteTransaction(id) {

    transactions = transactions.filter(
        item => item.id !== id
    );

    saveTransactions();
    displayTransactions();
    updateMonthlyReport();
}

// Monthly Report
function updateMonthlyReport() {

    const selectedMonth =
        document.getElementById("month-filter").value;

    let income = 0;
    let expense = 0;
    let categories = {};

    transactions.forEach(function(item) {

        if (
            !item.date ||
            item.date.substring(0, 7) !== selectedMonth
        ) {
            return;
        }

        if (item.type === "income") {

            income += item.amount;

        } else {

            expense += item.amount;

            categories[item.category] =
                (categories[item.category] || 0) + item.amount;
        }
    });

    document.getElementById("monthly-income").textContent =
        "₹" + income.toFixed(2);

    document.getElementById("monthly-expense").textContent =
        "₹" + expense.toFixed(2);

    document.getElementById("monthly-balance").textContent =
        "₹" + (income - expense).toFixed(2);

    const chart = document.getElementById("category-chart");

    chart.innerHTML = "";

    const maxExpense =
        Math.max(1, ...Object.values(categories));

    if (Object.keys(categories).length === 0) {

        chart.textContent = "No expenses for this month.";
        return;
    }

    for (const category in categories) {

        const row = document.createElement("div");
        row.className = "chart-row";

        const label = document.createElement("div");
        label.className = "chart-label";

        const name = document.createElement("span");
        name.textContent = category;

        const value = document.createElement("span");
        value.textContent =
            "₹" + categories[category].toFixed(2);

        label.append(name, value);

        const track = document.createElement("div");
        track.className = "chart-track";

        const bar = document.createElement("div");
        bar.className = "chart-bar";

        bar.style.width =
            (categories[category] / maxExpense * 100) + "%";

        track.appendChild(bar);

        row.append(label, track);
        chart.appendChild(row);
    }
}

// Filter transactions
document.getElementById("filter")
    .addEventListener("change", displayTransactions);

// Month filter
const monthFilter = document.getElementById("month-filter");

// Set current month automatically
monthFilter.value = new Date().toISOString().slice(0, 7);

monthFilter.addEventListener("change", updateMonthlyReport);


// Download Expense Report
document.getElementById("export-btn")
    .addEventListener("click", function() {

        if (transactions.length === 0) {
            alert("No transactions available to download!");
            return;
        }

        // CSV headings
        let csv = "Description,Type,Category,Amount,Date\n";

        // Add transaction details
        transactions.forEach(function(item) {

            const row = [
                item.description,
                item.type,
                item.category,
                item.amount,
                item.date || "Old entry"
            ];

            const formattedRow = row.map(function(value) {
                let text = String(value ?? "");

                // Protect spreadsheet cells from formula execution
                if (/^[=+\-@\t\r]/.test(text)) {
                    text = "'" + text;
                }

                return '"' + text.replace(/"/g, '""') + '"';
            });

            csv += formattedRow.join(",") + "\n";
        });

        // Create CSV file
        const blob = new Blob(
            ["\uFEFF" + csv],
            { type: "text/csv;charset=utf-8;" }
        );

        const url = URL.createObjectURL(blob);

        // Download file
        const link = document.createElement("a");

        link.href = url;
        link.download = "Expense_Report.csv";

        document.body.appendChild(link);
        link.click();

        document.body.removeChild(link);

        setTimeout(function() {
            URL.revokeObjectURL(url);
        }, 1000);

        alert("Expense report downloaded successfully!");
    });


// Initial display
displayTransactions();
updateMonthlyReport();