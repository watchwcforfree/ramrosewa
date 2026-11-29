// RamroSewa Dedicated /admin Controller
import {
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import {
  collection,
  onSnapshot,
  doc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  addDoc,
  writeBatch,
  runTransaction,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { auth, db, googleProvider } from "./firebase-config.js";
import { currencyManager } from "./currency.js";
import { CATEGORIES, DEFAULT_PRODUCTS } from "./catalog.js";

const ADMIN_EMAIL = "avashregmi2065@gmail.com";
const SESSION_UNLOCK_KEY = "RamroSewa_admin_verified";

class AdminPanelManager {
  constructor() {
    this.currentUser = null;
    this.isUnlocked = false;
    this.orders = [];
    this.walletRequests = [];
    this.tickets = [];
    this.unsubs = [];

    this.selectedCategory = "all";
    this.selectedProduct = "all";
    this.selectedStatus = "all";
    this.searchQuery = "";
    this.selectedTicketStatus = "open";
    this.activeDenyOrderId = null;
  }

  async init() {
    this.setupTheme();
    this.setupSectionTabs();
    this.setupGateListeners();

    try {
      await currencyManager.getUsdToNprRate();
    } catch (e) {}

    try {
      await getRedirectResult(auth);
    } catch (e) {}

    onAuthStateChanged(auth, (user) => {
      this.currentUser = user;
      this.evaluateGateState();
    });
  }

  setupTheme() {
    const themeBtn = document.getElementById("admin-theme-toggle");
    const savedTheme = localStorage.getItem("RamroSewa_theme") || "light";
    document.documentElement.setAttribute("data-theme", savedTheme);

    if (themeBtn) {
      themeBtn.innerText = savedTheme === "dark" ? "☀️ Light" : "🌙 Dark";
      themeBtn.addEventListener("click", () => {
        const current = document.documentElement.getAttribute("data-theme");
        const next = current === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", next);
        localStorage.setItem("RamroSewa_theme", next);
        themeBtn.innerText = next === "dark" ? "☀️ Light" : "🌙 Dark";
      });
    }
  }

  setupGateListeners() {
    const btnGoogle = document.getElementById("btn-admin-google-login");
    const secretForm = document.getElementById("admin-secret-form");
    const btnLogout = document.getElementById("btn-admin-logout");
    const btnSyncRate = document.getElementById("btn-sync-live-rate");
    const btnOpenClear = document.getElementById("btn-open-clear-all");
    const btnConfirmClear = document.getElementById("btn-confirm-clear-all");
    const btnConfirmDeny = document.getElementById("btn-confirm-deny");

    if (btnGoogle) {
      btnGoogle.addEventListener("click", async () => {
        try {
          await signInWithPopup(auth, googleProvider);
        } catch (err) {
          await signInWithRedirect(auth, googleProvider);
        }
      });
    }

    if (secretForm) {
      secretForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const enteredKey = document.getElementById("admin-secret-input").value.trim();
        await this.verifySecretKey(enteredKey);
      });
    }

    if (btnLogout) {
      btnLogout.addEventListener("click", async () => {
        sessionStorage.removeItem(SESSION_UNLOCK_KEY);
        this.isUnlocked = false;
        this.unsubs.forEach(u => u());
        this.unsubs = [];
        await signOut(auth);
        window.location.reload();
      });
    }

    if (btnSyncRate) {
      btnSyncRate.addEventListener("click", () => this.syncLiveRate());
    }

    if (btnOpenClear) {
      btnOpenClear.addEventListener("click", () => {
        document.getElementById("admin-clear-modal").classList.add("active");
      });
    }

    if (btnConfirmClear) {
      btnConfirmClear.addEventListener("click", () => this.clearAllTestData());
    }

    if (btnConfirmDeny) {
      btnConfirmDeny.addEventListener("click", () => this.submitDenyPayment());
    }
  }

  evaluateGateState() {
    const gateScreen = document.getElementById("admin-gate-screen");
    const mainDash = document.getElementById("admin-dashboard-main");
    const statusBox = document.getElementById("admin-auth-status-box");
    const btnGoogle = document.getElementById("btn-admin-google-login");
    const secretForm = document.getElementById("admin-secret-form");
    const errorBox = document.getElementById("admin-gate-error");

    if (errorBox) errorBox.style.display = "none";

    if (!this.currentUser) {
      gateScreen.style.display = "flex";
      mainDash.style.display = "none";
      statusBox.innerHTML = `<span class="text-muted">Step 1: Sign in with your Admin Google account.</span>`;
      btnGoogle.style.display = "flex";
      secretForm.style.display = "none";
      sessionStorage.removeItem(SESSION_UNLOCK_KEY);
      return;
    }

    if (this.currentUser.email.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
      gateScreen.style.display = "flex";
      mainDash.style.display = "none";
      statusBox.innerHTML = `Signed in as <strong>${this.escapeHtml(this.currentUser.email)}</strong>`;
      btnGoogle.style.display = "flex";
      btnGoogle.innerText = "Switch Google Account";
      secretForm.style.display = "none";
      if (errorBox) {
        errorBox.innerText = "Access Denied: Unauthorized Google account.";
        errorBox.style.display = "block";
      }
      return;
    }

    if (sessionStorage.getItem(SESSION_UNLOCK_KEY) === "true") {
      this.openDashboard();
    } else {
      gateScreen.style.display = "flex";
      mainDash.style.display = "none";
      statusBox.innerHTML = `Verified Admin: <strong style="color: var(--primary);">${this.escapeHtml(this.currentUser.email)}</strong>`;
      btnGoogle.style.display = "none";
      secretForm.style.display = "block";
    }
  }

  async verifySecretKey(enteredKey) {
    const errorBox = document.getElementById("admin-gate-error");
    const btnVerify = document.getElementById("btn-verify-secret");
    if (errorBox) errorBox.style.display = "none";
    if (btnVerify) btnVerify.innerText = "Verifying...";

    try {
      const snap = await getDoc(doc(db, "adminConfig", "security"));
      if (!snap.exists() || !snap.data().secretKey) {
        throw new Error("Admin secretKey missing in Firestore (adminConfig/security).");
      }

      if (enteredKey === snap.data().secretKey) {
        sessionStorage.setItem(SESSION_UNLOCK_KEY, "true");
        this.showToast("Admin unlocked!", "success");
        this.openDashboard();
      } else {
        throw new Error("Incorrect Secret Access Key.");
      }
    } catch (err) {
      if (errorBox) {
        errorBox.innerText = err.message;
        errorBox.style.display = "block";
      }
    } finally {
      if (btnVerify) btnVerify.innerText = "Unlock Admin Panel";
    }
  }

  openDashboard() {
    this.isUnlocked = true;
    document.getElementById("admin-gate-screen").style.display = "none";
    document.getElementById("admin-dashboard-main").style.display = "block";
    this.setupOrderToolbar();
    this.setupTicketTabs();
    this.initListeners();
  }

  setupSectionTabs() {
    const btns = document.querySelectorAll(".admin-sec-btn");
    const panels = document.querySelectorAll(".admin-sec-panel");

    btns.forEach(btn => {
      btn.addEventListener("click", () => {
        btns.forEach(b => b.classList.remove("active"));
        panels.forEach(p => { p.style.display = "none"; });

        btn.classList.add("active");
        const target = btn.getAttribute("data-sec");
        const panel = document.getElementById(`admin-sec-${target}`);
        if (panel) panel.style.display = "block";
      });
    });
  }

  setupOrderToolbar() {
    const catSelect = document.getElementById("admin-category-select");
    const prodSelect = document.getElementById("admin-product-select");
    const statusSelect = document.getElementById("admin-status-select");
    const searchInput = document.getElementById("admin-order-search");

    if (catSelect) {
      catSelect.addEventListener("change", (e) => {
        this.selectedCategory = e.target.value;
        this.selectedProduct = "all";
        this.populateProductDropdown();
        this.renderAdminOrders();
      });
    }

    if (prodSelect) {
      prodSelect.addEventListener("change", (e) => {
        this.selectedProduct = e.target.value;
        this.renderAdminOrders();
      });
    }

    if (statusSelect) {
      statusSelect.addEventListener("change", (e) => {
        this.selectedStatus = e.target.value;
        this.renderAdminOrders();
      });
    }

    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        this.searchQuery = e.target.value.toLowerCase().trim();
        this.renderAdminOrders();
      });
    }
  }

  setupTicketTabs() {
    const tabs = document.querySelectorAll("#admin-ticket-tabs .ticket-tab-chip");
    tabs.forEach(tab => {
      tab.addEventListener("click", () => {
        tabs.forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        this.selectedTicketStatus = tab.getAttribute("data-tstatus");
        this.renderAdminTickets();
      });
    });
  }

  initListeners() {
    this.unsubs.forEach(u => u());
    this.unsubs = [];

    const u1 = onSnapshot(collection(db, "orders"), (snapshot) => {
      this.orders = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      this.orders.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      this.populateCategoryDropdown();
      this.populateProductDropdown();
      this.renderAdminOrders();
      this.updateAdminStats();
    });
    this.unsubs.push(u1);

    const u2 = onSnapshot(collection(db, "walletRequests"), (snapshot) => {
      this.walletRequests = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      this.walletRequests.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      this.renderAdminWalletRequests();
      this.updateAdminStats();
    });
    this.unsubs.push(u2);

    const u3 = onSnapshot(collection(db, "supportTickets"), (snapshot) => {
      this.tickets = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      this.tickets.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      this.renderAdminTickets();
      this.updateAdminStats();
    });
    this.unsubs.push(u3);
  }

  updateAdminStats() {
    const pendingOrders = this.orders.filter(o => o.status === "Pending" || o.status === "Processing").length;
    const pendingWallet = this.walletRequests.filter(w => w.status === "pending").length;
    const openTickets = this.tickets.filter(t => (t.status || "open") === "open").length;

    const elRate = document.getElementById("admin-stat-live-rate");
    const elOrders = document.getElementById("admin-stat-pending-orders");
    const elWallet = document.getElementById("admin-stat-pending-wallet");
    const elTickets = document.getElementById("admin-stat-open-tickets");

    if (elRate) elRate.innerText = `1 USD = Rs. ${currencyManager.currentRate}`;
    if (elOrders) elOrders.innerText = pendingOrders;
    if (elWallet) elWallet.innerText = pendingWallet;
    if (elTickets) elTickets.innerText = openTickets;

    this.setTabBadge("badge-sec-orders", pendingOrders);
    this.setTabBadge("badge-sec-wallet", pendingWallet);
    this.setTabBadge("badge-sec-support", openTickets);
  }

  setTabBadge(id, count) {
    const el = document.getElementById(id);
    if (!el) return;
    el.innerText = count;
    el.style.display = count > 0 ? "inline-block" : "none";
  }

  getOrderCategory(order) {
    if (order.category) return order.category;
    const prod = DEFAULT_PRODUCTS.find(p => p.id === order.productId);
    return prod ? prod.category : "other";
  }

  populateCategoryDropdown() {
    const catSelect = document.getElementById("admin-category-select");
    if (!catSelect) return;

    const cats = [{ id: "all", name: "All Categories" }, ...CATEGORIES.filter(c => c.id !== "all")];
    catSelect.innerHTML = cats.map(c => {
      const count = c.id === "all"
        ? this.orders.length
        : this.orders.filter(o => this.getOrderCategory(o) === c.id).length;
      return `<option value="${c.id}" ${this.selectedCategory === c.id ? "selected" : ""}>${this.escapeHtml(c.name)} (${count})</option>`;
    }).join("");
  }

  populateProductDropdown() {
    const prodSelect = document.getElementById("admin-product-select");
    if (!prodSelect) return;

    const products = this.selectedCategory === "all"
      ? DEFAULT_PRODUCTS
      : DEFAULT_PRODUCTS.filter(p => p.category === this.selectedCategory);

    prodSelect.innerHTML = [
      `<option value="all">All Products</option>`,
      ...products.map(p => {
        const count = this.orders.filter(o => o.productId === p.id).length;
        return `<option value="${p.id}" ${this.selectedProduct === p.id ? "selected" : ""}>${this.escapeHtml(p.name)} (${count})</option>`;
      })
    ].join("");
  }

  formatDateTime(timestamp) {
    if (!timestamp || !timestamp.seconds) return "Just now";
    const d = new Date(timestamp.seconds * 1000);
    return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) +
      " · " +
      d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  }

  renderAdminOrders() {
    const tbody = document.getElementById("admin-orders-table-body");
    if (!tbody) return;

    let filtered = this.orders;

    if (this.selectedCategory !== "all") {
      filtered = filtered.filter(o => this.getOrderCategory(o) === this.selectedCategory);
    }
    if (this.selectedProduct !== "all") {
      filtered = filtered.filter(o => o.productId === this.selectedProduct);
    }
    if (this.selectedStatus !== "all") {
      filtered = filtered.filter(o => (o.status || "Pending") === this.selectedStatus);
    }
    if (this.searchQuery) {
      filtered = filtered.filter(o =>
        (o.orderCode || "").toLowerCase().includes(this.searchQuery) ||
        (o.userEmail || "").toLowerCase().includes(this.searchQuery) ||
        (o.userName || "").toLowerCase().includes(this.searchQuery) ||
        (o.productName || "").toLowerCase().includes(this.searchQuery)
      );
    }

    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" class="text-center p-3 text-muted">No orders found.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered.map(order => {
      const code = order.orderCode || `#${order.id.slice(-6).toUpperCase()}`;
      const status = order.status || "Pending";
      const showApproveDeny = status === "Pending" || status === "Processing";

      return `
        <tr>
          <td>
            <strong style="color: var(--primary);">${this.escapeHtml(code)}</strong>
            <br><small class="text-muted">${this.formatDateTime(order.createdAt)}</small>
          </td>
          <td>
            <div><strong>${this.escapeHtml(order.userName || "Customer")}</strong></div>
            <small class="text-muted">${this.escapeHtml(order.userEmail || "")}</small>
          </td>
          <td>${this.escapeHtml(order.productName || "Product")}</td>
          <td>
            <span class="target-chip">${this.escapeHtml(order.targetInfo || "N/A")}</span>
            ${order.transactionId ? `<br><small style="color: var(--accent-red);">QR Txn: ${this.escapeHtml(order.transactionId)}</small>` : ""}
          </td>
          <td><strong>${currencyManager.formatNpr(order.totalNpr || 0)}</strong></td>
          <td>
            <span class="status-pill status-${status.toLowerCase()}">${this.escapeHtml(status)}</span>
            ${order.denialReason ? `<br><small style="color:var(--accent-red);">${this.escapeHtml(order.denialReason)}</small>` : ""}
          </td>
          <td>
            <div class="admin-action-group">
              ${status === "Pending" ? `<button class="btn-approve-sm" onclick="window.RamroSewaAdmin.approveOrderPayment('${order.id}')">Approve</button>` : ""}
              ${showApproveDeny ? `<button class="btn-reject-sm" onclick="window.RamroSewaAdmin.openDenyModal('${order.id}')">Deny</button>` : ""}
              <button class="btn-action-sm" onclick="window.RamroSewaAdmin.openFulfillModal('${order.id}')">Manage</button>
              <button class="btn-remove-sm" onclick="window.RamroSewaAdmin.removeOrder('${order.id}')">Remove</button>
            </div>
          </td>
        </tr>
      `;
    }).join("");
  }

  // Approve Payment -> Moves Pending to Processing
  async approveOrderPayment(orderId) {
    const order = this.orders.find(o => o.id === orderId);
    if (!order) return;
    const code = order.orderCode || `#${order.id.slice(-6).toUpperCase()}`;

    try {
      await updateDoc(doc(db, "orders", orderId), {
        status: "Processing",
        updatedAt: serverTimestamp()
      });

      if (order.userId) {
        await addDoc(collection(db, "users", order.userId, "notifications"), {
          title: `Payment Approved · ${code}`,
          message: `Your payment for ${order.productName} was verified. Your order is now Processing!`,
          read: false,
          createdAt: serverTimestamp()
        });
      }

      this.showToast(`Payment approved for ${code}`, "success");
    } catch (err) {
      this.showToast(err.message, "error");
    }
  }

  // Open Deny Modal (No ugly browser prompt)
  openDenyModal(orderId) {
    const order = this.orders.find(o => o.id === orderId);
    if (!order) return;
    this.activeDenyOrderId = orderId;
    const code = order.orderCode || `#${order.id.slice(-6).toUpperCase()}`;
    document.getElementById("deny-order-id").innerText = code;
    document.getElementById("deny-reason-input").value = "";
    document.getElementById("admin-deny-modal").classList.add("active");
  }

  async submitDenyPayment() {
    if (!this.activeDenyOrderId) return;
    const order = this.orders.find(o => o.id === this.activeDenyOrderId);
    const reason = document.getElementById("deny-reason-input").value.trim();

    if (!reason) {
      this.showToast("Please enter a denial reason.", "error");
      return;
    }

    const code = order?.orderCode || `#${this.activeDenyOrderId.slice(-6).toUpperCase()}`;

    try {
      await updateDoc(doc(db, "orders", this.activeDenyOrderId), {
        status: "Denied",
        denialReason: reason,
        deliveryNote: reason,
        updatedAt: serverTimestamp()
      });

      if (order?.userId) {
        await addDoc(collection(db, "users", order.userId, "notifications"), {
          title: `Order ${code} Denied`,
          message: `Your order was denied. Reason: ${reason}`,
          read: false,
          createdAt: serverTimestamp()
        });
      }

      document.getElementById("admin-deny-modal").classList.remove("active");
      this.activeDenyOrderId = null;
      this.showToast(`Order ${code} marked as Denied.`, "info");
    } catch (err) {
      this.showToast(err.message, "error");
    }
  }

  // Single Remove Order (Zero popup alerts, deletes directly from Firebase)
  async removeOrder(orderId) {
    try {
      await deleteDoc(doc(db, "orders", orderId));
      this.showToast("Order removed from Firebase.", "info");
    } catch (err) {
      this.showToast("Remove failed: " + err.message, "error");
    }
  }

  openFulfillModal(orderId) {
    const order = this.orders.find(o => o.id === orderId);
    if (!order) return;

    const modal = document.getElementById("admin-fulfill-modal");
    const code = order.orderCode || `#${order.id.slice(-6).toUpperCase()}`;

    document.getElementById("fulfill-order-id").innerText = code;
    document.getElementById("fulfill-order-product").innerText = order.productName || "";
    document.getElementById("fulfill-order-time").innerText = this.formatDateTime(order.createdAt);
    document.getElementById("fulfill-order-target").innerText = order.targetInfo || "N/A";
    document.getElementById("fulfill-status-select").value = order.status || "Processing";
    document.getElementById("fulfill-eta-input").value = order.estimatedTime || "5 minutes";
    document.getElementById("fulfill-code-input").value = order.deliveryCode || "";
    document.getElementById("fulfill-note-input").value = order.deliveryNote || "";

    modal.classList.add("active");

    const saveBtn = document.getElementById("btn-save-fulfillment");
    saveBtn.onclick = async () => {
      const newStatus = document.getElementById("fulfill-status-select").value;
      const estimatedTime = document.getElementById("fulfill-eta-input").value.trim();
      const deliveryCode = document.getElementById("fulfill-code-input").value.trim();
      const deliveryNote = document.getElementById("fulfill-note-input").value.trim();

      try {
        await updateDoc(doc(db, "orders", order.id), {
          status: newStatus,
          estimatedTime: estimatedTime,
          deliveryCode: deliveryCode,
          deliveryNote: deliveryNote,
          denialReason: newStatus === "Denied" ? deliveryNote : "",
          updatedAt: serverTimestamp()
        });

        if (order.userId) {
          await addDoc(collection(db, "users", order.userId, "notifications"), {
            title: `Order ${code} ${newStatus}!`,
            message: newStatus === "Delivered"
              ? `Your order for ${order.productName} is complete. Check My Orders for details.`
              : `Order ${code} updated to ${newStatus}${deliveryNote ? ` (${deliveryNote})` : ""}.`,
            read: false,
            createdAt: serverTimestamp()
          });
        }

        this.showToast(`Order ${code} updated!`, "success");
        modal.classList.remove("active");
      } catch (err) {
        this.showToast("Error updating order: " + err.message, "error");
      }
    };
  }

  renderAdminWalletRequests() {
    const tbody = document.getElementById("admin-wallet-table-body");
    if (!tbody) return;

    if (this.walletRequests.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" class="text-center p-3 text-muted">No wallet requests yet.</td></tr>`;
      return;
    }

    tbody.innerHTML = this.walletRequests.map(req => `
      <tr>
        <td>
          <div><strong>${this.escapeHtml(req.userName || "User")}</strong></div>
          <small class="text-muted">${this.escapeHtml(req.userEmail || "")}</small>
        </td>
        <td><strong style="color: var(--primary);">${currencyManager.formatNpr(req.amount || 0)}</strong></td>
        <td><span class="target-chip">${this.escapeHtml((req.paymentMethod || "").toUpperCase())}</span></td>
        <td><code>${this.escapeHtml(req.transactionId || "")}</code></td>
        <td><small class="text-muted">${this.formatDateTime(req.createdAt)}</small></td>
        <td><span class="status-pill status-${(req.status || "pending").toLowerCase()}">${this.escapeHtml(req.status || "pending")}</span></td>
        <td>
          <div class="admin-action-group">
            ${req.status === "pending" ? `
              <button class="btn-approve-sm" onclick="window.RamroSewaAdmin.approveWallet('${req.id}')">Approve</button>
              <button class="btn-reject-sm" onclick="window.RamroSewaAdmin.rejectWallet('${req.id}')">Reject</button>
            ` : ""}
            <button class="btn-remove-sm" onclick="window.RamroSewaAdmin.removeWalletRequest('${req.id}')">Remove</button>
          </div>
        </td>
      </tr>
    `).join("");
  }

  async approveWallet(requestId) {
    const req = this.walletRequests.find(r => r.id === requestId);
    if (!req || req.status !== "pending") return;

    try {
      const userRef = doc(db, "users", req.userId);
      const reqRef = doc(db, "walletRequests", req.id);

      await runTransaction(db, async (txn) => {
        const userSnap = await txn.get(userRef);
        const curBalance = userSnap.exists() ? (userSnap.data().walletBalance || 0) : 0;
        txn.update(userRef, { walletBalance: curBalance + req.amount });
        txn.update(reqRef, { status: "approved", approvedAt: serverTimestamp() });
      });

      await addDoc(collection(db, "users", req.userId, "notifications"), {
        title: "Wallet Balance Credited!",
        message: `${currencyManager.formatNpr(req.amount)} has been added to your RamroSewa Wallet.`,
        read: false,
        createdAt: serverTimestamp()
      });

      this.showToast("Balance approved & credited!", "success");
    } catch (err) {
      this.showToast("Error approving balance: " + err.message, "error");
    }
  }

  async rejectWallet(requestId) {
    const req = this.walletRequests.find(r => r.id === requestId);
    if (!req) return;

    try {
      await updateDoc(doc(db, "walletRequests", req.id), {
        status: "rejected",
        rejectedAt: serverTimestamp()
      });

      await addDoc(collection(db, "users", req.userId, "notifications"), {
        title: "Wallet Request Denied",
        message: `Your wallet request for ${currencyManager.formatNpr(req.amount)} could not be verified.`,
        read: false,
        createdAt: serverTimestamp()
      });

      this.showToast("Wallet request rejected.", "info");
    } catch (err) {
      this.showToast(err.message, "error");
    }
  }

  async removeWalletRequest(reqId) {
    try {
      await deleteDoc(doc(db, "walletRequests", reqId));
      this.showToast("Wallet record removed.", "info");
    } catch (err) {
      this.showToast(err.message, "error");
    }
  }

  renderAdminTickets() {
    const container = document.getElementById("admin-tickets-container");
    if (!container) return;

    let filtered = this.tickets;
    if (this.selectedTicketStatus !== "all") {
      filtered = filtered.filter(t => (t.status || "open").toLowerCase() === this.selectedTicketStatus);
    }

    if (filtered.length === 0) {
      container.innerHTML = `<p class="text-muted p-3">No ${this.selectedTicketStatus === 'all' ? '' : this.selectedTicketStatus} tickets.</p>`;
      return;
    }

    container.innerHTML = filtered.map(ticket => {
      const st = (ticket.status || "open").toLowerCase();
      const pillClass = st === "answered" || st === "closed" ? "delivered" : "pending";

      return `
        <div class="admin-ticket-card">
          <div class="ticket-top">
            <div>
              <strong style="font-size: 15px;">${this.escapeHtml(ticket.subject)}</strong>
              <small class="d-block text-muted">
                From: ${this.escapeHtml(ticket.userName || "Customer")} (${this.escapeHtml(ticket.userEmail || "")}) · ${this.formatDateTime(ticket.createdAt)}
              </small>
              ${ticket.orderId ? `<span class="target-chip" style="display:inline-block;margin-top:4px;">Order: ${this.escapeHtml(ticket.orderId)}</span>` : ""}
            </div>
            <div style="display:flex;gap:6px;align-items:center;">
              <span class="status-pill status-${pillClass}">${this.escapeHtml(st)}</span>
              ${st !== "closed" ? `<button class="btn-outline" style="padding:4px 9px;font-size:11px;" onclick="window.RamroSewaAdmin.closeTicket('${ticket.id}')">Close Ticket</button>` : ""}
              <button class="btn-remove-sm" onclick="window.RamroSewaAdmin.removeTicket('${ticket.id}')">Remove</button>
            </div>
          </div>

          <div class="ticket-customer-msg">${this.escapeHtml(ticket.message)}</div>

          ${ticket.replies && ticket.replies.length > 0 ? `
            <div class="existing-replies">
              ${ticket.replies.map(r => `
                <div class="admin-reply-item">
                  <strong>RamroSewa Staff:</strong> ${this.escapeHtml(r.text)}
                </div>
              `).join("")}
            </div>
          ` : ""}

          <div class="reply-input-box">
            <input type="text" id="reply-input-${ticket.id}" class="ramro-input" style="flex:1;min-width:200px;" placeholder="Type your reply to customer...">
            <button class="btn-reply-sm" onclick="window.RamroSewaAdmin.sendTicketReply('${ticket.id}', false)">Send Reply</button>
            <button class="btn-approve-sm" style="padding:10px 14px;font-size:12px;" onclick="window.RamroSewaAdmin.sendTicketReply('${ticket.id}', true)">Reply & Close</button>
          </div>
        </div>
      `;
    }).join("");
  }

  async sendTicketReply(ticketId, closeAfter = false) {
    const input = document.getElementById(`reply-input-${ticketId}`);
    const text = input ? input.value.trim() : "";
    if (!text) return;

    const ticket = this.tickets.find(t => t.id === ticketId);
    if (!ticket) return;

    try {
      const updatedReplies = ticket.replies ? [...ticket.replies] : [];
      updatedReplies.push({ text: text, sentAt: new Date().toISOString() });

      await updateDoc(doc(db, "supportTickets", ticketId), {
        replies: updatedReplies,
        status: closeAfter ? "closed" : "answered",
        updatedAt: serverTimestamp()
      });

      await addDoc(collection(db, "users", ticket.userId, "notifications"), {
        title: "Support Replied to Your Ticket",
        message: `New reply on: "${ticket.subject}"`,
        read: false,
        createdAt: serverTimestamp()
      });

      this.showToast(closeAfter ? "Replied & ticket closed!" : "Reply sent!", "success");
      input.value = "";
    } catch (err) {
      this.showToast(err.message, "error");
    }
  }

  async closeTicket(ticketId) {
    try {
      await updateDoc(doc(db, "supportTickets", ticketId), {
        status: "closed",
        updatedAt: serverTimestamp()
      });
      this.showToast("Ticket marked as Closed.", "info");
    } catch (err) {
      this.showToast(err.message, "error");
    }
  }

  async removeTicket(ticketId) {
    try {
      await deleteDoc(doc(db, "supportTickets", ticketId));
      this.showToast("Ticket deleted.", "info");
    } catch (err) {
      this.showToast(err.message, "error");
    }
  }

  // Clear ALL customer test records from Firebase & Website (keeps products & adminConfig)
  async clearAllTestData() {
    const btn = document.getElementById("btn-confirm-clear-all");
    if (btn) btn.innerText = "Clearing Firebase...";

    try {
      const collectionsToWipe = ["orders", "walletRequests", "supportTickets"];
      for (const colName of collectionsToWipe) {
        const snap = await getDocs(collection(db, colName));
        const batch = writeBatch(db);
        let count = 0;
        for (const d of snap.docs) {
          batch.delete(d.ref);
          count++;
          if (count % 400 === 0) await batch.commit();
        }
        if (count % 400 !== 0) await batch.commit();
      }

      // Also clear notifications subcollections under users
      const usersSnap = await getDocs(collection(db, "users"));
      for (const uDoc of usersSnap.docs) {
        const notifsSnap = await getDocs(collection(db, "users", uDoc.id, "notifications"));
        if (!notifsSnap.empty) {
          const batch = writeBatch(db);
          notifsSnap.docs.forEach(n => batch.delete(n.ref));
          await batch.commit();
        }
      }

      document.getElementById("admin-clear-modal").classList.remove("active");
      this.showToast("All test orders, wallet requests, tickets & notifications cleared!", "success");
    } catch (err) {
      this.showToast("Error clearing data: " + err.message, "error");
    } finally {
      if (btn) btn.innerText = "Yes, Wipe All Test Data";
    }
  }

  async syncLiveRate() {
    this.showToast("Fetching live USD -> NPR rate...", "info");
    const rate = await currencyManager.getUsdToNprRate(true);
    this.showToast(`Updated! Today's rate: 1 USD = Rs. ${rate}`, "success");
    this.updateAdminStats();
  }

  showToast(message, type = "info") {
    const toast = document.createElement("div");
    toast.className = `ramro-toast toast-${type}`;
    toast.innerText = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.classList.add("show"), 10);
    setTimeout(() => {
      toast.classList.remove("show");
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  }

  escapeHtml(str) {
    if (!str) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }
}

const adminPanel = new AdminPanelManager();
window.RamroSewaAdmin = adminPanel;

document.addEventListener("DOMContentLoaded", () => {
  adminPanel.init();
});