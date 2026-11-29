// RamroSewa Storefront Application Orchestrator (Non-Blocking Instant Boot)
import { currencyManager } from "./currency.js";
import { authManager } from "./auth.js";
import { accountManager } from "./account.js";
import { storeManager } from "./store.js";

class RamrosewaApp {
  async init() {
    console.log("[RamroSewa] Initializing storefront...");

    // 1. Render store & activate ALL buttons/modals/AI immediately (never wait on network!)
    storeManager.init();
    this.setupUI();
    this.setupAuthUI();
    this.setupAccountUI();
    this.setupGeminiChatbot();

    // 2. Fetch live USD -> NPR rate in background & refresh prices cleanly
    currencyManager.getUsdToNprRate()
      .then(() => {
        storeManager.renderProductGrid();
      })
      .catch(() => {
        console.warn("[RamroSewa] Using fallback currency rate.");
      });

    // 3. Initialize Firebase Auth & Account listeners safely in background
    try {
      accountManager.init();
      await authManager.init();
    } catch (e) {
      console.warn("[RamroSewa] Auth init notice:", e.message);
    }

    console.log("[RamroSewa] Storefront ready.");
  }

  setupUI() {
    const themeBtn = document.getElementById("theme-toggle");
    const savedTheme = localStorage.getItem("ramrosewa_theme") || "light";
    document.documentElement.setAttribute("data-theme", savedTheme);

    if (themeBtn) {
      themeBtn.innerText = savedTheme === "dark" ? "☀️ Light" : "🌙 Dark";
      themeBtn.addEventListener("click", () => {
        const current = document.documentElement.getAttribute("data-theme");
        const next = current === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", next);
        localStorage.setItem("ramrosewa_theme", next);
        themeBtn.innerText = next === "dark" ? "☀️ Light" : "🌙 Dark";
      });
    }

    document.querySelectorAll(".nav-tab-link").forEach(link => {
      link.addEventListener("click", (e) => {
        const targetView = link.getAttribute("data-view");
        if (!targetView) return;
        e.preventDefault();
        this.switchView(targetView);
      });
    });

    document.querySelectorAll(".ramro-modal").forEach(modal => {
      modal.addEventListener("click", (e) => {
        if (e.target === modal) modal.classList.remove("active");
      });
    });

    const notifBtn = document.getElementById("btn-notifs-toggle");
    const notifDrop = document.getElementById("notifs-dropdown");
    const userDrop = document.getElementById("user-dropdown-menu");

    if (notifBtn && notifDrop) {
      notifBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (userDrop) userDrop.classList.remove("show");
        const isOpening = !notifDrop.classList.contains("show");
        notifDrop.classList.toggle("show");
        if (isOpening) {
          accountManager.markAllNotificationsRead();
        }
      });
    }

    const profileBtn = document.getElementById("user-profile-btn");
    if (profileBtn && userDrop) {
      profileBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (notifDrop) notifDrop.classList.remove("show");
        userDrop.classList.toggle("show");
      });
    }

    document.addEventListener("click", (e) => {
      if (notifDrop && notifBtn && !notifDrop.contains(e.target) && !notifBtn.contains(e.target)) {
        notifDrop.classList.remove("show");
      }
      if (userDrop && profileBtn && !userDrop.contains(e.target) && !profileBtn.contains(e.target)) {
        userDrop.classList.remove("show");
      }
    });
  }

  switchView(viewName) {
    document.querySelectorAll(".view-section").forEach(sec => {
      sec.style.display = "none";
    });
    document.querySelectorAll(".nav-tab-link").forEach(l => l.classList.remove("active"));

    const targetSection = document.getElementById(`view-${viewName}`);
    const activeLinks = document.querySelectorAll(`.nav-tab-link[data-view="${viewName}"]`);

    if (targetSection) targetSection.style.display = "block";
    activeLinks.forEach(l => l.classList.add("active"));

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  setupAuthUI() {
    const authModal = document.getElementById("auth-modal");
    const btnOpenLogin = document.getElementById("btn-open-login");
    const btnGoogleLogin = document.getElementById("btn-google-login");
    const authForm = document.getElementById("email-auth-form");
    const toggleAuthMode = document.getElementById("toggle-auth-mode");
    let isSignUp = false;

    if (btnOpenLogin && authModal) {
      btnOpenLogin.addEventListener("click", () => authModal.classList.add("active"));
    }

    if (btnGoogleLogin && authModal) {
      btnGoogleLogin.addEventListener("click", async () => {
        try {
          await authManager.signInWithGoogle();
          authModal.classList.remove("active");
        } catch (e) {}
      });
    }

    if (toggleAuthMode) {
      toggleAuthMode.addEventListener("click", (e) => {
        e.preventDefault();
        isSignUp = !isSignUp;
        const modalTitle = document.getElementById("auth-modal-title");
        const nameField = document.getElementById("name-field-group");
        const submitBtn = document.getElementById("btn-submit-email-auth");

        if (modalTitle) modalTitle.innerText = isSignUp ? "Create RamroSewa Account" : "Sign In to RamroSewa";
        if (nameField) nameField.style.display = isSignUp ? "block" : "none";
        if (submitBtn) submitBtn.innerText = isSignUp ? "Create Account" : "Sign In";
        toggleAuthMode.innerText = isSignUp ? "Already have an account? Sign In" : "Don't have an account? Create one";
      });
    }

    if (authForm) {
      authForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const email = document.getElementById("auth-email").value.trim();
        const pass = document.getElementById("auth-password").value;
        const name = document.getElementById("auth-name") ? document.getElementById("auth-name").value.trim() : "";

        try {
          if (isSignUp) {
            await authManager.signUpWithEmail(name || "Customer", email, pass);
          } else {
            await authManager.signInWithEmail(email, pass);
          }
          if (authModal) authModal.classList.remove("active");
          authForm.reset();
        } catch (err) {}
      });
    }

    authManager.onAuthChange((user) => {
      const guestNav = document.getElementById("nav-guest-actions");
      const userNav = document.getElementById("nav-user-actions");
      const userDisplayName = document.getElementById("user-display-name");
      const avatarSmall = document.getElementById("user-avatar-badge");
      const cardAvatar = document.getElementById("user-card-avatar");
      const cardName = document.getElementById("user-card-name");
      const cardEmail = document.getElementById("user-card-email");
      const accUserName = document.getElementById("acc-user-name");
      const accUserEmail = document.getElementById("acc-user-email");
      const accAvatarLarge = document.getElementById("acc-avatar-large");

      if (user) {
        if (guestNav) guestNav.style.display = "none";
        if (userNav) userNav.style.display = "inline-block";

        const displayName = user.displayName || user.email.split("@")[0];
        const initial = displayName.charAt(0).toUpperCase();

        if (userDisplayName) userDisplayName.innerText = displayName;
        if (cardName) cardName.innerText = displayName;
        if (cardEmail) cardEmail.innerText = user.email;
        if (accUserName) accUserName.innerText = displayName;
        if (accUserEmail) accUserEmail.innerText = user.email;

        const avatarHtml = user.photoURL
          ? `<img src="${user.photoURL}" alt="${displayName}" style="width:100%;height:100%;object-fit:cover;border-radius:9999px;">`
          : initial;

        if (avatarSmall) avatarSmall.innerHTML = avatarHtml;
        if (cardAvatar) cardAvatar.innerHTML = avatarHtml;
        if (accAvatarLarge) accAvatarLarge.innerHTML = avatarHtml;
      } else {
        if (guestNav) guestNav.style.display = "block";
        if (userNav) userNav.style.display = "none";
        if (accUserName) accUserName.innerText = "Account Overview";
        if (accUserEmail) accUserEmail.innerText = "Please sign in to manage orders and wallet";
        if (accAvatarLarge) accAvatarLarge.innerText = "👤";
      }
    });

    const btnLogout = document.getElementById("btn-logout");
    if (btnLogout) {
      btnLogout.addEventListener("click", () => {
        const userDrop = document.getElementById("user-dropdown-menu");
        if (userDrop) userDrop.classList.remove("show");
        authManager.logout();
        this.switchView("store");
      });
    }
  }

  setupAccountUI() {
    const loadForm = document.getElementById("form-load-wallet");
    if (loadForm) {
      loadForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const amount = document.getElementById("load-amount-input").value;
        const method = document.getElementById("load-method-select").value;
        const txnId = document.getElementById("load-txn-input").value;

        const ok = await accountManager.requestLoadBalance(amount, method, txnId);
        if (ok) loadForm.reset();
      });
    }

    const ticketForm = document.getElementById("form-submit-ticket");
    if (ticketForm) {
      ticketForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const subject = document.getElementById("ticket-subject").value;
        const cat = document.getElementById("ticket-category").value;
        const msg = document.getElementById("ticket-message").value;
        const orderId = document.getElementById("ticket-order-id").value;

        const ok = await accountManager.submitSupportTicket(subject, cat, msg, orderId);
        if (ok) ticketForm.reset();
      });
    }

    document.querySelectorAll(".account-tab-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".account-tab-btn").forEach(b => b.classList.remove("active"));
        document.querySelectorAll(".account-tab-content").forEach(c => {
          c.style.display = "none";
        });

        btn.classList.add("active");
        const tab = btn.getAttribute("data-tab");
        const content = document.getElementById(`tab-${tab}`);
        if (content) content.style.display = "block";
      });
    });
  }

  setupGeminiChatbot() {
    const btnToggleAi = document.getElementById("btn-toggle-ai-chat");
    const btnCloseAi = document.getElementById("btn-close-ai");
    const aiWindow = document.getElementById("ai-chat-window");
    const aiForm = document.getElementById("ai-chat-form");
    const aiInput = document.getElementById("ai-user-input");
    const aiBody = document.getElementById("ai-chat-body");
    

    if (!btnToggleAi || !aiWindow) return;

    btnToggleAi.onclick = () => {
      aiWindow.classList.toggle("open");
      if (aiWindow.classList.contains("open") && aiInput) {
        aiInput.focus();
      }
    };

    if (btnCloseAi) {
      btnCloseAi.onclick = () => aiWindow.classList.remove("open");
    }

    const sendToAI = async (userText, specificOrder = null) => {
      if (!userText || !aiBody) return;

      const userMsgEl = document.createElement("div");
      userMsgEl.className = "ai-msg ai-user";
      userMsgEl.innerText = userText;
      aiBody.appendChild(userMsgEl);
      aiBody.scrollTop = aiBody.scrollHeight;

      const botMsgEl = document.createElement("div");
      botMsgEl.className = "ai-msg ai-bot";
      botMsgEl.innerText = "Checking...";
      aiBody.appendChild(botMsgEl);
      aiBody.scrollTop = aiBody.scrollHeight;

      const isLocal = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
      const apiUrl = isLocal ? `http://${window.location.hostname}:5000/chat` : "/api/chat";

      const userOrders = (accountManager.orders || []).slice(0, 8).map(o => ({
        orderId: o.orderCode || `#${o.id.slice(-6).toUpperCase()}`,
        product: o.productName,
        status: o.status || "Pending",
        amountNpr: o.totalNpr,
        target: o.targetInfo || "",
        estimatedTime: o.estimatedTime || "5 minutes",
        adminNote: o.denialReason || o.deliveryNote || "",
        hasCode: !!(o.deliveryCode && o.deliveryCode.trim())
      }));

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000);

      try {
        const response = await fetch(apiUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            message: userText,
            orders: userOrders,
            focusOrder: specificOrder,
            loggedIn: !!authManager.currentUser,
            userName: authManager.currentUser?.displayName || ""
          })
        });

        clearTimeout(timeoutId);
        const data = await response.json();
        botMsgEl.innerText = data.reply || "Sorry, I could not process that.";
      } catch (err) {
        clearTimeout(timeoutId);
        botMsgEl.innerText = "Support AI server is offline. Please make sure `python server.py` is running in your terminal.";
      }

      aiBody.scrollTop = aiBody.scrollHeight;
    };

    document.querySelectorAll(".ai-quick-chip").forEach(chip => {
      chip.addEventListener("click", () => {
        const action = chip.getAttribute("data-action");

        if (action === "track") {
          if (!authManager.currentUser) {
            sendToAI("I want to track my order");
            return;
          }
          const orders = accountManager.orders || [];
          if (orders.length === 0) {
            sendToAI("I want to track my orders");
            return;
          }

          const listWrap = document.createElement("div");
          listWrap.className = "ai-msg ai-bot";
          listWrap.style.width = "100%";
          listWrap.style.maxWidth = "100%";
          listWrap.innerHTML = `
            <strong style="display:block;margin-bottom:8px;">Select an order to check live Admin status:</strong>
            <div class="ai-order-list">
              ${orders.slice(0, 5).map(o => {
                const code = o.orderCode || `#${o.id.slice(-6).toUpperCase()}`;
                const timeStr = accountManager.formatExactDateTime(o.createdAt);
                const emoji = o.category === "gaming" ? "🎮" : o.category === "tiktok" ? "🎵" : o.category === "aitools" ? "🤖" : "🎁";
                return `
                  <button type="button" class="ai-order-pick-card" data-oid="${o.id}">
                    <div style="display:flex;justify-content:space-between;align-items:center;">
                      <strong>${emoji} ${code}</strong>
                      <span class="status-pill status-${(o.status || 'pending').toLowerCase()}">${o.status || 'Pending'}</span>
                    </div>
                    <div style="font-size:12px;margin-top:3px;">${o.productName}</div>
                    <div style="font-size:11px;color:var(--text-muted);margin-top:2px;">
                      ${currencyManager.formatNpr(o.totalNpr || 0)} · ${timeStr}
                    </div>
                  </button>
                `;
              }).join("")}
            </div>
          `;
          aiBody.appendChild(listWrap);
          aiBody.scrollTop = aiBody.scrollHeight;

          listWrap.querySelectorAll(".ai-order-pick-card").forEach(btn => {
            btn.addEventListener("click", () => {
              const oid = btn.getAttribute("data-oid");
              const ord = orders.find(x => x.id === oid);
              if (!ord) return;
              const code = ord.orderCode || `#${ord.id.slice(-6).toUpperCase()}`;
              const focusObj = {
                orderId: code,
                product: ord.productName,
                status: ord.status || "Pending",
                estimatedTime: ord.estimatedTime || "5 minutes",
                adminNote: ord.denialReason || ord.deliveryNote || "",
                target: ord.targetInfo || "",
                hasCode: !!(ord.deliveryCode && ord.deliveryCode.trim())
              };
              sendToAI(`Track order ${code}`, focusObj);
            });
          });
        } else if (action === "redeem") {
          sendToAI("How do I redeem my gift card or delivered credentials?");
        } else if (action === "payment") {
          sendToAI("I have a payment or wallet top-up issue. What should I do?");
        } else if (action === "contact") {
          aiWindow.classList.remove("open");
          this.switchView("support");
        }
      });
    });

    if (aiForm && aiInput && aiBody) {
      aiForm.onsubmit = (e) => {
        e.preventDefault();
        const userText = aiInput.value.trim();
        if (!userText) return;
        aiInput.value = "";
        sendToAI(userText);
      };
    }
  }
}

const ramrosewaApp = new RamrosewaApp();
window.ramrosewaApp = ramrosewaApp;

document.addEventListener("DOMContentLoaded", () => {
  ramrosewaApp.init();
});