// Cổng vào: nhập tên + xếp các chữ (hoặc các từ) thành mật khẩu.
// Nếu tên là tên admin thì hỏi thêm mật khẩu admin (kiểm tra ở máy chủ qua verifyAdmin).
// Trả về Promise<{ name, isAdmin }> khi vượt qua.
import { norm } from "./util.js";

export function runGate({ answer, adminName, verifyAdmin }) {
  const $ = (id) => document.getElementById(id);
  const gate = $("gate"), nameEl = $("gname"), passEl = $("gpass"), chosenEl = $("chosen"),
        poolEl = $("pool"), errEl = $("err"), enterBtn = $("enter");
  answer = answer.trim();
  const letters = !/\s/.test(answer);                 // không có dấu cách -> xếp từng chữ cái
  const units = letters ? [...answer] : answer.split(/\s+/);
  const joiner = letters ? "" : " ";
  const pool = units.map((w, i) => ({ w, i }));
  let chosen = [];
  $("hint").textContent = `Nhập tên của bạn, rồi bấm các ${letters ? "chữ cái" : "từ"} theo đúng thứ tự để mở cây.`;

  // Xáo trộn, đảm bảo không trùng thứ tự đúng
  for (let tries = 0; tries < 20; tries++) {
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    if (pool.map((p) => p.w).join(joiner) !== answer) break;
  }

  const chip = (p, fn) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "chip"; b.textContent = p.w; b.onclick = fn;
    return b;
  };
  function draw() {
    chosenEl.textContent = ""; poolEl.textContent = "";
    chosen.forEach((p, k) => chosenEl.appendChild(chip(p, () => { chosen.splice(k, 1); draw(); })));
    pool.forEach((p) => {
      if (!chosen.includes(p)) poolEl.appendChild(chip(p, () => { chosen.push(p); errEl.textContent = ""; draw(); }));
    });
  }
  draw();
  $("clear").onclick = () => { chosen = []; errEl.textContent = ""; draw(); };
  nameEl.addEventListener("input", () => { passEl.hidden = norm(nameEl.value) !== norm(adminName); });

  return new Promise((resolve) => {
    enterBtn.onclick = async () => {
      const name = nameEl.value.trim();
      if (!name) { errEl.textContent = "Bạn hãy nhập tên trước nhé."; nameEl.focus(); return; }
      if (norm(chosen.map((p) => p.w).join(joiner)) !== norm(answer)) {
        errEl.textContent = `Chưa đúng, bạn thử xếp lại các ${letters ? "chữ cái" : "từ"} nhé.`; return;
      }
      const isAdmin = norm(name) === norm(adminName);
      if (isAdmin) {
        if (!passEl.value) { errEl.textContent = "Bạn hãy nhập mật khẩu admin."; passEl.focus(); return; }
        enterBtn.disabled = true; errEl.textContent = "Đang kiểm tra…";
        let ok = false;
        try { ok = await verifyAdmin(passEl.value); }
        catch { errEl.textContent = "Chưa kiểm tra được mật khẩu, bạn thử lại sau nhé."; enterBtn.disabled = false; return; }
        enterBtn.disabled = false;
        if (!ok) { errEl.textContent = "Mật khẩu admin chưa đúng."; return; }
      }
      gate.hidden = true;
      resolve({ name: isAdmin ? adminName : name, isAdmin });
    };
  });
}
