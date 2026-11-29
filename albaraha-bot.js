(function () {
  const cfg = window.ALBARAHA_BOT_CONFIG || {};
  const botSource = cfg.botSource || "albaraha";
  const brandName = cfg.brandName || "البراحة للعقارات";
  const welcomeMessage =
    cfg.welcomeMessage ||
    "أهلاً بك في البراحة للعقارات. كيف يمكنني مساعدتك اليوم في البحث عن عقار أو تسجيل طلبك؟";

  const avatarUrl =
    cfg.avatarUrl ||
    "https://raw.githubusercontent.com/mawahube-hash/albaraha-smart-bot/main/" +
      encodeURIComponent("تصميم_بدون_عنوان_3-removebg-preview.png");

  // إخفاء أزرار الواتساب العائمة الشائعة ليحل البوت الذكي محلها
  function hideFloatingWhatsApp() {
    const selectors = [
      'a[href*="wa.me"]',
      'a[href*="whatsapp.com"]',
      ".whatsapp-float",
      ".floating-whatsapp",
      ".joinchat",
      "#qlwapp",
      ".wa-chat-box-poweredby",
      ".wame-btn"
    ];
    document.querySelectorAll(selectors.join(",")).forEach((el) => {
      if (el.closest("#albaraha-smart-bot-root")) return;
      const style = window.getComputedStyle(el);
      if (style.position === "fixed" || el.classList.contains("joinchat") || el.id === "qlwapp") {
        el.style.setProperty("display", "none", "important");
      }
    });
  }

  const sessionId =
    sessionStorage.getItem("albaraha_bot_session") ||
    "sess_" + Math.random().toString(36).slice(2, 11);
  sessionStorage.setItem("albaraha_bot_session", sessionId);

  async function saveToSupabase(table, payload) {
    if (!cfg.supabaseUrl || !cfg.supabasePublishableKey) return;
    try {
      await fetch(`${cfg.supabaseUrl}/rest/v1/${table}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: cfg.supabasePublishableKey,
          Authorization: `Bearer ${cfg.supabasePublishableKey}`,
          Prefer: "return=minimal"
        },
        body: JSON.stringify({ bot_source: botSource, ...payload })
      });
    } catch (e) {
      console.warn("Supabase insert skipped:", e);
    }
  }

  async function askQwen(userText) {
    if (cfg.qwenEndpoint) {
      try {
        const headers = { "Content-Type": "application/json" };
        if (cfg.qwenApiKey) {
          headers.Authorization = `Bearer ${cfg.qwenApiKey}`;
        }
        const res = await fetch(cfg.qwenEndpoint, {
          method: "POST",
          headers,
          body: JSON.stringify({
            model: cfg.qwenModel || "qwen-plus",
            messages: [
              {
                role: "system",
                content:
                  cfg.systemPrompt ||
                  "أنت مساعد ذكي لموقع البراحة للعقارات. أجب بإيجاز ووضوح."
              },
              { role: "user", content: userText }
            ]
          })
        });
        const data = await res.json();
        const reply = data?.choices?.[0]?.message?.content;
        if (reply) return reply;
      } catch (e) {
        console.warn("Qwen request failed:", e);
      }
    }

    return "شكراً لتواصلك مع البراحة للعقارات. تم استلام رسالتك؛ اترك اسمك ورقم هاتفك أو تفاصيل العقار المطلوب (شراء، إيجار، فيلا، شقة، أرض، أو الموقع المفضل) وسيتواصل معك فريقنا لخدمتك.";
  }

  function mountWidget() {
    if (document.getElementById("albaraha-smart-bot-root")) return;

    const root = document.createElement("div");
    root.id = "albaraha-smart-bot-root";
    root.dir = "rtl";
    root.innerHTML = `
      <style>
        #albaraha-smart-bot-root {
          position: fixed;
          bottom: 18px;
          right: 18px;
          left: auto;
          z-index: 999999;
          font-family: "Tajawal", system-ui, -apple-system, sans-serif;
          display: flex;
          flex-direction: column;
          align-items: flex-end;
        }
        #albaraha-toggle-btn {
          background: transparent;
          background-color: transparent;
          border: none;
          outline: none;
          box-shadow: none;
          border-radius: 0;
          padding: 0;
          margin: 0;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          line-height: 0;
        }
        #albaraha-toggle-img {
          height: 110px;
          width: auto;
          max-width: none;
          display: block;
          border: none;
          border-radius: 0;
          background: transparent;
          box-shadow: none;
          object-fit: contain;
        }
        #albaraha-chat-panel {
          display: none;
          width: 340px;
          max-width: calc(100vw - 32px);
          height: 450px;
          background: #ffffff;
          color: #111827;
          border-radius: 16px;
          box-shadow: 0 16px 40px rgba(0, 0, 0, 0.25);
          overflow: hidden;
          flex-direction: column;
          margin-bottom: 10px;
          border: 1px solid #e5e7eb;
        }
        #albaraha-chat-panel.open {
          display: flex;
        }
        #albaraha-chat-header {
          background: #111827;
          color: #ffffff;
          padding: 14px 16px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-weight: 700;
          font-size: 14px;
        }
        #albaraha-close-btn {
          background: transparent;
          border: none;
          color: #ffffff;
          font-size: 18px;
          cursor: pointer;
        }
        #albaraha-chat-messages {
          flex: 1;
          padding: 12px;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 8px;
          background: #f9fafb;
        }
        .albaraha-msg {
          padding: 9px 12px;
          border-radius: 12px;
          font-size: 13px;
          line-height: 1.5;
          max-width: 85%;
          word-wrap: break-word;
        }
        .albaraha-msg.bot {
          background: #e5e7eb;
          color: #111827;
          align-self: flex-start;
        }
        .albaraha-msg.user {
          background: #111827;
          color: #ffffff;
          align-self: flex-end;
        }
        #albaraha-chat-form {
          display: flex;
          border-top: 1px solid #e5e7eb;
          background: #ffffff;
        }
        #albaraha-chat-input {
          flex: 1;
          border: none;
          padding: 11px 12px;
          font-size: 13px;
          outline: none;
          font-family: inherit;
        }
        #albaraha-chat-send {
          background: #111827;
          color: #ffffff;
          border: none;
          padding: 0 16px;
          cursor: pointer;
          font-size: 13px;
          font-family: inherit;
        }
      </style>
      <div id="albaraha-chat-panel">
        <div id="albaraha-chat-header">
          <span>مساعد ${brandName}</span>
          <button id="albaraha-close-btn" type="button" aria-label="إغلاق">×</button>
        </div>
        <div id="albaraha-chat-messages"></div>
        <form id="albaraha-chat-form">
          <input id="albaraha-chat-input" type="text" placeholder="اكتب سؤالك أو طلبك العقاري..." required />
          <button id="albaraha-chat-send" type="submit">إرسال</button>
        </form>
      </div>
      <button id="albaraha-toggle-btn" type="button" aria-label="فتح المساعد الذكي">
        <img id="albaraha-toggle-img" src="${avatarUrl}" alt="${brandName}" />
      </button>
    `;

    document.body.appendChild(root);

    const panel = document.getElementById("albaraha-chat-panel");
    const toggleBtn = document.getElementById("albaraha-toggle-btn");
    const closeBtn = document.getElementById("albaraha-close-btn");
    const messagesBox = document.getElementById("albaraha-chat-messages");
    const form = document.getElementById("albaraha-chat-form");
    const input = document.getElementById("albaraha-chat-input");

    function addMsg(text, sender) {
      const div = document.createElement("div");
      div.className = `albaraha-msg ${sender}`;
      div.textContent = text;
      messagesBox.appendChild(div);
      messagesBox.scrollTop = messagesBox.scrollHeight;
    }

    addMsg(welcomeMessage, "bot");

    toggleBtn.addEventListener("click", () => {
      panel.classList.toggle("open");
      if (panel.classList.contains("open")) input.focus();
    });

    closeBtn.addEventListener("click", () => {
      panel.classList.remove("open");
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const text = input.value.trim();
      if (!text) return;

      addMsg(text, "user");
      input.value = "";

      await saveToSupabase("bot_messages", {
        session_id: sessionId,
        sender: "user",
        message: text
      });

      const reply = await askQwen(text);
      addMsg(reply, "bot");

      await saveToSupabase("bot_messages", {
        session_id: sessionId,
        sender: "bot",
        message: reply
      });
    });
  }

  function init() {
    hideFloatingWhatsApp();
    mountWidget();
    const observer = new MutationObserver(hideFloatingWhatsApp);
    observer.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
