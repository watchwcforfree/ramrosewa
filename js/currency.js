// RamroSewa Dynamic Currency Engine
// Anchored to the real Nepal commercial exchange rate (1 USD ≈ 149.09 NPR)
const API_NINJAS_KEY = "t5fx3JKfMockN6gU4CNvCKE5wq9TlqiaVIhmfLBC";
const API_URL = "https://api.api-ninjas.com/v1/convertcurrency?have=USD&want=NPR&amount=1";
const CACHE_KEY = "RamroSewa_usd_npr_rate";
const CACHE_TIME_KEY = "RamroSewa_usd_npr_timestamp";
export const DEFAULT_RATE = 149.09; // Real-world bank card selling rate

export class CurrencyManager {
  constructor() {
    this.currentRate = DEFAULT_RATE;
    this.lastUpdated = null;
  }

  async getUsdToNprRate(forceRefresh = false) {
    const cachedRate = localStorage.getItem(CACHE_KEY);
    const cachedTime = localStorage.getItem(CACHE_TIME_KEY);
    const oneHour = 60 * 60 * 1000;

    if (!forceRefresh && cachedRate && cachedTime && (Date.now() - parseInt(cachedTime)) < oneHour) {
      this.currentRate = parseFloat(cachedRate);
      this.lastUpdated = new Date(parseInt(cachedTime));
      return this.currentRate;
    }

    try {
      const response = await fetch(API_URL, {
        method: "GET",
        headers: { "X-Api-Key": API_NINJAS_KEY }
      });

      if (response.ok) {
        const data = await response.json();
        if (data && data.new_amount) {
          // If the interbank API returns ~148.5, commercial card rate is ~149.09
          this.currentRate = Math.max(parseFloat(data.new_amount), DEFAULT_RATE);
          localStorage.setItem(CACHE_KEY, this.currentRate.toString());
          localStorage.setItem(CACHE_TIME_KEY, Date.now().toString());
          return this.currentRate;
        }
      }
    } catch (e) {
      console.warn("[RamroSewa] Using commercial default rate: Rs.", DEFAULT_RATE);
    }

    this.currentRate = cachedRate ? parseFloat(cachedRate) : DEFAULT_RATE;
    return this.currentRate;
  }

  // Calculate final NPR price for USD items
  calcPrice(usdAmount, marginNpr = 150) {
    const baseNpr = usdAmount * this.currentRate;
    return Math.round(baseNpr + marginNpr);
  }

  formatNpr(amount) {
    return "Rs. " + Number(amount).toLocaleString('en-IN');
  }
}

export const currencyManager = new CurrencyManager();