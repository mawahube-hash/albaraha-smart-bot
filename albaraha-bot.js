(function () {
  const cfg = window.ALBARAHA_BOT_CONFIG || {};
  const botSource = cfg.botSource || "albaraha";
  const brandName = cfg.brandName || "البراحة للعقارات";
  const welcomeMessage =
    cfg.welcomeMessage ||
    "أهلاً بك في البراحة للعقارات. كيف يمكنني مساعدتك اليوم في البحث عن عقار أو تسجيل طلبك؟";
  const workerUrl = cfg.workerUrl || "";

  const avatarUrl =
    cfg.avatarUrl ||
    "https://raw.githubusercontent.com/mawahube-hash/albaraha-smart-bot/main/" +
      encodeURIComponent("3_تصميم_بدون_عنوان_-removebg-preview.png");

  // إخفاء أزرار الواتساب العائمة المتقدمة ليحل البوت الذكي محلها
  function hideFloatingWhatsApp() {
    const selectors = [
      'a[href*="wa.me"]',
      'a[href*="whatsapp.com"]',
      ".whatsapp-float",
      ".floating-whatsapp",
      ".joinchat",
      ".joinchat__button",
      "#whatsapp-chat-widget",
      ".wa-chat-button",
      ".wame-button"
    ];

    selectors.forEach((selector) => {
      document.querySelectorAll(selector).forEach((el) => {
        if (el.closest("#albaraha-bot-root")) return;
        el.style.setProperty("display", "none", "important");
        el.style.setProperty("visibility", "hidden", "important");
        el.style.setProperty("opacity", "0", "important");
        el.style.setProperty("pointer-events", "none", "important");
      });
    });
  }

  hideFloatingWhatsApp();
  const waObserver = new MutationObserver(hideFloatingWhatsApp);
  waObserver.observe(document.documentElement, { childList: true, subtree: true });
  setInterval(hideFloatingWhatsApp, 1500);

  if (document.getElementById("albaraha-bot-root")) return;

  const style = document.createElement("style");
  style.id = "albaraha-bot-styles";
  style.textContent = `
    #albaraha-bot-root {
      position: fixed;
      bottom: 18px;
      right: 18px;
      left: auto;
      z-index: 2147483647;
      font-family: 'Tajawal', 'Cairo', system-ui, -apple-system, sans-serif;
      direction: rtl;
    }

    #albaraha-toggle-btn {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: auto;
      height: auto;
      padding: 0;
      margin: 0;
      border: none !important;
      outline: none !important;
      box-shadow: none !important;
      background: transparent !important;
      background-color: transparent !important;
      border-radius: 0 !important;
      cursor: pointer;
      transition: transform 0.22s ease, filter 0.22s ease;
    }

    #albaraha-toggle-btn:hover {
      transform: translateY(-3px) scale(1.03);
      filter: drop-shadow(0 10px 18px rgba(0, 0, 0, 0.28));
    }

    #albaraha-toggle-btn:active {
      transform: scale(0.97);
    }

    #albaraha-toggle-img {
      display: block !important;
      width: 112px !important;
      height: auto !important;
      max-width: none !important;
      max-height: none !important;
      object-fit: contain !important;
      border: none !important;
      outline: none !important;
      box-shadow: none !important;
      background: transparent !important;
      background-color: transparent !important;
      border-radius: 0 !important;
      filter: drop-shadow(0 8px 16px rgba(0, 0, 0, 0.22));
      user-select: none;
      -webkit-user-drag: none;
    }

    #albaraha-chat-window {
      display: none;
      position: fixed;
      bottom: 136px;
      right: 18px;
      left: auto;
      width: min(370px, calc(100vw - 28px));
      height: min(520px, calc(100vh - 160px));
      background: #ffffff;
      border-radius: 16px;
      box-shadow: 0 18px 45px rgba(15, 23, 42, 0.22);
      border: 1px solid rgba(15, 23, 42, 0.08);
      overflow: hidden;
      flex-direction: column;
      z-index: 2147483647;
    }

    #albaraha-chat-window.open {
      display: flex;
    }

    #albaraha-chat-header {
      background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
      color: #ffffff;
      padding: 14px 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }

    #albaraha-chat-title-wrap {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    #albaraha-header-avatar {
      width: 38px;
      height: 38px;
      object-fit: contain;
      background: transparent;
      border: none;
      border-radius: 0;
    }

    #albaraha-chat-title {
      font-size: 15px;
      font-weight: 700;
      line-height: 1.3;
    }

    #albaraha-chat-subtitle {
      font-size: 11.5px;
      color: #cbd5e1;
      line-height: 1.2;
    }

    #albaraha-close-btn {
      background: rgba(255, 255, 255, 0.12);
      color: #ffffff;
      border: none;
      width: 30px;
      height: 30px;
      border-radius: 8px;
      font-size: 18px;
      line-height: 1;
      cursor: pointer;
    }

    #albaraha-close-btn:hover {
      background: rgba(255, 255, 255, 0.22);
    }

    #albaraha-chat-messages {
      flex: 1;
      padding: 14px;
      overflow-y: auto;
      background: #f8fafc;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .albaraha-msg {
      max-width: 84%;
      padding: 10px 13px;
      border-radius: 12px;
      font-size: 13.5px;
      line-height: 1.55;
      word-break: break-word;
    }

    .albaraha-msg.bot {
      align-self: flex-start;
      background: #ffffff;
      color: #0f172a;
      border: 1px solid #e2e8f0;
      border-bottom-right-radius: 4px;
    }

    .albaraha-msg.user {
      align-self: flex-end;
      background: #b48a3c;
      color: #ffffff;
      border-bottom-left-radius: 4px;
    }

    #albaraha-chat-form {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 10px 12px;
      background: #ffffff;
      border-top: 1px solid #e2e8f0;
    }

    #albaraha-chat-input {
      flex: 1;
      border: 1px solid #cbd5e1;
      border-radius: 10px;
      padding: 9px 12px;
      font-size: 13.5px;
      font-family: inherit;
      outline: none;
      color: #0f172a;
      background: #ffffff;
    }

    #albaraha-chat-input:focus {
      border-color: #b48a3c;
    }

    #albaraha-chat-send {
      background: #0f172a;
      color: #ffffff;
      border: none;
      border-radius: 10px;
      padding: 9px 14px;
      font-size: 13px;
      font-weight: 700;
      font-family: inherit;
      cursor: pointer;
    }

    #albaraha-chat-send:hover {
      background: #1e293b;
    }

    @media (max-width: 600px) {
      #albaraha-bot-root {
        bottom: 14px;
        right: 14px;
      }

      #albaraha-toggle-img {
        width: 92px !important;
      }

      #albaraha-chat-window {
        bottom: 112px;
        right: 14px;
      }
    }
  `;
  document.head.appendChild(style);

  const root = document.createElement("div");
  root.id = "albaraha-bot-root";
  root.setAttribute("data-source", botSource);

  root.innerHTML = `
    <div id="albaraha-chat-window" role="dialog" aria-label="${brandName}">
      <div id="albaraha-chat-header">
        <div id="albaraha-chat-title-wrap">
          <img id="albaraha-header-avatar" src="${avatarUrl}" alt="${brandName}" />
          <div>
            <div id="albaraha-chat-title">مساعد ${brandName}</div>
            <div id="albaraha-chat-subtitle">استفسارات العقارات والطلبات في قطر</div>
          </div>
        </div>
        <button id="albaraha-close-btn" type="button" aria-label="إغلاق">×</button>
      </div>
      <div id="albaraha-chat-messages"></div>
      <form id="albaraha-chat-form">
        <input
          id="albaraha-chat-input"
          type="text"
          placeholder="اكتب سؤالك أو طلبك العقاري..."
          autocomplete="off"
          required
        />
        <button id="albaraha-chat-send" type="submit">إرسال</button>
      </form>
    </div>
    <button id="albaraha-toggle-btn" type="button" aria-label="فتح مساعد ${brandName}">
      <img id="albaraha-toggle-img" src="${avatarUrl}" alt="${brandName}" />
    </button>
  `;

  document.body.appendChild(root);

  const toggleBtn = document.getElementById("albaraha-toggle-btn");
  const chatWindow = document.getElementById("albaraha-chat-window");
  const closeBtn = document.getElementById("albaraha-close-btn");
  const messagesBox = document.getElementById("albaraha-chat-messages");
  const chatForm = document.getElementById("albaraha-chat-form");
  const chatInput = document.getElementById("albaraha-chat-input");

  function appendMessage(text, sender) {
    const msg = document.createElement("div");
    msg.className = `albaraha-msg ${sender}`;
    msg.textContent = text;
    messagesBox.appendChild(msg);
    messagesBox.scrollTop = messagesBox.scrollHeight;
    return msg;
  }

  appendMessage(welcomeMessage, "bot");

  toggleBtn.addEventListener("click", () => {
    chatWindow.classList.toggle("open");
    if (chatWindow.classList.contains("open")) {
      chatInput.focus();
    }
  });

  closeBtn.addEventListener("click", () => {
    chatWindow.classList.remove("open");
  });

  chatForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const userText = chatInput.value.trim();
    if (!userText) return;

    appendMessage(userText, "user");
    chatInput.value = "";

    const typingMsg = appendMessage("جاري كتابة الرد...", "bot");

    try {
      const endpoint =
        workerUrl ||
        (cfg.apiBaseUrl ? `${cfg.apiBaseUrl.replace(/\/$/, "")}/api/chat` : "");

      if (!endpoint) {
        typingMsg.textContent =
          "شكراً لتواصلك مع البراحة للعقارات. اترك اسمك ورقم هاتفك أو تفاصيل العقار المطلوب (شراء، إيجار، فيلا، شقة، أرض، أو الموقع المفضل) وسيتواصل معك فريقنا لخدمتك.";
        return;
      }

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userText,
          source: botSource,
          brand: brandName
        })
      });

      const data = await res.json();
      typingMsg.textContent =
        data.reply ||
        data.response ||
        data.message ||
        "تم استلام رسالتك، كيف يمكنني مساعدتك بشكل أدق في طلبك العقاري؟";
    } catch (err) {
      typingMsg.textContent =
        "شكراً لتواصلك مع البراحة للعقارات. تم استلام رسالتك، اترك اسمك ورقم هاتفك أو تفاصيل العقار المطلوب وسيتواصل معك فريقنا لخدمتك.";
    }
  });
})();
