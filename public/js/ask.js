/* Dopplr assistant: a pill at the bottom centre of every page that opens a chat window.
   Talks to for.dopplr.info/api/ask (a Cloudflare function that holds the Claude API key as a secret).
   Hidden until that function reports it is set up. Add ?ask=1 to any URL to preview the window before then. Nothing is stored in the browser. */
(function () {
  var API = "https://for.dopplr.info/api/ask";
  var PREVIEW = false;
  try { var q = new URLSearchParams(location.search); if (q.has("ask")) sessionStorage.setItem("dopplr_ask", q.get("ask") === "0" ? "" : "1"); PREVIEW = !!sessionStorage.getItem("dopplr_ask"); } catch (e) {}
  var css = ""
    + ".dask-pill{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:2147483000;display:flex;align-items:center;gap:12px;padding:8px 22px 8px 8px;border:0;border-radius:999px;background:#fff;color:#141212;font:inherit;text-align:left;cursor:pointer;box-shadow:0 8px 30px rgba(0,0,0,.18),0 0 0 1px rgba(0,0,0,.06);transition:transform .15s ease}"
    + ".dask-pill:hover{transform:translateX(-50%) translateY(-2px)}"
    + ".dask-dot{flex:none;width:44px;height:44px;border-radius:50%;background:#141212;display:grid;place-items:center}"
    + ".dask-dot svg{width:22px;height:22px;stroke:#fff;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}"
    + ".dask-pill small{display:block;font-size:13px;line-height:1.2;color:#5b5755}.dask-pill b{display:block;font-size:15px;line-height:1.25;font-weight:600;white-space:nowrap}"
    + ".dask-win{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:2147483001;width:min(640px,calc(100vw - 24px));height:min(620px,calc(100vh - 40px));display:none;flex-direction:column;background:#fff;color:#141212;border-radius:22px;box-shadow:0 24px 70px rgba(0,0,0,.28),0 0 0 1px rgba(0,0,0,.06);overflow:hidden}"
    + ".dask-open .dask-win{display:flex}.dask-open .dask-pill{display:none}"
    + ".dask-head{display:flex;align-items:center;gap:12px;padding:14px 16px;border-bottom:1px solid #ece8e5}"
    + ".dask-head .dask-dot{width:36px;height:36px}.dask-head .dask-dot svg{width:18px;height:18px}"
    + ".dask-head b{display:block;font-size:16px;font-weight:600}.dask-head small{display:block;font-size:12.5px;color:#5b5755}"
    + ".dask-x{margin-left:auto;width:36px;height:36px;border:0;border-radius:50%;background:#f4f1ee;font-size:20px;line-height:1;cursor:pointer;color:#141212}"
    + ".dask-log{flex:1;overflow-y:auto;padding:18px 16px;display:flex;flex-direction:column;gap:10px;background:#faf8f6}"
    + ".dask-log p{margin:0;padding:10px 14px;border-radius:16px;max-width:85%;white-space:pre-wrap;font-size:15px;line-height:1.45}"
    + ".dask-log .a{align-self:flex-start;background:#fff;box-shadow:0 0 0 1px #ece8e5;border-bottom-left-radius:4px}"
    + ".dask-log p a{color:inherit;text-decoration:underline;overflow-wrap:anywhere}"
    + ".dask-log .u{align-self:flex-end;background:#141212;color:#fff;border-bottom-right-radius:4px}"
    + ".dask-chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:4px}"
    + ".dask-chips button{border:1px solid #d9d4d0;background:#fff;border-radius:999px;padding:8px 14px;font:inherit;font-size:14px;cursor:pointer;color:#141212}"
    + ".dask-chips button:hover{border-color:#141212}"
    + ".dask-form{display:flex;gap:8px;padding:12px;border-top:1px solid #ece8e5;background:#fff}"
    + ".dask-form input{flex:1;min-width:0;padding:12px 16px;border-radius:999px;border:1px solid #d9d4d0;font:inherit;font-size:15px;background:#fff;color:#141212}"
    + ".dask-form input:focus,.dask-form input:focus-visible{outline:none;border-color:#141212;box-shadow:0 0 0 3px rgba(20,18,18,.08)}"
    + ".dask-form button{flex:none;width:46px;height:46px;border:0;border-radius:50%;background:#141212;cursor:pointer;display:grid;place-items:center}"
    + ".dask-form button:disabled{opacity:.4}.dask-form svg{width:20px;height:20px;stroke:#fff;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}"
    + ".dask-note{margin:0;padding:0 16px 10px;font-size:11.5px;color:#7a7572;background:#fff;text-align:center}"
    + ".dask-log{overscroll-behavior:contain;-webkit-overflow-scrolling:touch}"
    + ".dask-win{font-family:inherit;-webkit-font-smoothing:antialiased;letter-spacing:-.005em}"
    + ".dask-open .dask-win{animation:dask-in .18s ease-out}@keyframes dask-in{from{opacity:0;transform:translateX(-50%) translateY(10px)}to{opacity:1;transform:translateX(-50%)}}"
    + ".dask-wait{display:inline-flex;gap:4px;align-items:center;height:1.45em}.dask-wait i{width:6px;height:6px;border-radius:50%;background:#9a9491;animation:dask-b 1s infinite ease-in-out}.dask-wait i:nth-child(2){animation-delay:.15s}.dask-wait i:nth-child(3){animation-delay:.3s}"
    + "@keyframes dask-b{0%,80%,100%{opacity:.3;transform:translateY(0)}40%{opacity:1;transform:translateY(-3px)}}"
    + "@media (prefers-reduced-motion:reduce){.dask-open .dask-win,.dask-wait i{animation:none}}"
    + "@media (max-width:40rem){"
    + ".dask-win{left:0;right:0;top:0;bottom:auto;transform:none;width:auto;height:100vh;height:100dvh;border-radius:0;box-shadow:none}"
    + ".dask-pill{bottom:calc(14px + env(safe-area-inset-bottom,0px));max-width:calc(100vw - 24px);padding:6px 18px 6px 6px;gap:10px}"
    + ".dask-pill .dask-dot{width:38px;height:38px}.dask-pill small{display:none}"
    + ".dask-form{padding:10px 10px calc(10px + env(safe-area-inset-bottom,0px))}"
    + ".dask-form input{font-size:16px}"   /* under 16px iOS zooms the page when the field is focused */
    + "@keyframes dask-in{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}"
    + ".dask-head{padding:10px 12px 10px 14px}.dask-head b{font-size:15px}.dask-head small{font-size:12px}"
    + ".dask-log{padding:14px 12px;gap:8px}.dask-log p{max-width:90%;font-size:15px;line-height:1.4;padding:9px 13px}"
    + ".dask-chips{flex-direction:column;gap:6px;margin-top:6px}.dask-chips button{text-align:left;border-radius:14px;padding:11px 14px;font-size:14.5px}"
    + ".dask-note{font-size:11px}"
    + ".dask-note{padding-bottom:calc(8px + env(safe-area-inset-bottom,0px))}.dask-form{padding-bottom:10px}"
    + "html.dask-lock,html.dask-lock body{overflow:hidden}"
    + "}";
  var ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M9 11h6M9 14h4"/></svg>';
  var root = document.createElement("div");
  root.className = "dask"; root.hidden = true;
  root.innerHTML = "<style>" + css + "</style>"
    + '<button class="dask-pill" type="button" aria-haspopup="dialog"><span class="dask-dot">' + ICON + '</span><span><small>Got questions about fit on your dress pages?</small><b>Ask the Dopplr assistant</b></span></button>'
    + '<div class="dask-win" role="dialog" aria-label="Dopplr assistant">'
    + '<div class="dask-head"><span class="dask-dot">' + ICON + '</span><span><b>Dopplr assistant</b><small>AI assistant</small></span><button class="dask-x" type="button" aria-label="Close">×</button></div>'
    + '<div class="dask-log" aria-live="polite"></div>'
    + '<form class="dask-form"><input type="text" maxlength="600" placeholder="Ask about fit, hem length, returns, pricing…" aria-label="Your question" required /><button type="submit" aria-label="Send"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></form>'
    + '<p class="dask-note">AI answers can be wrong. Chats are saved (<a href="privacy.html" style="color:inherit">privacy</a>).</p></div>';
  document.body.appendChild(root);
  var pill = root.querySelector(".dask-pill"), log = root.querySelector(".dask-log"), form = root.querySelector("form"), input = form.querySelector("input"), send = form.querySelector("button");
  var msgs = [], busy = false, started = false;
  var STARTERS = ["What does Dopplr do on a dress page?", "How do I show hem length by height?", "We are final sale. How do we reduce doubt?", "What does it cost?"];
  function add(cls, text) { var p = document.createElement("p"); p.className = cls; p.textContent = text; log.appendChild(p); log.scrollTop = log.scrollHeight; return p; }
  // usage events to the same first-party log as page views: "open" and "ask" only, never the question text
  function ev(what) {
    try {
      if (localStorage.getItem("dopplr_me") || /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return;
      var body = JSON.stringify({ sid: sessionStorage.getItem("dopplr_sid") || "", t: "chat", chat: what, host: location.hostname, path: location.pathname });
      navigator.sendBeacon("https://for.dopplr.info/api/site", new Blob([body], { type: "text/plain" }));
    } catch (e) { /* tracking must never break the chat */ }
  }
  // answers are plain text; make the links in them clickable
  function fill(p, text) {
    p.textContent = "";
    text.split(/(https?:\/\/[^\s]+[^\s.,;:!?)]|[\w.+-]+@[\w-]+\.[\w.]*\w)/).forEach(function (part, i) {
      if (i % 2) { var l = document.createElement("a"); l.href = part.indexOf("@") > 0 && !/^http/.test(part) ? "mailto:" + part : part; l.textContent = part.replace(/^https?:\/\//, ""); if (!/\/\/(www\.)?dopplr\.digital/.test(part)) { l.target = "_blank"; l.rel = "noopener"; } p.appendChild(l); }
      else p.appendChild(document.createTextNode(part));
    });
  }
  function open() {
    root.classList.add("dask-open");
    if (!started) {
      started = true; ev("open");
      add("a", "Hi, I’m Dopplr’s AI assistant. Ask me about fit doubt, hem length, returns, or how Dopplr works on a dress page.");
      var chips = document.createElement("div"); chips.className = "dask-chips";
      STARTERS.forEach(function (s) { var b = document.createElement("button"); b.type = "button"; b.textContent = s; b.addEventListener("click", function () { chips.remove(); ask(s); }); chips.appendChild(b); });
      log.appendChild(chips);
    }
    document.documentElement.classList.add("dask-lock");
    fit();
    if (!SMALL()) input.focus();   // on a phone, focusing would open the keyboard over the greeting
  }
  function close() { root.classList.remove("dask-open"); document.documentElement.classList.remove("dask-lock"); }
  // Phones: keep the window inside the visible area when the keyboard opens (fixed elements otherwise sit behind it)
  var win = root.querySelector(".dask-win");
  function SMALL() { return window.matchMedia("(max-width:40rem)").matches; }
  function fit() {
    var v = window.visualViewport;
    if (!v || !SMALL() || !root.classList.contains("dask-open")) { win.style.height = ""; win.style.top = ""; return; }
    win.style.height = v.height + "px"; win.style.top = v.offsetTop + "px";
    log.scrollTop = log.scrollHeight;
  }
  if (window.visualViewport) { window.visualViewport.addEventListener("resize", fit); window.visualViewport.addEventListener("scroll", fit); }
  addEventListener("resize", fit);
  function ask(q) {
    if (!q || busy) return;
    busy = true; send.disabled = true;
    var c = log.querySelector(".dask-chips"); if (c) c.remove();
    add("u", q); msgs.push({ role: "user", content: q }); ev("ask");
    var wait = add("a", ""); wait.innerHTML = '<span class="dask-wait" aria-label="Thinking"><i></i><i></i><i></i></span>';
    var fail = "The assistant is not available right now. Please email sresht@highstreet3d.co or book a call.";
    fetch(API, { method: "POST", headers: { "content-type": "text/plain" }, body: JSON.stringify({ messages: msgs.slice(-10), page: location.pathname, sid: (function () { try { return sessionStorage.getItem("dopplr_sid") || ""; } catch (e) { return ""; } })() }) })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (x) {
        if (x.ok && x.j.text) { fill(wait, x.j.text); msgs.push({ role: "assistant", content: x.j.text }); }
        else { wait.textContent = (x.j && x.j.error) || fail; msgs.pop(); }
      })
      .catch(function () { wait.textContent = fail; msgs.pop(); })
      .then(function () { busy = false; send.disabled = false; log.scrollTop = log.scrollHeight; if (!SMALL()) input.focus(); });
  }
  pill.addEventListener("click", open);
  root.querySelector(".dask-x").addEventListener("click", close);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  form.addEventListener("submit", function (e) { e.preventDefault(); var q = input.value.trim(); input.value = ""; ask(q); });
  if (PREVIEW) root.hidden = false;
  fetch(API).then(function (r) { return r.json(); }).then(function (j) { if (j && j.ready) root.hidden = false; }).catch(function () {});
})();
