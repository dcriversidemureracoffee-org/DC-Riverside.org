(function () {
  "use strict";

  // Where the button goes when tapped. Your "Chat" page is home.html.
  var INBOX_URL = "home.html";

  // Don't add it twice
  if (document.getElementById("inbox-fab")) return;

  // ---- Styles ----
  var css = `
    #inbox-fab {
      position: fixed;
      right: max(14px, env(safe-area-inset-right));
      bottom: calc(var(--nav, 62px) + var(--bot, 0px) + 18px);
      width: 54px;
      height: 54px;
      border: 0;
      border-radius: 50%;
      display: grid;
      place-items: center;
      background: var(--accent, #3b82f6);
      color: #fff;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(96, 165, 250, 0.35);
      cursor: pointer;
      text-decoration: none;
      z-index: 2147483000;           /* above everything: tray, sheet, media viewer */
      transition: transform 0.2s, background 0.2s;
      -webkit-tap-highlight-color: transparent;
    }
    #inbox-fab:hover  { background: #2563eb; }
    #inbox-fab:active { transform: scale(0.9); }
    #inbox-fab svg {
      width: 26px;
      height: 26px;
      fill: none;
      stroke: currentColor;
      stroke-width: 2;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
    #inbox-fab .fab-badge {
      position: absolute;
      top: -3px;
      right: -3px;
      min-width: 18px;
      height: 18px;
      padding: 0 5px;
      border-radius: 99px;
      background: var(--danger, #ef4444);
      color: #fff;
      font-size: 0.62rem;
      font-weight: 800;
      display: none;
      place-items: center;
      border: 2px solid var(--paper, #0a0f1e);
    }
    #inbox-fab .fab-badge.visible { display: grid; }
  `;
  var style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  // ---- Button ----
  var a = document.createElement("a");
  a.id = "inbox-fab";
  a.href = INBOX_URL;
  a.setAttribute("aria-label", "Inbox");
  a.title = "Inbox";
  a.innerHTML =
    '<svg viewBox="0 0 24 24" aria-hidden="true">' +
    '<path d="M22 12h-6l-2 3h-4l-2-3H2"/>' +
    '<path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>' +
    '</svg><span class="fab-badge" id="inbox-fab-badge"></span>';
  document.body.appendChild(a);

  // ---- Optional: call this to show an unread count ----
  // window.setInboxBadge(5);  → shows 5
  // window.setInboxBadge(0);  → hides it
  window.setInboxBadge = function (n) {
    var b = document.getElementById("inbox-fab-badge");
    if (!b) return;
    b.textContent = n > 99 ? "99+" : n;
    b.classList.toggle("visible", n > 0);
  };
})();