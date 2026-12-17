// Bảng trượt từ dưới lên: gửi lời chúc (write) hoặc đọc lời chúc của một biển gỗ (view).
export function createPanel() {
  const $ = (id) => document.getElementById(id);
  const panel = $("panel"), list = $("list"), note = $("note"), form = $("form"),
        tx = $("tx"), send = $("send"), title = $("pt");
  let sendFn = null, canSend = true;

  const close = () => { panel.hidden = true; };
  $("close").onclick = close;
  panel.addEventListener("click", (e) => { if (e.target === panel) close(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !panel.hidden) close(); });

  send.onclick = async () => {
    const text = tx.value.trim();
    if (!text || !sendFn) return;
    send.disabled = true;
    try { if (await sendFn(text) !== false) tx.value = ""; } finally { send.disabled = false; }
  };

  // Hiện một đoạn chữ trong bảng (chỉ dùng textContent: nội dung người khác gửi không bao giờ là HTML)
  function showText(heading, body, sign) {
    title.textContent = heading; list.textContent = ""; form.hidden = true; list.hidden = false; note.textContent = "";
    const li = document.createElement("li"); li.appendChild(document.createTextNode(body));
    if (sign) { const s = document.createElement("small"); s.textContent = sign; li.appendChild(s); }
    list.appendChild(li); panel.hidden = false;
  }

  return {
    openWrite() {
      title.textContent = "Để lại lời chúc"; list.hidden = true; form.hidden = !canSend; panel.hidden = false;
      if (!form.hidden) tx.focus();
    },
    showWish(w) { showText(`Biển của ${w.name || "một người bạn"}`, w.text || "(trống)", "— " + (w.name || "Một người bạn")); },
    showLocked(name) { showText(`Biển của ${name || "một người bạn"}`, "🔒 Lời chúc trên biển này chỉ chủ cây mới đọc được.", ""); },
    setStatus(s) { note.textContent = s; },
    setCanSend(b) { canSend = b; },
    onSend(fn) { sendFn = fn; },
  };
}
