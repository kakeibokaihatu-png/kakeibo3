import { auth, db } from "./firebase.js";
import {
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/12.9.0/firebase-app.js";

import {
  doc,
  getDoc
} from "https://www.gstatic.com/firebasejs/12.9.0/firebase-app.js";

const welcome = document.getElementById("welcome");

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    window.location.href = "index.html";
  } else {
    const docSnap = await getDoc(doc(db, "users", user.uid));
    const data = docSnap.data();
    welcome.textContent = `${data.username} さん、ようこそ！`;
  }
});

document.getElementById("logoutBtn").onclick = async () => {
  await signOut(auth);
  window.location.href = "index.html";
};

// --------------------
// データ読み込み
// --------------------
let expenses = JSON.parse(localStorage.getItem("expenses")) || [];

let categories = JSON.parse(localStorage.getItem("categories")) || {
  income: ["給料"],
  expense: ["食費", "家賃", "光熱費"]
};

const monthPicker = document.getElementById("monthPicker");
const expenseList = document.getElementById("expenseList");
const totalDisplay = document.getElementById("total");
const viewMode = document.getElementById("viewMode");

// 今月セット
const today = new Date();
monthPicker.value = today.toISOString().slice(0, 7);

// --------------------
// カテゴリ更新
// --------------------
function updateCategoryOptions() {
  const type = document.getElementById("type").value;
  const categorySelect = document.getElementById("category");

  categorySelect.innerHTML = "";

  categories[type].forEach(cat => {
    const option = document.createElement("option");
    option.value = cat;
    option.textContent = cat;
    categorySelect.appendChild(option);
  });
}

// --------------------
// 追加処理
// --------------------
document.getElementById("addBtn").addEventListener("click", () => {
  const amount = document.getElementById("amount").value;
  const memo = document.getElementById("memo").value;
  const category = document.getElementById("category").value;
  const type = document.getElementById("type").value;
  const month = monthPicker.value;

  if (!amount || amount <= 0) {
    alert("正しい金額を入力してください");
    return;
  }

  const record = {
    id: Date.now(),
    month,
    amount: Number(amount),
    category,
    type,
    memo
  };

  expenses.push(record);
  localStorage.setItem("expenses", JSON.stringify(expenses));

  document.getElementById("amount").value = "";
  document.getElementById("memo").value = "";

  renderView();
});

// --------------------
// カテゴリ追加
// --------------------
document.getElementById("addCategoryBtn").addEventListener("click", () => {
  const type = document.getElementById("type").value;
  const newCategory = document.getElementById("newCategory").value.trim();

  if (!newCategory) return;

  if (!categories[type].includes(newCategory)) {
    categories[type].push(newCategory);
    localStorage.setItem("categories", JSON.stringify(categories));
  }

  document.getElementById("newCategory").value = "";
  updateCategoryOptions();
});

// --------------------
// 削除
// --------------------
function deleteRecord(id) {
  expenses = expenses.filter(e => e.id !== id);
  localStorage.setItem("expenses", JSON.stringify(expenses));
  renderView();
}

// --------------------
// 編集
// --------------------
function editRecord(id) {
  const record = expenses.find(e => e.id === id);

  const newAmount = prompt("新しい金額", record.amount);
  if (newAmount === null) return;

  const newMemo = prompt("新しいメモ", record.memo || "");
  if (newMemo === null) return;

  record.amount = Number(newAmount);
  record.memo = newMemo;

  localStorage.setItem("expenses", JSON.stringify(expenses));
  renderView();
}

// --------------------
// 月間表示
// --------------------
function displayMonthly() {
  expenseList.innerHTML = "";

  const selectedMonth = monthPicker.value;
  const filtered = expenses.filter(e => e.month === selectedMonth);

  let totalIncome = 0;
  let totalExpense = 0;

  const incomeTitle = document.createElement("h3");
  incomeTitle.textContent = "【収入】";
  expenseList.appendChild(incomeTitle);

  filtered.filter(e => e.type === "income").forEach(e => {
    expenseList.appendChild(createRecordElement(e, true));
    totalIncome += e.amount;
  });

  const expenseTitle = document.createElement("h3");
  expenseTitle.textContent = "【支出】";
  expenseList.appendChild(expenseTitle);

  filtered.filter(e => e.type === "expense").forEach(e => {
    expenseList.appendChild(createRecordElement(e, false));
    totalExpense += e.amount;
  });

  totalDisplay.innerHTML = `
    収入: ¥${totalIncome}<br>
    支出: ¥${totalExpense}<br>
    差額: ¥${totalIncome - totalExpense}
  `;
}

// --------------------
// 年間表示
// --------------------
function displayYearly() {
  expenseList.innerHTML = "";
  totalDisplay.innerHTML = "";

  const selectedYear = monthPicker.value.slice(0, 4);

  const yearlyData = expenses.filter(e =>
    e.month.startsWith(selectedYear)
  );

  let totalIncome = 0;
  let totalExpense = 0;
  const monthlySummary = {};

  yearlyData.forEach(e => {
    if (!monthlySummary[e.month]) {
      monthlySummary[e.month] = { income: 0, expense: 0 };
    }

    if (e.type === "income") {
      totalIncome += e.amount;
      monthlySummary[e.month].income += e.amount;
    } else {
      totalExpense += e.amount;
      monthlySummary[e.month].expense += e.amount;
    }
  });

  expenseList.innerHTML = `
    <h3>【年間合計】</h3>
    収入: ¥${totalIncome}<br>
    支出: ¥${totalExpense}<br>
    差額: ¥${totalIncome - totalExpense}
    <hr>
    <h3>【月別内訳】</h3>
  `;

  Object.keys(monthlySummary).sort().forEach(month => {
    const div = document.createElement("div");
    div.innerHTML = `
      ${month}<br>
      収入: ¥${monthlySummary[month].income}
      支出: ¥${monthlySummary[month].expense}
      差額: ¥${monthlySummary[month].income - monthlySummary[month].expense}
      <hr>
    `;
    expenseList.appendChild(div);
  });
}

// --------------------
// レコード生成
// --------------------
function createRecordElement(record, isIncome) {
  const div = document.createElement("div");
  div.className = "record";

  const main = document.createElement("div");
  main.textContent =
    `${record.category} ${isIncome ? "+" : "-"}¥${record.amount}`;
  main.className = isIncome ? "income" : "expense";

  const memo = document.createElement("div");
  memo.textContent = record.memo ? `メモ: ${record.memo}` : "メモ: なし";
  memo.style.fontSize = "13px";
  memo.style.color = "#555";

  const editBtn = document.createElement("button");
  editBtn.textContent = "編集";
  editBtn.onclick = () => editRecord(record.id);

  const deleteBtn = document.createElement("button");
  deleteBtn.textContent = "削除";
  deleteBtn.onclick = () => deleteRecord(record.id);

  div.appendChild(main);
  div.appendChild(memo);
  div.appendChild(editBtn);
  div.appendChild(deleteBtn);

  return div;
}

// --------------------
// 表示切替
// --------------------
function renderView() {
  if (viewMode.value === "monthly") {
    displayMonthly();
  } else {
    displayYearly();
  }
}

viewMode.addEventListener("change", renderView);
monthPicker.addEventListener("change", renderView);
document.getElementById("type").addEventListener("change", updateCategoryOptions);

// 初期化
updateCategoryOptions();
renderView();

