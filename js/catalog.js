// RamroSewa Master Catalog (Powered by Logo.dev CDN · Excludes PS5 & GTA 6)
const LOGODEV_KEY = "pk_fuEO0Vt3RFaewD7JQ6EA2A";

export const getLogoUrl = (domain) => {
  return `https://img.logo.dev/${domain}?token=${LOGODEV_KEY}&format=webp&retina=true`;
};

export const TIKTOK_ONE_COIN_GIFTS = [
  "Rose (1 Coin)",
  "You're Awesome (1 Coin)",
  "White Rose (1 Coin)",
  "Flame Heart (1 Coin)",
  "Heart Me (1 Coin)",
  "Love You So Much (1 Coin)",
  "Blow a Kiss (1 Coin)"
];

export const CATEGORIES = [
  { id: "all", name: "All Products" },
  { id: "gaming", name: "Game Top-Up" },
  { id: "tiktok", name: "TikTok Coins & LIVE" },
  { id: "aitools", name: "AI & Creator Tools" },
  { id: "giftcards", name: "Gift Cards" },
  { id: "streaming", name: "Streaming & Music" },
  { id: "education", name: "Education & Badges" },
  { id: "telegram", name: "Telegram Hub" },
  { id: "recharge", name: "Nepal Recharge" }
];

export const DEFAULT_PRODUCTS = [
  // ================= GAMING TOP-UP =================
  {
    id: "ff_diamonds",
    name: "Free Fire Diamonds (BD)",
    category: "gaming",
    badge: "Direct UID",
    buttonText: "Top Up",
    deliveryType: "uid_topup",
    logo: getLogoUrl("ff.garena.com"),
    fallbackLogo: "https://cdn.simpleicons.org/garena/E53935",
    description: "Direct UID Top-Up for Bangladesh & Nepal Server. Zero password required.",
    packages: [
      { id: "ff_115", name: "115 Diamonds", fixedNpr: 112, compareNpr: 125 },
      { id: "ff_240", name: "240 Diamonds", fixedNpr: 224, compareNpr: 240, tag: "Popular" },
      { id: "ff_610", name: "610 Diamonds", fixedNpr: 559, compareNpr: 590, tag: "Best Value" },
      { id: "ff_1240", name: "1,240 Diamonds", fixedNpr: 1115, compareNpr: 1170 },
      { id: "ff_2530", name: "2,530 Diamonds", fixedNpr: 2220, compareNpr: 2350 },
      { id: "ff_weekly", name: "Weekly Membership", fixedNpr: 224, compareNpr: 240, tag: "Hot" },
      { id: "ff_monthly", name: "Monthly Membership", fixedNpr: 1115, compareNpr: 1170 }
    ],
    fields: [
      { name: "playerUid", label: "Player UID", placeholder: "e.g. 192847192", required: true },
      { name: "nickname", label: "In-Game Name (Optional)", placeholder: "To verify your ID", required: false }
    ]
  },
  {
    id: "pubg_uc",
    name: "PUBG Mobile UC",
    category: "gaming",
    badge: "Direct UID",
    buttonText: "Top Up",
    deliveryType: "uid_topup",
    logo: getLogoUrl("pubgmobile.com"),
    fallbackLogo: "https://cdn.simpleicons.org/pubg/F1A80A",
    description: "Instant PUBG Mobile UC via Player Character ID. No login needed.",
    packages: [
      { id: "pubg_60", name: "60 UC", fixedNpr: 145, compareNpr: 165 },
      { id: "pubg_325", name: "325 UC", fixedNpr: 699, compareNpr: 760, tag: "Popular" },
      { id: "pubg_660", name: "660 UC", fixedNpr: 1390, compareNpr: 1490, tag: "Best Value" },
      { id: "pubg_1800", name: "1,800 UC", fixedNpr: 3480, compareNpr: 3750 }
    ],
    fields: [
      { name: "playerUid", label: "Character ID (UID)", placeholder: "e.g. 518492049", required: true }
    ]
  },
  {
    id: "mlbb_diamonds",
    name: "Mobile Legends Diamonds",
    category: "gaming",
    badge: "ID + Zone",
    buttonText: "Top Up",
    deliveryType: "uid_topup",
    logo: getLogoUrl("mobilelegends.com"),
    fallbackLogo: getLogoUrl("moonton.com"),
    description: "Fast MLBB diamond recharge using User ID and Zone ID.",
    packages: [
      { id: "ml_86", name: "86 Diamonds", fixedNpr: 195, compareNpr: 230 },
      { id: "ml_172", name: "172 Diamonds", fixedNpr: 380, compareNpr: 440 },
      { id: "ml_257", name: "257 Diamonds", fixedNpr: 560, compareNpr: 640, tag: "Popular" },
      { id: "ml_706", name: "706 Diamonds", fixedNpr: 1490, compareNpr: 1690 }
    ],
    fields: [
      { name: "playerUid", label: "User ID", placeholder: "e.g. 12345678", required: true },
      { name: "zoneId", label: "Zone ID", placeholder: "e.g. 1234", required: true }
    ]
  },

  {
    id: "clash_of_clans",
    name: "Clash of Clans (Pass & Gems)",
    category: "gaming",
    badge: "Supercell ID",
    buttonText: "Top Up",
    deliveryType: "uid_topup",
    logo: getLogoUrl("supercell.com"),
    fallbackLogo: getLogoUrl("clashofclans.com"),
    description: "Gold Pass, Event Pass & Gem Packs via Supercell ID. Safe & official.",
    packages: [
      { id: "coc_gold_pass", name: "Gold Pass (Monthly Subscription)", usd: 6.99, margin: 130, tag: "Most Popular" },
      { id: "coc_event_pass", name: "Event Pass (Seasonal)", usd: 4.99, margin: 110 },
      { id: "coc_gems_500", name: "500 Gems (Pile of Gems)", usd: 4.99, margin: 110 },
      { id: "coc_gems_1200", name: "1,200 Gems (Bag of Gems)", usd: 9.99, margin: 160, tag: "Best Value" },
      { id: "coc_gems_2500", name: "2,500 Gems (Sack of Gems)", usd: 19.99, margin: 230 },
      { id: "coc_gems_6500", name: "6,500 Gems (Box of Gems)", usd: 49.99, margin: 350 },
      { id: "coc_gems_14000", name: "14,000 Gems (Chest of Gems)", usd: 99.99, margin: 500 }
    ],
    fields: [
      { name: "playerTag", label: "Player Tag (Starts with #)", placeholder: "e.g. #2PP9R8V0", required: true },
      { name: "supercellEmail", label: "Supercell ID Email", placeholder: "Email linked to your village", required: true }
    ]
  },
  
  {
    id: "roblox_robux",
    name: "Roblox Robux Gift Card",
    category: "gaming",
    badge: "Digital PIN",
    buttonText: "Buy",
    deliveryType: "gift_card",
    logo: getLogoUrl("roblox.com"),
    fallbackLogo: "https://cdn.simpleicons.org/roblox/000000",
    description: "Official Roblox digital redeem code for Robux & Avatar items.",
    packages: [
      { id: "rbx_400", name: "$5 Card (400 Robux)", fixedNpr: 819, compareNpr: 900 },
      { id: "rbx_800", name: "$10 Card (800 Robux)", fixedNpr: 1599, compareNpr: 1750, tag: "Popular" },
      { id: "rbx_2000", name: "$25 Card (2,000 Robux)", fixedNpr: 3950, compareNpr: 4300 }
    ],
    fields: [
      { name: "deliveryEmail", label: "Delivery Email", placeholder: "Code sent to My Orders & Email", required: true }
    ]
  },
  {
    id: "valorant_vp",
    name: "Valorant Points (VP)",
    category: "gaming",
    badge: "Riot PIN",
    buttonText: "Top Up",
    deliveryType: "gift_card",
    logo: getLogoUrl("playvalorant.com"),
    fallbackLogo: "https://cdn.simpleicons.org/valorant/FA4454",
    description: "Official Riot Games Valorant Points digital code for skins & battlepass.",
    packages: [
      { id: "vp_475", name: "475 VP ($5)", fixedNpr: 819, compareNpr: 900 },
      { id: "vp_1000", name: "1,000 VP ($10)", fixedNpr: 1599, compareNpr: 1750, tag: "Popular" },
      { id: "vp_2050", name: "2,050 VP ($20)", fixedNpr: 3180, compareNpr: 3500 }
    ],
    fields: [
      { name: "riotId", label: "Riot ID / Region (e.g. Name#TAG · AP/NA)", placeholder: "e.g. Player#1234 (AP)", required: true }
    ]
  },
  {
    id: "discord_nitro",
    name: "Discord Nitro",
    category: "gaming",
    badge: "Gift / Activation",
    buttonText: "Buy",
    deliveryType: "subscription_invite",
    logo: getLogoUrl("discord.com"),
    fallbackLogo: "https://cdn.simpleicons.org/discord/5865F2",
    description: "HD streaming, custom emojis anywhere, and 2 Server Boosts.",
    packages: [
      { id: "nitro_basic_1mo", name: "1 Month Nitro Basic", fixedNpr: 499, compareNpr: 650 },
      { id: "nitro_full_1mo", name: "1 Month Nitro (Full)", usd: 9.99, margin: 150, compareNpr: 1750, tag: "Popular" }
    ],
    fields: [
      { name: "discordUser", label: "Discord Username", placeholder: "e.g. username", required: true },
      { name: "deliveryEmail", label: "Delivery Email", placeholder: "For gift link delivery", required: true }
    ]
  },

  // ================= TIKTOK COINS & LIVE GIFTS =================
  {
    id: "tiktok_live_gifts",
    name: "TikTok LIVE Gifts",
    category: "tiktok",
    badge: "Sent Live (NPT)",
    buttonText: "Buy",
    deliveryType: "tiktok_live",
    logo: getLogoUrl("tiktok.com"),
    fallbackLogo: "https://cdn.simpleicons.org/tiktok/000000",
    description: "We join your TikTok LIVE at your Nepal time and throw your selected gifts live on stream!",
    packages: [
      { id: "tt_gift_1c_10", name: "1-Coin Gift Bundle (10x)", fixedNpr: 35, isOneCoinBundle: true, tag: "Bundle" },
      { id: "tt_gift_1c_25", name: "1-Coin Gift Bundle (25x)", fixedNpr: 75, isOneCoinBundle: true },
      { id: "tt_gift_1c_50", name: "1-Coin Gift Bundle (50x)", fixedNpr: 135, isOneCoinBundle: true, tag: "Popular" },
      { id: "tt_gift_1c_100", name: "1-Coin Gift Bundle (100x)", fixedNpr: 249, isOneCoinBundle: true },
      { id: "tt_gift_finger_10", name: "Finger Heart (10x · 50 Coins)", fixedNpr: 135 },
      { id: "tt_gift_rosa_5", name: "Rosa (5x · 50 Coins)", fixedNpr: 135 },
      { id: "tt_gift_heart_5", name: "Heart (5x · 50 Coins)", fixedNpr: 135 },
      { id: "tt_gift_crane", name: "Paper Crane (100 Coins)", fixedNpr: 219 },
      { id: "tt_gift_handheart", name: "Hand Heart (100 Coins)", fixedNpr: 219 },
      { id: "tt_gift_hat", name: "Hat & Mustache (100 Coins)", fixedNpr: 219 },
      { id: "tt_gift_ukulele", name: "Ukulele Player (350 Coins)", fixedNpr: 699 },
      { id: "tt_gift_keys", name: "Heartbeat Keys (400 Coins)", fixedNpr: 790 },
      { id: "tt_gift_moneygun", name: "Money Gun (500 Coins)", fixedNpr: 980, tag: "Hot" },
      { id: "tt_gift_festworld", name: "Fest World (999 Coins)", fixedNpr: 1850 },
      { id: "tt_gift_galaxy", name: "Galaxy (1,000 Coins)", fixedNpr: 1860, tag: "Best Value" },
      { id: "tt_gift_privatejet", name: "Private Jet (4,888 Coins)", fixedNpr: 8490 },
      { id: "tt_gift_flyingjets", name: "Flying Jets (5,000 Coins)", fixedNpr: 8690 },
      { id: "tt_gift_lion", name: "Lion (29,999 Coins)", fixedNpr: 49990 },
      { id: "tt_gift_universe", name: "TikTok Universe (44,999 Coins)", fixedNpr: 74490, tag: "VIP" }
    ],
    fields: [
      { name: "tiktokUser", label: "TikTok @Username", placeholder: "e.g. @yourtiktokname", required: true }
    ]
  },
  {
    id: "tiktok_coins",
    name: "TikTok Coins (Wallet)",
    category: "tiktok",
    badge: "Web Rate Savings",
    buttonText: "Top Up",
    deliveryType: "username_gift",
    logo: getLogoUrl("tiktok.com"),
    fallbackLogo: "https://cdn.simpleicons.org/tiktok/000000",
    description: "Official TikTok Coin voucher / web recharge for your TikTok balance.",
    packages: [
      { id: "tt_70", name: "70 Coins", fixedNpr: 155, compareNpr: 195, tag: "Popular" },
      { id: "tt_350", name: "350 Coins", fixedNpr: 765, compareNpr: 950 },
      { id: "tt_700", name: "700 Coins", fixedNpr: 1520, compareNpr: 1890, tag: "Best Value" },
      { id: "tt_1400", name: "1,400 Coins", fixedNpr: 2990, compareNpr: 3600 },
      { id: "tt_3500", name: "3,500 Coins", fixedNpr: 7450, compareNpr: 8800 }
    ],
    fields: [
      { name: "tiktokUser", label: "TikTok @Username", placeholder: "e.g. @yourtiktokname", required: true },
      { name: "whatsapp", label: "WhatsApp Number (For Code / QR Sync)", placeholder: "98XXXXXXXX", required: true }
    ]
  },

  // ================= AI & CREATOR TOOLS =================
  {
    id: "chatgpt_plus",
    name: "ChatGPT Plus (GPT-4o)",
    category: "aitools",
    badge: "Private / Own Mail",
    buttonText: "Buy",
    deliveryType: "subscription_private",
    logo: getLogoUrl("openai.com"),
    fallbackLogo: "https://cdn.simpleicons.org/openai/10A37F",
    description: "Official $20/mo ChatGPT Plus priced at today's rate + Rs. 200 fee only.",
    packages: [
      { id: "gpt_1mo_private", name: "1 Month (Fresh Private Account)", usd: 20.00, margin: 200, compareNpr: 3750, tag: "Recommended" },
      { id: "gpt_1mo_own", name: "1 Month (Upgrade on Your Email)", usd: 20.00, margin: 250, compareNpr: 3750 }
    ],
    fields: [
      { name: "deliveryEmail", label: "Delivery Email", placeholder: "Where to receive account details", required: true }
    ]
  },
  {
    id: "gemini_advanced",
    name: "Gemini Advanced (2TB)",
    category: "aitools",
    badge: "AI + 2TB Cloud",
    buttonText: "Buy",
    deliveryType: "subscription_private",
    logo: getLogoUrl("gemini.google.com"),
    fallbackLogo: "https://cdn.simpleicons.org/googlegemini/4285F4",
    description: "Google AI Premium with Gemini Pro + 2TB Google Drive & Photos storage.",
    packages: [
      { id: "gem_1mo_private", name: "1 Month Private Account", usd: 19.99, margin: 200, compareNpr: 3600, tag: "Popular" }
    ],
    fields: [
      { name: "deliveryEmail", label: "Delivery Email", placeholder: "Where to receive your account", required: true }
    ]
  },
  {
    id: "cursor_pro",
    name: "Cursor Pro AI Editor",
    category: "aitools",
    badge: "For Coders",
    buttonText: "Buy",
    deliveryType: "subscription_private",
    logo: getLogoUrl("cursor.com"),
    fallbackLogo: getLogoUrl("cursor.sh"),
    description: "Official $20/mo Cursor Pro for fast AI coding and unlimited completions.",
    packages: [
      { id: "cursor_1mo", name: "1 Month Private Account", usd: 20.00, margin: 200, compareNpr: 3650, tag: "Developer Pick" }
    ],
    fields: [
      { name: "deliveryEmail", label: "Delivery Email", placeholder: "Where to receive login credentials", required: true }
    ]
  },
  {
    id: "perplexity_pro",
    name: "Perplexity Pro",
    category: "aitools",
    badge: "Research AI",
    buttonText: "Buy",
    deliveryType: "subscription_private",
    logo: getLogoUrl("perplexity.ai"),
    fallbackLogo: "https://cdn.simpleicons.org/perplexity/1FB8CD",
    description: "Unlimited Pro Searches, deep research, and file uploads.",
    packages: [
      { id: "perp_1mo", name: "1 Month Private Account", usd: 20.00, margin: 180, compareNpr: 3500 },
      { id: "perp_1yr", name: "1 Year Pro Access", fixedNpr: 2490, compareNpr: 4500, tag: "Best Value" }
    ],
    fields: [
      { name: "deliveryEmail", label: "Delivery Email", placeholder: "Email address", required: true }
    ]
  },
  {
    id: "claude_pro",
    name: "Claude Pro (Anthropic)",
    category: "aitools",
    badge: "Fast Delivery",
    buttonText: "Buy",
    deliveryType: "subscription_private",
    logo: getLogoUrl("anthropic.com"),
    fallbackLogo: "https://cdn.simpleicons.org/anthropic/D97706",
    description: "Full access to Claude Sonnet & Opus with 5x higher usage limits.",
    packages: [
      { id: "claude_1mo", name: "1 Month Private Access", usd: 20.00, margin: 200, compareNpr: 3600 }
    ],
    fields: [
      { name: "deliveryEmail", label: "Delivery Email", placeholder: "Your email for login details", required: true }
    ]
  },
  {
    id: "capcut_pro",
    name: "CapCut Pro",
    category: "aitools",
    badge: "Private Account",
    buttonText: "Buy",
    deliveryType: "subscription_private",
    logo: getLogoUrl("capcut.com"),
    fallbackLogo: "https://cdn.simpleicons.org/bytedance/000000",
    description: "Unlock all Pro effects, auto-captions, and 4K export on a fresh private account.",
    packages: [
      { id: "capcut_1mo", name: "1 Month Private Account", fixedNpr: 690, compareNpr: 1100, tag: "Creator Pick" },
      { id: "capcut_1yr", name: "1 Year Private Account", fixedNpr: 5490, compareNpr: 7500 }
    ],
    fields: [
      { name: "deliveryEmail", label: "Delivery Email", placeholder: "Where to receive account details", required: true }
    ]
  },
  {
    id: "canva_pro",
    name: "Canva Pro",
    category: "aitools",
    badge: "Zero Password",
    buttonText: "Buy",
    deliveryType: "subscription_invite",
    logo: getLogoUrl("canva.com"),
    fallbackLogo: "https://cdn.simpleicons.org/canva/00C4CC",
    description: "Official invite link on your own Canva email. Keep all your designs.",
    packages: [
      { id: "canva_1yr", name: "1 Year Team Access", fixedNpr: 440, compareNpr: 700, tag: "Best Seller" },
      { id: "canva_lifetime", name: "Lifetime Team Access", fixedNpr: 740, compareNpr: 1200 }
    ],
    fields: [
      { name: "canvaEmail", label: "Your Canva Email", placeholder: "Email linked to your Canva", required: true }
    ]
  },

  // ================= GIFT CARDS =================
  {
    id: "apple_gift_card",
    name: "Apple / App Store Gift Card (US)",
    category: "giftcards",
    badge: "US Code",
    buttonText: "Buy",
    deliveryType: "gift_card",
    logo: getLogoUrl("apple.com"),
    fallbackLogo: "https://cdn.simpleicons.org/apple/000000",
    description: "Genuine US digital code for App Store, iCloud, Apple Music, and in-app buys.",
    packages: [
      { id: "apple_5", name: "$5 Apple Card", fixedNpr: 819, compareNpr: 900, tag: "Starter" },
      { id: "apple_10", name: "$10 Apple Card", fixedNpr: 1599, compareNpr: 1750, tag: "Popular" },
      { id: "apple_15", name: "$15 Apple Card", fixedNpr: 2380, compareNpr: 2600 },
      { id: "apple_25", name: "$25 Apple Card", fixedNpr: 3950, compareNpr: 4300 }
    ],
    fields: [
      { name: "deliveryEmail", label: "Delivery Email", placeholder: "Code delivered in My Orders & Email", required: true }
    ]
  },
  {
    id: "google_play_card",
    name: "Google Play Gift Card (US)",
    category: "giftcards",
    badge: "Digital Code",
    buttonText: "Buy",
    deliveryType: "gift_card",
    logo: getLogoUrl("play.google.com"),
    fallbackLogo: "https://cdn.simpleicons.org/googleplay/414141",
    description: "Redeem on US Google Play Store for games, apps, and subscriptions.",
    packages: [
      { id: "gplay_5", name: "$5 Google Play Card", fixedNpr: 819, compareNpr: 900 },
      { id: "gplay_10", name: "$10 Google Play Card", fixedNpr: 1599, compareNpr: 1750, tag: "Popular" },
      { id: "gplay_25", name: "$25 Google Play Card", fixedNpr: 3950, compareNpr: 4300 }
    ],
    fields: [
      { name: "deliveryEmail", label: "Delivery Email", placeholder: "Email address", required: true }
    ]
  },
  {
    id: "steam_card",
    name: "Steam Wallet Code (Global/US)",
    category: "giftcards",
    badge: "Instant Key",
    buttonText: "Buy",
    deliveryType: "gift_card",
    logo: getLogoUrl("steampowered.com"),
    fallbackLogo: "https://cdn.simpleicons.org/steam/000000",
    description: "Add funds directly to your Steam Wallet to buy PC games.",
    packages: [
      { id: "steam_5", name: "$5 Steam Wallet", fixedNpr: 819, compareNpr: 900 },
      { id: "steam_10", name: "$10 Steam Wallet", fixedNpr: 1599, compareNpr: 1750, tag: "Popular" },
      { id: "steam_20", name: "$20 Steam Wallet", fixedNpr: 3180, compareNpr: 3500 }
    ],
    fields: [
      { name: "deliveryEmail", label: "Delivery Email", placeholder: "Email address", required: true }
    ]
  },

  // ================= STREAMING & MUSIC =================
  {
    id: "netflix_sub",
    name: "Netflix Ultra HD (4K)",
    category: "streaming",
    badge: "Private Profile",
    buttonText: "Buy",
    deliveryType: "subscription_private",
    logo: getLogoUrl("netflix.com"),
    fallbackLogo: "https://cdn.simpleicons.org/netflix/E50914",
    description: "4K Ultra HD streaming on your dedicated private profile or full private account.",
    packages: [
      { id: "nf_1mo_profile", name: "1 Month (1 Private Screen)", fixedNpr: 440, compareNpr: 600, tag: "Popular" },
      { id: "nf_3mo_profile", name: "3 Months (1 Private Screen)", fixedNpr: 1250, compareNpr: 1650 },
      { id: "nf_1mo_full", name: "1 Month (Full 5-Screen Account)", fixedNpr: 1690, compareNpr: 2200 }
    ],
    fields: [
      { name: "deliveryEmail", label: "Delivery Email", placeholder: "Where to receive login details", required: true }
    ]
  },
  {
    id: "youtube_premium",
    name: "YouTube Premium",
    category: "streaming",
    badge: "Own Email Invite",
    buttonText: "Buy",
    deliveryType: "subscription_invite",
    logo: getLogoUrl("youtube.com"),
    fallbackLogo: "https://cdn.simpleicons.org/youtube/FF0000",
    description: "Ad-free YouTube + Background Play + YouTube Music on your own Gmail.",
    packages: [
      { id: "yt_1mo", name: "1 Month Premium", fixedNpr: 179, compareNpr: 250 },
      { id: "yt_3mo", name: "3 Months Premium", fixedNpr: 479, compareNpr: 650, tag: "Best Value" },
      { id: "yt_6mo", name: "6 Months Premium", fixedNpr: 879, compareNpr: 1200 }
    ],
    fields: [
      { name: "gmailAddress", label: "Your Gmail Address", placeholder: "e.g. yourname@gmail.com", required: true }
    ]
  },
  {
    id: "spotify_premium",
    name: "Spotify Premium",
    category: "streaming",
    badge: "Zero Password",
    buttonText: "Buy",
    deliveryType: "subscription_invite",
    logo: getLogoUrl("spotify.com"),
    fallbackLogo: "https://cdn.simpleicons.org/spotify/1ED760",
    description: "Ad-free music & offline downloads via Family Invite or Fresh Private Account.",
    packages: [
      { id: "spot_1mo_invite", name: "1 Month (Own Account Invite)", fixedNpr: 219, compareNpr: 280, tag: "Popular" },
      { id: "spot_3mo_invite", name: "3 Months (Own Account Invite)", fixedNpr: 569, compareNpr: 700 },
      { id: "spot_1mo_private", name: "1 Month (Fresh Private Account)", fixedNpr: 199, compareNpr: 250 }
    ],
    fields: [
      { name: "spotifyEmail", label: "Spotify Email", placeholder: "Where to receive invite / login", required: true }
    ]
  },
  {
    id: "crunchyroll_fan",
    name: "Crunchyroll Mega Fan",
    category: "streaming",
    badge: "Anime 1080p",
    buttonText: "Buy",
    deliveryType: "subscription_private",
    logo: getLogoUrl("crunchyroll.com"),
    fallbackLogo: "https://cdn.simpleicons.org/crunchyroll/F47521",
    description: "Ad-free anime simulcasts & offline viewing on a fresh private account.",
    packages: [
      { id: "cr_1mo", name: "1 Month Mega Fan", fixedNpr: 349, compareNpr: 550, tag: "Popular" },
      { id: "cr_1yr", name: "1 Year Mega Fan", fixedNpr: 2990, compareNpr: 4200 }
    ],
    fields: [
      { name: "deliveryEmail", label: "Delivery Email", placeholder: "Where to send login details", required: true }
    ]
  },

  // ================= EDUCATION & VERIFIED BADGES =================
  {
    id: "duolingo_super",
    name: "Duolingo Super",
    category: "education",
    badge: "Family Invite",
    buttonText: "Buy",
    deliveryType: "subscription_invite",
    logo: getLogoUrl("duolingo.com"),
    fallbackLogo: "https://cdn.simpleicons.org/duolingo/58CC02",
    description: "Unlimited hearts, zero ads, and personalized review via invite link.",
    packages: [
      { id: "duo_1mo", name: "1 Month Super Access", fixedNpr: 290, compareNpr: 450 },
      { id: "duo_1yr", name: "1 Year Family Invite", fixedNpr: 1490, compareNpr: 2500, tag: "Best Value" }
    ],
    fields: [
      { name: "duoEmail", label: "Your Duolingo Email / Username", placeholder: "Email or @username", required: true }
    ]
  },
  {
    id: "grammarly_pro",
    name: "Grammarly Pro",
    category: "education",
    badge: "IELTS & Study",
    buttonText: "Buy",
    deliveryType: "subscription_private",
    logo: getLogoUrl("grammarly.com"),
    fallbackLogo: "https://cdn.simpleicons.org/grammarly/15C39A",
    description: "Advanced grammar, tone rewriting, and plagiarism checks for students.",
    packages: [
      { id: "gram_1mo", name: "1 Month Pro Access", fixedNpr: 490, compareNpr: 800, tag: "Student Pick" },
      { id: "gram_1yr", name: "1 Year Pro Access", fixedNpr: 2990, compareNpr: 5000 }
    ],
    fields: [
      { name: "deliveryEmail", label: "Delivery Email", placeholder: "Where to send account details", required: true }
    ]
  },
  {
    id: "x_blue_gift",
    name: "X (Twitter) Blue Tick Gift",
    category: "education",
    badge: "@Username Only",
    buttonText: "Buy",
    deliveryType: "username_gift",
    logo: getLogoUrl("x.com"),
    fallbackLogo: "https://cdn.simpleicons.org/x/000000",
    description: "Gifted directly to your @username (Annual X Premium plan, subject to X profile review).",
    packages: [
      { id: "x_prem_1yr", name: "1 Year X Premium Gift", usd: 84.00, margin: 450, compareNpr: 14500, tag: "Verified Badge" }
    ],
    fields: [
      { name: "xUsername", label: "X (Twitter) @Username", placeholder: "e.g. @yourusername", required: true }
    ]
  },

  // ================= TELEGRAM HUB =================
  {
    id: "telegram_hub",
    name: "Telegram Premium & Stars",
    category: "telegram",
    badge: "@Username Gift",
    buttonText: "Buy",
    deliveryType: "username_gift",
    logo: getLogoUrl("telegram.org"),
    fallbackLogo: "https://cdn.simpleicons.org/telegram/26A5E4",
    description: "Official Premium Badge & Stars gifted directly to your @username. Zero password needed.",
    packages: [
      { id: "tg_100_stars", name: "100 Telegram Stars", fixedNpr: 320, compareNpr: 390 },
      { id: "tg_500_stars", name: "500 Telegram Stars", fixedNpr: 1540, compareNpr: 1850, tag: "Hot" },
      { id: "tg_3mo", name: "3 Months Telegram Premium", fixedNpr: 1750, compareNpr: 2100 },
      { id: "tg_6mo", name: "6 Months Telegram Premium", fixedNpr: 2950, compareNpr: 3450 },
      { id: "tg_1yr", name: "1 Year Telegram Premium", fixedNpr: 5290, compareNpr: 5900, tag: "Best Value" }
    ],
    fields: [
      { name: "tgUsername", label: "Telegram @Username", placeholder: "e.g. @nepalitrader", required: true }
    ]
  },

  // ================= NEPAL MOBILE RECHARGE =================
  {
    id: "ntc_recharge",
    name: "Nepal Telecom (NTC)",
    category: "recharge",
    badge: "Direct Top-Up",
    buttonText: "Top Up",
    deliveryType: "mobile_recharge",
    logo: getLogoUrl("ntc.net.np"),
    fallbackLogo: "https://cdn.simpleicons.org/antenna/005A9C",
    description: "Direct instant prepaid recharge for Namaste / NTC mobile numbers.",
    packages: [
      { id: "ntc_100", name: "Rs. 100 Recharge", fixedNpr: 105, compareNpr: 110 },
      { id: "ntc_200", name: "Rs. 200 Recharge", fixedNpr: 210, compareNpr: 220 },
      { id: "ntc_500", name: "Rs. 500 Recharge", fixedNpr: 515, compareNpr: 535, tag: "Popular" }
    ],
    fields: [
      { name: "phoneNumber", label: "10-Digit NTC Mobile Number", placeholder: "9841XXXXXX / 9851XXXXXX", required: true }
    ]
  },
  {
    id: "ncell_recharge",
    name: "Ncell Recharge",
    category: "recharge",
    badge: "Direct Top-Up",
    buttonText: "Top Up",
    deliveryType: "mobile_recharge",
    logo: getLogoUrl("ncell.com.np"),
    fallbackLogo: "https://cdn.simpleicons.org/sim/6C2276",
    description: "Direct instant prepaid recharge for Ncell mobile numbers.",
    packages: [
      { id: "ncell_100", name: "Rs. 100 Recharge", fixedNpr: 105, compareNpr: 110 },
      { id: "ncell_200", name: "Rs. 200 Recharge", fixedNpr: 210, compareNpr: 220 },
      { id: "ncell_500", name: "Rs. 500 Recharge", fixedNpr: 515, compareNpr: 535 }
    ],
    fields: [
      { name: "phoneNumber", label: "10-Digit Ncell Mobile Number", placeholder: "980XXXXXXX / 981XXXXXXX", required: true }
    ]
  }
];