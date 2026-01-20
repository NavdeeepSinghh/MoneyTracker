document.addEventListener("DOMContentLoaded", () => {
  setMonth();
  updateUI();
});

// Show current month
function setMonth() {
  const now = new Date();
  document.getElementById("month").innerText =
    now.toLocaleString("default", { month: "long", year: "numeric" });
}

// Save budget
function saveBudget() {
  const budget = Number(document.getElementById("budgetInput").value);
  const target = Number(document.getElementById("targetInput").value);

  if (!budget || !target) {
    alert("Enter budget and savings target");
    return;
  }

  const data = {
    month: new Date().toISOString().slice(0, 7),
    monthlyBudget: budget,
    savingsTarget: target
  };

  localStorage.setItem("budgetData", JSON.stringify(data));
  updateUI();
}

// Add expense
function addExpense() {
  const amount = Number(document.getElementById("amount").value);
  const category = document.getElementById("category").value;
  const note = document.getElementById("note").value;

  if (!amount) {
    alert("Enter a valid amount");
    return;
  }

  let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

  transactions.push({
    id: Date.now(),
    amount,
    category,
    note,
    date: new Date().toISOString().slice(0, 10)
  });

  localStorage.setItem("transactions", JSON.stringify(transactions));

  document.getElementById("amount").value = "";
  document.getElementById("note").value = "";

  updateUI();
}

// Update UI
function updateUI() {
  const budgetData = JSON.parse(localStorage.getItem("budgetData"));
  const transactions = JSON.parse(localStorage.getItem("transactions")) || [];

  if (!budgetData) return;

  const totalSpent = transactions.reduce((sum, t) => sum + t.amount, 0);
  const remaining = budgetData.monthlyBudget - totalSpent;
  const percentage = Math.min((totalSpent / budgetData.monthlyBudget) * 100, 100);

  document.getElementById("budgetAmount").innerText = `₹${budgetData.monthlyBudget}`;
  document.getElementById("spent").innerText = `₹${totalSpent}`;
  document.getElementById("remaining").innerText = `₹${remaining}`;
  document.getElementById("target").innerText = `₹${budgetData.savingsTarget}`;

  document.querySelector(".progress").style.width = `${percentage}%`;

  const status = document.getElementById("status");
  if (remaining >= budgetData.savingsTarget) {
    status.innerText = "✅ Target Achieved";
    status.className = "success";
  } else {
    status.innerText = "❌ Target Not Achieved";
    status.className = "danger";
  }

  renderExpenses(transactions);
}

// Render expenses
function renderExpenses(transactions) {
  const list = document.getElementById("expenseList");
  list.innerHTML = "";

  if (transactions.length === 0) {
    list.innerHTML = "<p>No expenses yet</p>";
    return;
  }

  transactions.slice().reverse().forEach(t => {
    const div = document.createElement("div");
    div.className = "expense-item";
    div.innerHTML = `
      <span>₹${t.amount} • ${t.category}</span>
      <button class="delete-btn" onclick="deleteExpense(${t.id})">🗑️</button>
    `;
    list.appendChild(div);
  });
}

// Delete expense
function deleteExpense(id) {
  let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
  transactions = transactions.filter(t => t.id !== id);
  localStorage.setItem("transactions", JSON.stringify(transactions));
  updateUI();
}

// Export backup
function exportData() {
  const data = {
    budgetData: JSON.parse(localStorage.getItem("budgetData")),
    transactions: JSON.parse(localStorage.getItem("transactions")) || []
  };

  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json"
  });

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "money-tracker-backup.json";
  a.click();
  URL.revokeObjectURL(url);
}
