// ============================================
// SCAMTRANA - AUTH STATE SCRIPT
// Shows "Hi, [Name] | Logout" in the nav when a
// user is logged in, or "Login" when they're not.
// Include this on EVERY page (index, alerts, detector, etc.)
// ============================================

document.addEventListener('DOMContentLoaded', function () {
  const authNavItem = document.querySelector('#authNavItem');
  if (!authNavItem) return; // page doesn't have the nav slot, skip safely

  const storedUser = localStorage.getItem('scamtrana_user');

  if (storedUser) {
    const user = JSON.parse(storedUser);
    authNavItem.innerHTML = `
      <span style="margin-right: 8px;">Hi, ${user.name}</span>
      <a href="#" id="logoutBtn">Logout</a>
    `;

    document.querySelector('#logoutBtn').addEventListener('click', function (e) {
      e.preventDefault();
      localStorage.removeItem('scamtrana_user');
      window.location.href = 'index.html';
    });
  } else {
    authNavItem.innerHTML = `<a href="login.html">Login</a>`;
  }
});