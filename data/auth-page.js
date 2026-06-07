import { Auth } from "./modules/auth.js";
import { initHeader, injectFooter, showToast } from "./modules/ui.js";
import { initLoader } from "./animations.js";

let selectedRole = "buyer";

function initTabs() {
  const tabs = document.querySelectorAll(".auth-tab");
  const loginForm = document.querySelector("#login-form");
  const registerForm = document.querySelector("#register-form");

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      const isLogin = tab.dataset.tab === "login";
      loginForm.style.display = isLogin ? "flex" : "none";
      registerForm.style.display = isLogin ? "none" : "flex";
    });
  });
}

function initRoleSelect() {
  document.querySelectorAll(".role-option").forEach((opt) => {
    opt.addEventListener("click", () => {
      document.querySelectorAll(".role-option").forEach((o) => o.classList.remove("active"));
      opt.classList.add("active");
      selectedRole = opt.dataset.role;
    });
  });
}

async function init() {
  initHeader();
  injectFooter();
  initTabs();
  initRoleSelect();
  initLoader();

  Auth.onAuthChange((user) => {
    if (user) {
      window.location.href = user.role === "seller" ? "seller.html" : "index.html";
    }
  });

  document.querySelector("#login-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    try {
      await Auth.login(data.email, data.password);
      showToast("Welcome back!");
    } catch (err) {
      showToast(err.message || "Login failed", "error");
    }
  });

  document.querySelector("#register-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    if (data.password !== data.confirm) {
      showToast("Passwords do not match", "error");
      return;
    }
    try {
      await Auth.register({
        name: data.name,
        email: data.email,
        password: data.password,
        role: selectedRole,
      });
      showToast("Account created successfully!");
    } catch (err) {
      showToast(err.message || "Registration failed", "error");
    }
  });
}

init();
