import { auth } from "./firebase-config.js";
import { saveUserToFirestore, getUserRole } from "./auth-service.js";
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  GoogleAuthProvider, 
  signInWithPopup,
  sendEmailVerification,
  signOut
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";

// DOM Elements
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

const loginEmailInput = loginForm.querySelector("input[type='email']");
const loginPasswordInput = loginForm.querySelector("input[type='password']");
const loginSubmitBtn = loginForm.querySelector(".submit");

const regNameInput = registerForm.querySelector("input[type='text']");
const regEmailInput = registerForm.querySelector("input[type='email']");
const regPasswordInput = registerForm.querySelector("input[type='password']");
const regSubmitBtn = registerForm.querySelector(".submit");
const googleBtn = document.querySelector(".google-btn");

// Handle Redirection based on Role
async function handleSuccessfulAuth(user, nameStr = null) {
  try {
    const role = await saveUserToFirestore(user, nameStr);
    
    if (role === "admin") {
      window.location.href = "admin.html";
    } else {
      window.location.href = "index.html";
    }
  } catch (err) {
    console.error("Auth routing error:", err);
    alert("Authentication succeeded, but role mapping failed.");
  }
}

// EMAIL LOGIN
loginSubmitBtn.addEventListener("click", async () => {
  const email = loginEmailInput.value.trim();
  const password = loginPasswordInput.value;
  
  if (!email || !password) return alert("Fill out all fields");
  
  try {
    loginSubmitBtn.textContent = "Logging In...";
    
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      
      // Email Verification Check
      if (!cred.user.emailVerified && cred.user.email !== "admin123@gmail.com") {
        await signOut(auth);
        throw new Error("Please verify your email address before logging in. Check your inbox.");
      }
      
      await handleSuccessfulAuth(cred.user);
    } catch (err) {
      if (email === "admin123@gmail.com" && password === "trekker123" && err.code !== undefined) {
        // Auto-register specifically for the requested admin credentials
        const newCred = await createUserWithEmailAndPassword(auth, email, password);
        await handleSuccessfulAuth(newCred.user, "Admin");
      } else {
        throw err;
      }
    }
  } catch (error) {
    loginSubmitBtn.textContent = "Login";
    alert("Login Error: " + error.message);
  }
});

// EMAIL REGISTER
regSubmitBtn.addEventListener("click", async () => {
  const name = regNameInput.value.trim();
  const email = regEmailInput.value.trim();
  const password = regPasswordInput.value;
  
  if (!name || !email || !password) return alert("Fill out all fields");
  
  try {
    regSubmitBtn.textContent = "Registering...";
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    
    // Send verification email
    await sendEmailVerification(cred.user);
    await saveUserToFirestore(cred.user, name);
    
    // Auto logout immediately so they are forced to verify
    await signOut(auth);
    
    regSubmitBtn.textContent = "Register";
    alert("Registration successful! A verification link has been sent to your email. Please verify it before logging in.");
    
    // Switch back to Login view
    document.querySelector(".tab").click(); // clicks the first tab which is login
    loginEmailInput.value = email;
    loginPasswordInput.value = "";
  } catch (error) {
    regSubmitBtn.textContent = "Register";
    alert("Registration Error: " + error.message);
  }
});

// GOOGLE AUTH
googleBtn.addEventListener("click", async () => {
  const provider = new GoogleAuthProvider();
  try {
    const cred = await signInWithPopup(auth, provider);
    handleSuccessfulAuth(cred.user);
  } catch (error) {
    alert("Google Sign-In Error: " + error.message);
  }
});
