// -------------------
// IMPORTS FIRST
// -------------------
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-analytics.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";
import { getFirestore, collection, addDoc } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

// -------------------
// FIREBASE CONFIG
// -------------------
const firebaseConfig = {
  apiKey: "AIzaSyAd0w7e93rakEvDD3-5JCm8Bs5Uz5Ih69M",
  authDomain: "digitalfest-signuploginpage.firebaseapp.com",
  projectId: "digitalfest-signuploginpage",
  storageBucket: "digitalfest-signuploginpage.firebasestorage.app",
  messagingSenderId: "483761463159",
  appId: "1:483761463159:web:058984a6ca23e35a8b4b72",
  measurementId: "G-4GW7QBSM5D"
};

// -------------------
// INITIALIZE SERVICES
// -------------------
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const auth = getAuth(app);
const db = getFirestore(app);

// -------------------
// VARIABLES
// -------------------
let currentUserEmail = null;
const submitBtn = document.getElementById("submitRequestBtn");

if (submitBtn) {
  submitBtn.disabled = true;
  submitBtn.textContent = "Connecting...";
}

// -------------------
// CHECK LOGIN STATUS
// -------------------
onAuthStateChanged(auth, (user) => {
  console.log("Auth state:", user);

  if (user) {
    currentUserEmail = user.email;   // <-- STORE USER EMAIL
    console.log("Logged in as:", currentUserEmail);

    submitBtn.disabled = false;
    submitBtn.textContent = "Submit Request";
  } else {
    submitBtn.textContent = "Please Login First";
  }
});

// -------------------
// MESSAGE POPUP
// -------------------
window.showMessage = (message) => {
  const messageBox = document.getElementById("messageBox");
  document.getElementById("messageText").textContent = message;
  messageBox.style.display = "block";
};

// -------------------
// SUBMIT REQUEST
// -------------------
async function submitNewRequest(event) {
  event.preventDefault();

  if (!currentUserEmail) {
    showMessage("Please login before submitting.");
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = "Submitting...";

  const requestType = document.getElementById("rtype").value;
  const priority = document.getElementById("prio").value;
  const wardArea = document.getElementById("area").value;
  const phone = document.getElementById("phone").value;
  const details = document.getElementById("det").value;

  if (!wardArea || !phone || !details) {
    showMessage("Fill all required fields.");
    submitBtn.disabled = false;
    submitBtn.textContent = "Submit Request";
    return;
  }

  const requestData = {
    email: currentUserEmail,   // <-- SAVE EMAIL HERE
    requestType,
    priority,
    location: wardArea,
    contactPhone: phone,
    details,
    status: "Submitted",
    timestamp: new Date().toISOString()
  };

  try {
    const docRef = await addDoc(collection(db, "citizen_requests"), requestData);
    showMessage(`Request submitted! Ticket ID: ${docRef.id}`);
    document.getElementById("newRequestForm").reset();

  } catch (error) {
    console.error("FIRESTORE WRITE ERROR:", error);
    showMessage("Error submitting request.");
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Submit Request";
  }
}

// -------------------
// FORM LISTENER
// -------------------
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("newRequestForm");
  if (form) form.addEventListener("submit", submitNewRequest);
});
