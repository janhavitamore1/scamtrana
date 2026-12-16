// ============================================
// SCAMTRANA - AUTH FRONTEND SCRIPT
// Connects signup.html and login.html to the
// Module 1 backend (server.js) running on port 5000.
// ============================================

const API_BASE = 'http://localhost:5000';

// ---------- SIGNUP FORM ----------
const signupForm = document.querySelector('#signupForm');
if (signupForm) {
  signupForm.addEventListener('submit', function (e) {
    e.preventDefault();

    const name = document.querySelector('#name').value.trim();
    const email = document.querySelector('#email').value.trim();
    const password = document.querySelector('#password').value;
    const errorBox = document.querySelector('#signupError');

    errorBox.style.display = 'none';

    fetch(`${API_BASE}/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.error) {
          errorBox.textContent = data.error;
          errorBox.style.display = 'block';
        } else {
          alert('Signup successful! Please log in.');
          window.location.href = 'login.html';
        }
      })
      .catch(() => {
        errorBox.textContent = 'Could not connect to the server. Is it running?';
        errorBox.style.display = 'block';
      });
  });
}

// ---------- LOGIN FORM ----------
const loginForm = document.querySelector('#loginForm');
if (loginForm) {
  loginForm.addEventListener('submit', function (e) {
    e.preventDefault();

    const email = document.querySelector('#email').value.trim();
    const password = document.querySelector('#password').value;
    const errorBox = document.querySelector('#loginError');

    errorBox.style.display = 'none';

    fetch(`${API_BASE}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.error) {
          errorBox.textContent = data.error;
          errorBox.style.display = 'block';
        } else {
          // Save basic user info so other pages can show "logged in as ..."
          localStorage.setItem('scamtrana_user', JSON.stringify(data.user));
          alert('Login successful!');
          window.location.href = 'index.html';
        }
      })
      .catch(() => {
        errorBox.textContent = 'Could not connect to the server. Is it running?';
        errorBox.style.display = 'block';
      });
  });
}
