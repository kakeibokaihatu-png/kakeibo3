// Import the functions you need from the SDKs you need
  import { initializeApp } from "https://www.gstatic.com/firebasejs/12.9.0/firebase-app.js";
  import { getAuth } from "https://www.gstatic.com/firebasejs/12.9.0/firebase-app.js";
  import { getFirestore} from "https://www.gstatic.com/firebasejs/12.9.0/firebase-app.js";
  // TODO: Add SDKs for Firebase products that you want to use
  // https://firebase.google.com/docs/web/setup#available-libraries

  // Your web app's Firebase configuration
  const firebaseConfig = {
    apiKey: "AIzaSyCby01pDk1OCt2PSethBg_q2rmPQu2d2qE",
    authDomain: "kakeibo-ih-c2a0a.firebaseapp.com",
    projectId: "kakeibo-ih-c2a0a",
    storageBucket: "kakeibo-ih-c2a0a.firebasestorage.app",
    messagingSenderId: "728387098097",
    appId: "1:728387098097:web:4657dc985d7244f36ce050"
  };

  // Initialize Firebase
  const app = initializeApp(firebaseConfig);