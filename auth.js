import { auth, db } from "./firebase.js";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/12.9.0/firebase-app.js";

import {
  doc,
  setDoc
} from "https://www.gstatic.com/firebasejs/12.9.0/firebase-app.js";

// 🔐 ログイン
const loginBtn = document.getElementById("loginBtn");
if (loginBtn) {
  loginBtn.onclick = async () => {
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    await signInWithEmailAndPassword(auth, email, password);
    window.location.href = "app.html";
  };
}

// 🆕 新規登録
const registerBtn = document.getElementById("registerBtn");
if (registerBtn) {
  registerBtn.onclick = async () => {
    const username = document.getElementById("username").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // 🔥 Firestoreにユーザー名保存
    await setDoc(doc(db, "users", user.uid), {
      username: username,
      email: email
    });

    window.location.href = "app.html";
  };
}
