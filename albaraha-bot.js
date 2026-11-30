/*! Albaraha Smart Bot v2.0 - albaraha.property */
(function () {
  'use strict';

  // ---------- منع التحميل المزدوج ----------
  if (window.__ALBARAHA_BOT_LOADED__) {
    console.warn('[AlbarahaBot] already loaded - skipping duplicate include');
    return;
  }
  window.__ALBARAHA_BOT_LOADED__ = true;

  var VERSION = '2.0';
  var LOG = '[AlbarahaBot]';

  // ---------- الإعدادات (تُقرأ من bot-config.js إن وُجد) ----------
  var userCfg =
    window.ALBARAHA_BOT_CONFIG ||
    window.AlbarahaBotConfig ||
    window.BOT_CONFIG ||
    window.botConfig ||
    {};

  var CDN_BASE = 'https://cdn.jsdelivr.net/gh/mawahube-hash/albaraha-smart-bot@main/';
  var RAW_BASE = 'https://raw.githubusercontent.com/mawahube-hash/albaraha-smart-bot/main/';
  var AVATAR_FILE = 'bot-avatar.png';

  var CFG = {
    workerUrl: '',                       // رابط Cloudflare Worker (ضروري)
    avatarUrl: CDN_BASE + AVATAR_FILE,
    botName: 'مساعد البراحة',
    welcome: 'مرحباً بك في البراحة للعقارات 👋 كيف أقدر أساعدك؟',
    teaser: 'كيف أقدر أساعدك؟',
    phone: '74400888',
    right: 16,                           // px من اليمين
    bottom: 24,                          // px من الأسفل
    avatarWidth: 120,                    // عرض الشخصية على الكمبيوتر
    avatarWidthMobile: 84,
    timeoutMs: 30000,
    debug: /[?&]abdebug=1/.test(location.search)
  };
  for (var k in userCfg) { if (Object.prototype.hasOwnProperty.call(userCfg, k)) CFG[k] = userCfg[k]; }
  // توافق مع مفاتيح bot-config.js الحالية
  if (!CFG.workerUrl && CFG.qwenEndpoint) CFG.workerUrl = CFG.qwenEndpoint;
  if (userCfg.welcomeMessage && !userCfg.welcome) CFG.welcome = userCfg.welcomeMessage;
  if (userCfg.brandName && !userCfg.botName) CFG.botName = 'مساعد ' + userCfg.brandName;

  function dbg() { if (CFG.debug) console.log.apply(console, [LOG].concat([].slice.call(arguments))); }
  console.log(LOG, 'v' + VERSION, 'loaded');
  if (!CFG.workerUrl) console.error(LOG, 'workerUrl is empty - set it in bot-config.js');

  // ---------- 1) إخفاء الدائرة القديمة / الواتساب العائم ----------
  var HIDE_SELECTORS = [
    '#albaraha-smart-bot-root', '.kodee-fab', '#kodee-fab',
    '.joinchat', '#joinchat', '.joinchat__button',
    '.chaty', '.chaty-widget', '#chaty-widget-0', '.chaty-main-widget',
    '.wa__btn_popup', '.wa__popup_chat_box', '#wa-widget', '.whatsapp-widget',
    '#qlwapp', '.qlwapp', '.qlwapp-container',
    '.ht-ctc', '#ht-ctc-chat', '.ht_ctc_chat_style',
    '.floating-whatsapp', '.whatsapp-float', '.whatsapp-button', '.whatsapp_float',
    '.wp-whatsapp-chat', '#click-to-chat', '.click-to-chat', '.nta-wa-button',
    '#tidio-chat', '#tidio-chat-iframe', '#tawkchat-container', '.tawk-min-container',
    '#crisp-chatbox', '#hubspot-messages-iframe-container', '.fb_dialog', '.fb-customerchat',
    '#chat-widget-container', '.chat-widget', '.chat-bubble', '.chat-button', '.chat-launcher',
    '.floating-chat', '.floating-button', '.floating-btn', '.sticky-chat',
    'a[href*="wa.me"].fixed', 'a[href*="api.whatsapp.com"].fixed',
    'iframe[title*="chat" i]', 'iframe[src*="tidio"]', 'iframe[src*="tawk.to"]'
  ];
  if (Array.isArray(CFG.extraHideSelectors)) HIDE_SELECTORS = HIDE_SELECTORS.concat(CFG.extraHideSelectors);

  var hideStyle = document.createElement('style');
  hideStyle.id = 'albaraha-bot-hide';
  hideStyle.textContent = HIDE_SELECTORS.join(',\n') + '{display:none!important;visibility:hidden!important;opacity:0!important;pointer-events:none!important}';
  (document.head || document.documentElement).appendChild(hideStyle);

  var host; // عنصر البوت (يُستثنى من الإخفاء)

  // كاشف عام: أي عنصر ثابت (fixed) صغير ومستدير في أسفل الشاشة (غير البوت) يُخفى
  function sweepFloaters() {
    var all = document.body ? document.body.getElementsByTagName('*') : [];
    var vh = window.innerHeight, vw = window.innerWidth;
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (host && (el === host || host.contains(el))) continue;
      if (el.getAttribute && el.getAttribute('data-abx-hidden')) continue;
      var cs;
      try { cs = window.getComputedStyle(el); } catch (e) { continue; }
      if (cs.position !== 'fixed' || cs.display === 'none') continue;
      var r = el.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      var inBottom = r.top > vh * 0.55;
      var smallish = r.width <= 130 && r.height <= 130 && r.width >= 28 && r.height >= 28;
      var br = parseFloat(cs.borderTopLeftRadius) || 0;
      var round = br >= Math.min(r.width, r.height) * 0.35 || /50%/.test(cs.borderTopLeftRadius);
      var isWa = el.tagName === 'A' && /wa\.me|whatsapp/i.test(el.getAttribute('href') || '');
      var hasWa = !!(el.querySelector && el.querySelector('a[href*="wa.me"],a[href*="whatsapp"]')) && r.width <= 130;
      if (inBottom && ((smallish && round) || isWa || hasWa)) {
        el.style.setProperty('display', 'none', 'important');
        el.setAttribute('data-abx-hidden', '1');
        console.log(LOG, 'hid floating element:', el.tagName + (el.id ? '#' + el.id : '') + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).join('.') : ''));
      }
    }
  }

  var sweepTimer = null;
  function scheduleSweep() {
    if (sweepTimer) return;
    sweepTimer = setTimeout(function () { sweepTimer = null; sweepFloaters(); }, 250);
  }

  // ---------- 2) واجهة البوت داخل Shadow DOM (معزولة عن CSS القالب) ----------
  var CSS = [
    ':host{all:initial}',
    '*{box-sizing:border-box;font-family:"Segoe UI",Tahoma,"Noto Naskh Arabic",Arial,sans-serif}',
    '.root{position:fixed;right:' + CFG.right + 'px;bottom:' + CFG.bottom + 'px;left:auto;z-index:2147483000;direction:rtl;display:flex;flex-direction:column;align-items:flex-end;gap:10px}',
    // الشخصية: بدون دائرة أو إطار أو خلفية
    '.launcher{all:unset;display:block;cursor:pointer;background:none!important;border:0!important;box-shadow:none!important;padding:0;margin:0;line-height:0;position:relative;-webkit-tap-highlight-color:transparent}',
    '.launcher img{display:block;width:' + CFG.avatarWidth + 'px;height:auto;background:none;border:0;border-radius:0;filter:drop-shadow(0 6px 10px rgba(0,0,0,.35));transition:transform .2s ease;transform-origin:bottom center;user-select:none;-webkit-user-drag:none}',
    '.launcher:hover img{transform:scale(1.05)}',
    '.launcher:focus-visible{outline:3px solid #b9a97f;outline-offset:4px;border-radius:8px}',
    '.fallback{all:unset;cursor:pointer;background:#b9a97f;color:#1b1b1b;font-weight:700;font-size:14px;padding:10px 16px;border-radius:6px;box-shadow:0 4px 12px rgba(0,0,0,.3)}',
    '.teaser{background:#fff;color:#1b1b1b;font-size:14px;padding:9px 14px;border-radius:10px 10px 2px 10px;box-shadow:0 4px 16px rgba(0,0,0,.22);max-width:220px;cursor:pointer;animation:pop .35s ease}',
    '.panel{width:min(370px,calc(100vw - 24px));height:min(520px,calc(100vh - 160px));background:#fff;border-radius:12px;box-shadow:0 14px 40px rgba(0,0,0,.35);display:none;flex-direction:column;overflow:hidden;animation:pop .25s ease}',
    '.panel.open{display:flex}',
    '.head{background:#2a2a2a;color:#fff;padding:12px 14px;display:flex;align-items:center;justify-content:space-between;border-bottom:3px solid #b9a97f}',
    '.head b{font-size:15px}',
    '.head small{display:block;color:#cfc6ab;font-size:12px;margin-top:2px}',
    '.x{all:unset;cursor:pointer;color:#fff;font-size:22px;line-height:1;padding:2px 8px}',
    '.msgs{flex:1;overflow-y:auto;padding:14px;background:#f6f4ee;display:flex;flex-direction:column;gap:8px}',
    '.m{max-width:85%;padding:9px 12px;border-radius:10px;font-size:14px;line-height:1.7;white-space:pre-wrap;word-wrap:break-word}',
    '.bot{background:#fff;color:#1b1b1b;align-self:flex-start;border:1px solid #e6e1d2}',
    '.usr{background:#b9a97f;color:#1b1b1b;align-self:flex-end}',
    '.err{background:#fdecea;color:#8a1f11;align-self:flex-start;border:1px solid #f3c2bc}',
    '.typing{opacity:.7}',
    '.form{display:flex;gap:8px;padding:10
