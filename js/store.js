// RamroSewa Store & Interactive 4-Step Checkout Flow
import {
  collection,
  addDoc,
  doc,
  runTransaction,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { db } from "./firebase-config.js";
import { DEFAULT_PRODUCTS, CATEGORIES, TIKTOK_ONE_COIN_GIFTS } from "./catalog.js";
import { currencyManager } from "./currency.js";
import { authManager } from "./auth.js";
import { accountManager } from "./account.js";

export function generateOrderId() {
  const random5 = Math.floor(10000 + Math.random() * 90000);
  return `RMS-${random5}`;
}

export class StoreManager {
  constructor() {
    this.products = [...DEFAULT_PRODUCTS];
    this.activeCategory = "all";
    this.activeProduct = null;
    this.selectedPackage = null;
    this.selectedPaymentMethod = "wallet";
  }

  init() {
    this.renderCategoryTabs();
    this.renderProductGrid();
    this.setupListeners();
  }

  setupListeners() {
    const searchInput = document.getElementById("store-search");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        this.renderProductGrid(e.target.value.toLowerCase().trim());
      });
    }
  }

  renderCategoryTabs() {
    const container = document.getElementById("category-tabs");
    if (!container) return;

    container.innerHTML = CATEGORIES.map(cat => `
      <button class="cat-pill ${cat.id === this.activeCategory ? 'active' : ''}" data-cat="${cat.id}">
        <span class="cat-name">${cat.name}</span>
      </button>
    `).join("");

    container.querySelectorAll(".cat-pill").forEach(btn => {
      btn.addEventListener("click", () => {
        container.querySelectorAll(".cat-pill").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        this.activeCategory = btn.getAttribute("data-cat");
        this.renderProductGrid();
      });
    });
  }

  getPackagePrice(pkg) {
    if (pkg.fixedNpr) return pkg.fixedNpr;
    return currencyManager.calcPrice(pkg.usd, pkg.margin || 180);
  }

  renderProductGrid(searchQuery = "") {
    const grid = document.getElementById("product-grid");
    if (!grid) return;

    let filtered = this.products;

    if (this.activeCategory !== "all") {
      filtered = filtered.filter(p => p.category === this.activeCategory);
    }

    if (searchQuery) {
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(searchQuery) ||
        p.description.toLowerCase().includes(searchQuery)
      );
    }

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 48px;">
          <p class="text-muted">No products found matching "${this.escapeHtml(searchQuery)}".</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered.map(product => {
      const startingPrice = this.getPackagePrice(product.packages[0]);
      const actionLabel = product.buttonText || "Top Up";

      return `
        <div class="product-card" data-id="${product.id}">
          <div class="product-card-top">
            <div class="product-logo-box">
              <img src="${product.logo}" alt="${product.name}" class="product-brand-img" onerror="this.onerror=null; this.src='${product.fallbackLogo || ''}';">
            </div>
            <span class="product-badge">${product.badge}</span>
          </div>

          <h3 class="product-title">${product.name}</h3>
          <p class="product-desc">${product.description}</p>

          <div class="product-card-bottom">
            <div class="price-stack">
              <span class="price-label">Starts at</span>
              <strong class="price-val">${currencyManager.formatNpr(startingPrice)}</strong>
            </div>
            <button class="btn-topup" onclick="window.RamroSewaStore.openProductModal('${product.id}')">
              ${actionLabel}
            </button>
          </div>
        </div>
      `;
    }).join("");
  }

  openProductModal(productId) {
    const product = this.products.find(p => p.id === productId);
    if (!product) return;

    this.activeProduct = product;
    this.selectedPackage = product.packages[0];
    this.selectedPaymentMethod = "wallet";

    const modal = document.getElementById("product-modal");
    const container = document.getElementById("product-modal-content");
    if (!modal || !container) return;

    const initialPrice = this.getPackagePrice(this.selectedPackage);
    const isTikTokLive = product.deliveryType === "tiktok_live";

    const tikTokScheduleHtml = isTikTokLive ? `
      <div class="form-group mt-2" style="background: var(--bg-subtle); padding: 12px; border-radius: var(--radius-md); border: 1px solid var(--border-color);">
        <label>Your TikTok LIVE Time (Nepal Time · NPT) <span class="req">*</span></label>
        <div style="display: grid; grid-template-columns: 1.2fr 1fr 1fr 1fr; gap: 8px; margin-top: 6px;">
          <select id="tt-live-day" class="ramro-input">
            <option value="Today">Today</option>
            <option value="Tomorrow">Tomorrow</option>
          </select>
          <select id="tt-live-hour" class="ramro-input">
            ${[1,2,3,4,5,6,7,8,9,10,11,12].map(h => `<option value="${h}">${h} Hr</option>`).join("")}
          </select>
          <select id="tt-live-min" class="ramro-input">
            ${["00","05","10","15","20","25","30","35","40","45","50","55"].map(m => `<option value="${m}">${m} Min</option>`).join("")}
          </select>
          <select id="tt-live-ampm" class="ramro-input">
            <option value="PM">PM</option>
            <option value="AM">AM</option>
          </select>
        </div>
        <small class="text-muted d-block mt-2">🇳🇵 Nepal Standard Time (NPT) automatically applied. We will join your live stream at this time.</small>
      </div>

      <div class="form-group mt-2" id="tt-one-coin-picker-wrap" style="display: ${this.selectedPackage.isOneCoinBundle ? 'block' : 'none'};">
        <label>Choose Your 1-Coin Gift Type <span class="req">*</span></label>
        <select id="tt-one-coin-gift" class="ramro-input">
          ${TIKTOK_ONE_COIN_GIFTS.map(g => `<option value="${g}">${g}</option>`).join("")}
        </select>
      </div>
    ` : "";

    container.innerHTML = `
      <div class="modal-header-hero">
        <div class="product-logo-box" style="width: 54px; height: 54px; flex-shrink: 0;">
          <img src="${product.logo}" alt="${product.name}" class="product-brand-img" onerror="this.onerror=null; this.src='${product.fallbackLogo || ''}';">
        </div>
        <div>
          <h2>${product.name}</h2>
          <p>${product.description}</p>
        </div>
        <button class="btn-close-modal" onclick="document.getElementById('product-modal').classList.remove('active')">&times;</button>
      </div>

      <!-- STEP 1: DETAILS -->
      <div class="step-box">
        <div class="step-header">
          <span class="step-num">1</span>
          <h4>Enter Details</h4>
        </div>
        <div class="step-body" id="modal-fields-container">
          ${product.fields.map(f => `
            <div class="form-group">
              <label>${f.label} ${f.required ? '<span class="req">*</span>' : ''}</label>
              <input type="text" id="input-${f.name}" class="ramro-input" placeholder="${f.placeholder}" ${f.required ? 'required' : ''}>
            </div>
          `).join("")}
          ${tikTokScheduleHtml}
          <small class="field-note">🔒 Zero personal password required. Your account stays 100% private.</small>
        </div>
      </div>

      <!-- STEP 2: SELECT PACKAGE -->
      <div class="step-box">
        <div class="step-header">
          <span class="step-num">2</span>
          <h4>${isTikTokLive ? 'Select LIVE Gift' : 'Select Package'}</h4>
        </div>
        <div class="package-grid" id="modal-package-grid">
          ${product.packages.map((pkg, idx) => {
            const price = this.getPackagePrice(pkg);
            return `
              <div class="package-tile ${idx === 0 ? 'selected' : ''}" data-pkg-id="${pkg.id}">
                ${pkg.tag ? `<span class="pkg-tag">${pkg.tag}</span>` : ''}
                <strong class="pkg-name">${pkg.name}</strong>
                <span class="pkg-price">${currencyManager.formatNpr(price)}</span>
                ${pkg.compareNpr ? `<span class="pkg-compare">Regular: ${currencyManager.formatNpr(pkg.compareNpr)}</span>` : ''}
              </div>
            `;
          }).join("")}
        </div>
      </div>

      <!-- STEP 3: PAYMENT METHOD -->
      <div class="step-box">
        <div class="step-header">
          <span class="step-num">3</span>
          <h4>Payment Method</h4>
        </div>
        <div class="payment-methods-grid">
          <label class="pay-option active">
            <input type="radio" name="paymethod" value="wallet" checked>
            <div class="pay-option-content">
              <strong>RamroSewa Wallet</strong>
              <small>Available Balance: <span class="live-wallet-balance">${currencyManager.formatNpr(accountManager.walletBalance)}</span></small>
            </div>
          </label>
          <label class="pay-option">
            <input type="radio" name="paymethod" value="qr_esewa_khalti">
            <div class="pay-option-content">
              <strong>Direct QR Pay (eSewa / Khalti / Fonepay)</strong>
              <small>Scan store QR & enter transaction code</small>
            </div>
          </label>
        </div>

        <div id="qr-pay-details" class="qr-pay-details" style="display: none;">
          <p class="text-sm text-muted mb-2">Scan our official store QR from eSewa, Khalti, or Mobile Banking, then enter your Transaction ID below:</p>
          <div class="qr-box">
            <img src="./logo.png" alt="RamroSewa" class="qr-brand-logo" onerror="this.style.display='none'">
            <span class="qr-tag">Fonepay / eSewa / Khalti</span>
            <p><strong>RamroSewa Official</strong></p>
            <small class="text-muted d-block">Account / Mobile: 98XXXXXXXX</small>
          </div>
          <div class="form-group mt-2">
            <label>Transaction ID / Remarks <span class="req">*</span></label>
            <input type="text" id="qr-transaction-id" class="ramro-input" placeholder="e.g. 2938491029">
          </div>
        </div>
      </div>

      <!-- STEP 4: CONFIRMATION BAR -->
      <div class="modal-footer-bar">
        <div class="footer-price-info">
          <span>Final Total</span>
          <strong id="modal-footer-price">${currencyManager.formatNpr(initialPrice)}</strong>
          <span class="zero-fee-note">🛡️ Zero hidden checkout fees</span>
        </div>
        <button class="btn-confirm-order" id="btn-submit-order">
          Confirm Order
        </button>
      </div>
    `;

    modal.classList.add("active");
    this.attachModalEvents(product);
  }

  attachModalEvents(product) {
    const tiles = document.querySelectorAll(".package-tile");
    const oneCoinWrap = document.getElementById("tt-one-coin-picker-wrap");

    tiles.forEach(tile => {
      tile.addEventListener("click", () => {
        tiles.forEach(t => t.classList.remove("selected"));
        tile.classList.add("selected");
        const pkgId = tile.getAttribute("data-pkg-id");
        this.selectedPackage = product.packages.find(p => p.id === pkgId);

        const price = this.getPackagePrice(this.selectedPackage);
        document.getElementById("modal-footer-price").innerText = currencyManager.formatNpr(price);

        // Toggle 1-coin gift selector visibility for TikTok LIVE Gifts
        if (oneCoinWrap) {
          oneCoinWrap.style.display = this.selectedPackage.isOneCoinBundle ? "block" : "none";
        }
      });
    });

    const payRadios = document.querySelectorAll("input[name='paymethod']");
    const qrBox = document.getElementById("qr-pay-details");
    payRadios.forEach(radio => {
      radio.addEventListener("change", (e) => {
        document.querySelectorAll(".pay-option").forEach(p => p.classList.remove("active"));
        e.target.closest(".pay-option").classList.add("active");
        this.selectedPaymentMethod = e.target.value;
        if (qrBox) {
          qrBox.style.display = this.selectedPaymentMethod === "qr_esewa_khalti" ? "block" : "none";
        }
      });
    });

    const submitBtn = document.getElementById("btn-submit-order");
    if (submitBtn) {
      submitBtn.addEventListener("click", () => this.processOrder(product));
    }
  }

  async processOrder(product) {
    if (!authManager.currentUser) {
      authManager.showToast("Please sign in to place an order.", "error");
      document.getElementById("auth-modal").classList.add("active");
      return;
    }

    const targetData = {};
    for (const f of product.fields) {
      const el = document.getElementById(`input-${f.name}`);
      const val = el ? el.value.trim() : "";
      if (f.required && !val) {
        authManager.showToast(`Please enter ${f.label}`, "error");
        if (el) el.focus();
        return;
      }
      if (val) targetData[f.name] = val;
    }

    let finalPackageLabel = this.selectedPackage.name;

    // Collect Nepal Timezone schedule for TikTok LIVE Gifts
    if (product.deliveryType === "tiktok_live") {
      const day = document.getElementById("tt-live-day")?.value || "Today";
      const hr = document.getElementById("tt-live-hour")?.value || "8";
      const min = document.getElementById("tt-live-min")?.value || "00";
      const ampm = document.getElementById("tt-live-ampm")?.value || "PM";
      targetData.liveSchedule = `${day} ${hr}:${min} ${ampm} NPT`;

      if (this.selectedPackage.isOneCoinBundle) {
        const chosenGift = document.getElementById("tt-one-coin-gift")?.value || "Rose (1 Coin)";
        finalPackageLabel = `${this.selectedPackage.name} · ${chosenGift}`;
      }
    }

    const priceNpr = this.getPackagePrice(this.selectedPackage);
    const orderCode = generateOrderId();
    const targetInfo = Object.values(targetData).join(" | ");

    const orderPayload = {
      orderCode: orderCode,
      userId: authManager.currentUser.uid,
      userEmail: authManager.currentUser.email,
      userName: authManager.currentUser.displayName || "Customer",
      productId: product.id,
      category: product.category,
      deliveryType: product.deliveryType,
      productLogo: product.logo,
      fallbackLogo: product.fallbackLogo || "",
      productName: `${product.name} (${finalPackageLabel})`,
      packageId: this.selectedPackage.id,
      totalNpr: priceNpr,
      targetData: targetData,
      targetInfo: targetInfo,
      estimatedTime: product.deliveryType === "tiktok_live" ? targetData.liveSchedule : "5 minutes",
      deliveryCode: "",
      deliveryNote: "",
      createdAt: serverTimestamp()
    };

    if (this.selectedPaymentMethod === "wallet") {
      if (accountManager.walletBalance < priceNpr) {
        authManager.showToast(`Insufficient balance (${currencyManager.formatNpr(accountManager.walletBalance)}). Load wallet or choose QR pay.`, "error");
        return;
      }

      try {
        const userRef = doc(db, "users", authManager.currentUser.uid);
        await runTransaction(db, async (txn) => {
          const userSnap = await txn.get(userRef);
          if (!userSnap.exists()) throw new Error("User record not found");
          const curBal = userSnap.data().walletBalance || 0;
          if (curBal < priceNpr) throw new Error("Insufficient funds");

          txn.update(userRef, { walletBalance: curBal - priceNpr });

          const newOrderRef = doc(collection(db, "orders"));
          txn.set(newOrderRef, {
            ...orderPayload,
            paymentMethod: "Wallet",
            status: "Processing"
          });
        });

        authManager.showToast(`Order ${orderCode} placed! Check My Orders for live status.`, "success");
        document.getElementById("product-modal").classList.remove("active");
      } catch (err) {
        authManager.showToast(err.message, "error");
      }
    } else {
      const qrTxnInput = document.getElementById("qr-transaction-id");
      const txnVal = qrTxnInput ? qrTxnInput.value.trim() : "";
      if (!txnVal || txnVal.length < 4) {
        authManager.showToast("Please enter your QR Transaction ID / Remarks.", "error");
        if (qrTxnInput) qrTxnInput.focus();
        return;
      }

      try {
        await addDoc(collection(db, "orders"), {
          ...orderPayload,
          paymentMethod: "QR (Pending Verification)",
          transactionId: txnVal,
          status: "Pending"
        });

        authManager.showToast(`Order ${orderCode} submitted! Payment will be verified in minutes.`, "success");
        document.getElementById("product-modal").classList.remove("active");
      } catch (err) {
        authManager.showToast("Order submission error: " + err.message, "error");
      }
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

export const storeManager = new StoreManager();
window.RamroSewaStore = storeManager;