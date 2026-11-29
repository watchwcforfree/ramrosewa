// RamroSewa Account, Minimal Logo Square Orders, Wallet, Notifications & Support
import {
  doc,
  onSnapshot,
  collection,
  query,
  where,
  addDoc,
  writeBatch,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { db } from "./firebase-config.js";
import { authManager } from "./auth.js";
import { currencyManager } from "./currency.js";
import { DEFAULT_PRODUCTS } from "./catalog.js";

export class AccountManager {
  constructor() {
    this.userDocUnsub = null;
    this.ordersUnsub = null;
    this.walletRequestsUnsub = null;
    this.supportUnsub = null;
    this.notifsUnsub = null;

    this.walletBalance = 0;
    this.orders = [];
    this.walletRequests = [];
    this.tickets = [];
    this.notifications = [];
  }

  init() {
    authManager.onAuthChange((user) => {
      if (user) {
        this.subscribeUserData(user.uid);
      } else {
        this.unsubscribeAll();
        this.updateWalletUI();
        this.renderOrders();
        this.renderNotifications();
      }
    });
  }

  subscribeUserData(uid) {
    this.unsubscribeAll();

    this.userDocUnsub = onSnapshot(doc(db, "users", uid), (snap) => {
      if (snap.exists()) {
        this.walletBalance = snap.data().walletBalance || 0;
        this.updateWalletUI();
      }
    });

    const ordersQuery = query(collection(db, "orders"), where("userId", "==", uid));
    this.ordersUnsub = onSnapshot(ordersQuery, (snapshot) => {
      this.orders = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      this.orders.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      this.renderOrders();
    });

    const walletReqQuery = query(collection(db, "walletRequests"), where("userId", "==", uid));
    this.walletRequestsUnsub = onSnapshot(walletReqQuery, (snapshot) => {
      this.walletRequests = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      this.walletRequests.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      this.renderWalletHistory();
    });

    const supportQuery = query(collection(db, "supportTickets"), where("userId", "==", uid));
    this.supportUnsub = onSnapshot(supportQuery, (snapshot) => {
      this.tickets = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      this.tickets.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      this.renderSupportHistory();
    });

    this.notifsUnsub = onSnapshot(collection(db, "users", uid, "notifications"), (snapshot) => {
      this.notifications = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      this.notifications.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      this.renderNotifications();
    });
  }

  unsubscribeAll() {
    if (this.userDocUnsub) this.userDocUnsub();
    if (this.ordersUnsub) this.ordersUnsub();
    if (this.walletRequestsUnsub) this.walletRequestsUnsub();
    if (this.supportUnsub) this.supportUnsub();
    if (this.notifsUnsub) this.notifsUnsub();
    this.walletBalance = 0;
    this.orders = [];
    this.walletRequests = [];
    this.tickets = [];
    this.notifications = [];
  }

  updateWalletUI() {
    const display = currencyManager.formatNpr(this.walletBalance);
    document.querySelectorAll(".live-wallet-balance").forEach(el => {
      el.innerText = display;
    });
  }

  formatExactDateTime(ts) {
    if (!ts || !ts.seconds) return "Just now";
    const d = new Date(ts.seconds * 1000);
    const datePart = d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
    const timePart = d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true });
    return `${datePart} · ${timePart}`;
  }

  getOrderProductMeta(order) {
    const prod = DEFAULT_PRODUCTS.find(p => p.id === order.productId);
    return {
      logo: order.productLogo || prod?.logo || "./logo.png",
      fallbackLogo: order.fallbackLogo || prod?.fallbackLogo || "./logo.png",
      deliveryType: order.deliveryType || prod?.deliveryType || ""
    };
  }

  async requestLoadBalance(amountNpr, paymentMethod, txnId) {
    if (!authManager.currentUser) {
      authManager.showToast("Please sign in first.", "error");
      return false;
    }
    const cleanAmount = parseInt(amountNpr, 10);
    if (isNaN(cleanAmount) || cleanAmount < 50) {
      authManager.showToast("Minimum load amount is Rs. 50.", "error");
      return false;
    }
    if (!txnId || txnId.trim().length < 4) {
      authManager.showToast("Please enter a valid Transaction Code or Remarks.", "error");
      return false;
    }

    try {
      await addDoc(collection(db, "walletRequests"), {
        userId: authManager.currentUser.uid,
        userName: authManager.currentUser.displayName || "Customer",
        userEmail: authManager.currentUser.email,
        amount: cleanAmount,
        paymentMethod: paymentMethod,
        transactionId: txnId.trim(),
        status: "pending",
        createdAt: serverTimestamp()
      });
      authManager.showToast("Balance request submitted! Verified within 5 minutes.", "success");
      return true;
    } catch (e) {
      authManager.showToast("Error submitting request: " + e.message, "error");
      return false;
    }
  }

  async submitSupportTicket(subject, category, message, orderId = "") {
    if (!authManager.currentUser) {
      authManager.showToast("Please sign in to contact support.", "error");
      return false;
    }
    if (!message || message.trim().length < 3) {
      authManager.showToast("Please provide details in your message.", "error");
      return false;
    }

    try {
      await addDoc(collection(db, "supportTickets"), {
        userId: authManager.currentUser.uid,
        userEmail: authManager.currentUser.email,
        userName: authManager.currentUser.displayName || "Customer",
        subject: subject || "General Support",
        category: category || "Order Issue",
        message: message.trim(),
        orderId: orderId.trim(),
        status: "open",
        replies: [],
        createdAt: serverTimestamp()
      });
      authManager.showToast("Ticket sent! Our team in Nepal will reply shortly.", "success");
      return true;
    } catch (e) {
      authManager.showToast("Failed to send ticket: " + e.message, "error");
      return false;
    }
  }

  // Minimal Clean Logo Squares (No Order ID / ETA / Price Clutter Outside)
  renderOrders() {
    const container = document.getElementById("my-orders-list");
    if (!container) return;

    if (!authManager.currentUser) {
      container.innerHTML = `<p class="text-muted p-3">Sign in to view your orders.</p>`;
      return;
    }

    if (this.orders.length === 0) {
      container.innerHTML = `
        <div class="text-center p-3">
          <p class="text-muted mb-2">No orders placed yet.</p>
          <button class="btn-primary" onclick="window.RamroSewaApp.switchView('store')">Browse Store</button>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div class="orders-square-grid">
        ${this.orders.map(order => {
          const meta = this.getOrderProductMeta(order);
          const status = order.status || "Pending";
          const statusClass = `status-${status.toLowerCase()}`;

          return `
            <div class="order-square-card" onclick="window.RamroSewaAccount.openOrderDetail('${order.id}')">
              <div class="order-sq-logo-frame">
                <img src="${meta.logo}" alt="" class="product-brand-img" onerror="this.onerror=null;this.src='${meta.fallbackLogo}';">
              </div>

              <span class="status-pill ${statusClass}">${this.escapeHtml(status)}</span>

              <div class="order-sq-view-link">View Details →</div>
            </div>
          `;
        }).join("")}
      </div>
    `;
  }

  // Full Order Receipt Modal when Square is Clicked
  openOrderDetail(orderId) {
    const order = this.orders.find(o => o.id === orderId);
    if (!order) return;

    const modal = document.getElementById("order-detail-modal");
    const content = document.getElementById("order-detail-content");
    if (!modal || !content) return;

    const meta = this.getOrderProductMeta(order);
    const code = order.orderCode || `#${order.id.slice(-6).toUpperCase()}`;
    const status = order.status || "Pending";
    const statusClass = `status-${status.toLowerCase()}`;
    const exactTime = this.formatExactDateTime(order.createdAt);

    const hasCode = order.deliveryCode && order.deliveryCode.trim().length > 0;
    const isNoCodeType = ["tiktok_live", "uid_topup", "mobile_recharge"].includes(meta.deliveryType);

    let deliverySection = "";
    if (hasCode) {
      deliverySection = `
        <div class="order-delivery-box">
          <span class="delivery-label" style="font-size:12px;font-weight:700;display:block;margin-bottom:6px;">
            Delivered Credentials / Redeem Code
          </span>
          <div class="copy-box">
            <code>${this.escapeHtml(order.deliveryCode)}</code>
            <button class="btn-copy" onclick="navigator.clipboard.writeText('${this.escapeHtml(order.deliveryCode)}'); window.RamroSewaAuth.showToast('Copied!', 'success');">Copy</button>
          </div>
        </div>
      `;
    } else if (status === "Delivered" && isNoCodeType) {
      deliverySection = `
        <div class="order-delivery-box">
          <strong style="font-size:13px;color:#15803d;">✅ Delivered directly to your account</strong>
          <p class="text-sm text-muted mt-1">
            ${meta.deliveryType === "tiktok_live" ? "Gifts sent live on your TikTok stream. No redeem code needed." : "Top-up credited directly to your target ID/number."}
          </p>
        </div>
      `;
    }

    // Denial Reason Box if Admin denied the payment
    let denialBox = "";
    if (status === "Denied" || status === "Cancelled") {
      const reasonText = order.denialReason || order.deliveryNote || "Payment could not be verified.";
      denialBox = `
        <div class="denial-reason-box">
          <strong>Order ${this.escapeHtml(status)}:</strong> ${this.escapeHtml(reasonText)}
        </div>
      `;
    }

    content.innerHTML = `
      <div class="modal-header-hero">
        <div class="product-logo-box" style="width:50px;height:50px;flex-shrink:0;">
          <img src="${meta.logo}" alt="" class="product-brand-img" onerror="this.onerror=null;this.src='${meta.fallbackLogo}';">
        </div>
        <div>
          <span class="status-pill ${statusClass}" style="margin-bottom:4px;display:inline-block;">${this.escapeHtml(status)}</span>
          <h2 style="font-size:18px;">${this.escapeHtml(order.productName || "Order Details")}</h2>
        </div>
        <button class="btn-close-modal" onclick="document.getElementById('order-detail-modal').classList.remove('active')">&times;</button>
      </div>

      <div style="padding:20px;">
        <div class="receipt-rows">
          <div class="receipt-row">
            <span>Order Number</span>
            <strong style="color:var(--primary);">${this.escapeHtml(code)}</strong>
          </div>
          <div class="receipt-row">
            <span>Date & Exact Time</span>
            <strong>${exactTime}</strong>
          </div>
          <div class="receipt-row">
            <span>Target</span>
            <span class="target-chip">${this.escapeHtml(order.targetInfo || "N/A")}</span>
          </div>
          <div class="receipt-row">
            <span>Paid Via</span>
            <strong>${this.escapeHtml(order.paymentMethod || "Wallet")}</strong>
          </div>
          <div class="receipt-row">
            <span>Total Paid</span>
            <strong style="color:var(--primary);font-size:16px;">${currencyManager.formatNpr(order.totalNpr || 0)}</strong>
          </div>
          ${order.estimatedTime ? `
            <div class="receipt-row">
              <span>Allocated Time</span>
              <strong>${this.escapeHtml(order.estimatedTime)}</strong>
            </div>
          ` : ""}
        </div>

        ${denialBox}

        ${status !== "Denied" && status !== "Cancelled" && order.deliveryNote ? `
          <div class="mt-2" style="background:var(--bg-subtle);padding:10px 14px;border-radius:var(--radius-md);font-size:13px;border-left:3px solid var(--brand-navy);">
            <strong>Admin Note:</strong> ${this.escapeHtml(order.deliveryNote)}
          </div>
        ` : ""}

        ${deliverySection}
      </div>
    `;

    modal.classList.add("active");
  }

  renderWalletHistory() {
    const container = document.getElementById("wallet-history-list");
    if (!container) return;

    if (this.walletRequests.length === 0) {
      container.innerHTML = `<p class="text-muted p-2">No balance load requests yet.</p>`;
      return;
    }

    container.innerHTML = this.walletRequests.map(req => `
      <div class="history-item">
        <div>
          <strong>${this.escapeHtml((req.paymentMethod || "").toUpperCase())}</strong>
          <small class="d-block text-muted">Txn: ${this.escapeHtml(req.transactionId)} · ${this.formatExactDateTime(req.createdAt)}</small>
        </div>
        <div style="text-align:right;">
          <strong class="d-block">${currencyManager.formatNpr(req.amount)}</strong>
          <span class="status-pill status-${(req.status || "pending").toLowerCase()}">${this.escapeHtml(req.status)}</span>
        </div>
      </div>
    `).join("");
  }

  renderSupportHistory() {
    const container = document.getElementById("support-tickets-list");
    if (!container) return;

    if (this.tickets.length === 0) {
      container.innerHTML = `<p class="text-muted p-2">No open support tickets.</p>`;
      return;
    }

    container.innerHTML = this.tickets.map(t => `
      <div class="ticket-card">
        <div class="ticket-header">
          <div>
            <strong style="font-size:14px;">${this.escapeHtml(t.subject)}</strong>
            <small class="d-block text-muted">${this.formatExactDateTime(t.createdAt)}</small>
          </div>
          <span class="status-pill status-${(t.status || "open").toLowerCase() === "answered" || (t.status || "").toLowerCase() === "closed" ? "delivered" : "pending"}">
            ${this.escapeHtml(t.status || "open")}
          </span>
        </div>

        <p class="ticket-msg">${this.escapeHtml(t.message)}</p>

        ${t.replies && t.replies.length > 0 ? `
          <div class="ticket-replies">
            ${t.replies.map(r => `
              <div class="reply-bubble">
                <small><strong>RamroSewa Support:</strong></small>
                <p>${this.escapeHtml(r.text)}</p>
              </div>
            `).join("")}
          </div>
        ` : `<small class="text-muted">Waiting for staff reply...</small>`}
      </div>
    `).join("");
  }

  renderNotifications() {
    const countBadge = document.getElementById("notif-badge");
    const container = document.getElementById("notifs-dropdown-content");

    const unreadCount = this.notifications.filter(n => n.read !== true).length;

    if (countBadge) {
      countBadge.innerText = unreadCount;
      countBadge.style.display = unreadCount > 0 ? "flex" : "none";
    }

    if (container) {
      if (this.notifications.length === 0) {
        container.innerHTML = `<p class="notif-empty">No notifications yet</p>`;
      } else {
        container.innerHTML = this.notifications.map(n => `
          <div class="notif-item ${n.read !== true ? 'notif-unread' : ''}">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <strong>${this.escapeHtml(n.title || "Notification")}</strong>
              <small class="text-muted" style="font-size:10px;">${n.createdAt?.seconds ? new Date(n.createdAt.seconds * 1000).toLocaleDateString("en-GB", { day: "2-digit", month: "short" }) : "Now"}</small>
            </div>
            <p>${this.escapeHtml(n.message || "")}</p>
          </div>
        `).join("");
      }
    }
  }

  async markAllNotificationsRead() {
    if (!authManager.currentUser) return;
    const unread = this.notifications.filter(n => n.read !== true);
    if (unread.length === 0) return;

    const countBadge = document.getElementById("notif-badge");
    if (countBadge) countBadge.style.display = "none";

    try {
      const batch = writeBatch(db);
      unread.forEach(n => {
        const ref = doc(db, "users", authManager.currentUser.uid, "notifications", n.id);
        batch.update(ref, { read: true });
      });
      await batch.commit();
    } catch (e) {
      console.warn("[Notifs] Mark read notice:", e.message);
    }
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

export const accountManager = new AccountManager();
window.RamroSewaAccount = accountManager;
window.RamroSewaAuth = authManager;