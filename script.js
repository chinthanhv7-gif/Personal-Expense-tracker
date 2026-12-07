let transactions = JSON.parse(
    localStorage.getItem("transactions")
) || [];

const form = document.getElementById("transaction-form");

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

    if (!description.trim() || amount <= 0) {
        alert("Enter valid details!");
        return;
    }

    const transaction = {
        id: Date.now(),
        description,
        amount,
        type,
        category
    };

    transactions.push(transaction);

    saveTransactions();
    form.reset();
    displayTransactions();
});

function saveTransactions() {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );
}

function displayTransactions() {

    const list =
        document.getElementById("transaction-list");

    list.innerHTML = "";

    let income = 0;
    let expense = 0;

    transactions.forEach(function(item) {

        if (item.type === "income") {
            income += item.amount;
        } else {
            expense += item.amount;
        }

        const li = document.createElement("li");

        const details = document.createElement("span");
        details.textContent =
            `${item.description} (${item.category})`;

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

    if (transactions.length === 0) {
        list.innerHTML = "<li>No transactions yet.</li>";
    }

    document.getElementById("income").textContent =
        "₹" + income.toFixed(2);

    document.getElementById("expense").textContent =
        "₹" + expense.toFixed(2);

    document.getElementById("balance").textContent =
        "₹" + (income - expense).toFixed(2);
}

function deleteTransaction(id) {

    transactions = transactions.filter(
        item => item.id !== id
    );

    saveTransactions();
    displayTransactions();
}

displayTransactions();