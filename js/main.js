// Logic tổng: ghép các phần (cổng vào, cây 3D, kho lời chúc, bảng) lại với nhau.
import { CONFIG } from "./config.js";
import { norm } from "./util.js";
import { runGate } from "./gate.js";
import { createTree } from "./tree.js";
import { createStore } from "./store.js";
import { createPanel } from "./panel.js";

const $ = (id) => document.getElementById(id);
const panel = createPanel();
const storePromise = createStore(CONFIG); // kết nối trong lúc người dùng đang xếp chữ

// 1) Cổng vào: tên + xếp chữ (+ mật khẩu admin nếu nhập tên admin, kiểm tra ở máy chủ)
const { name: myName, isAdmin } = await runGate({
  answer: CONFIG.GATE_ANSWER,
  adminName: CONFIG.ADMIN_NAME,
  verifyAdmin: async (pw) => (await storePromise).loginAdmin(pw),
});
$("bar").hidden = false;
if (isAdmin) $("sub").textContent = "Chạm vào biển gỗ để đọc lời chúc · kéo để xoay";

// 2) Cây 3D: ai cũng thấy tên trên biển; chỉ admin mới mở được lời chúc
const tree = createTree($("cv"), {
  onSignClick: (item) => (isAdmin ? panel.showWish(item) : panel.showLocked(item.name)),
});

// 3) Kho lời chúc: mỗi lần có dữ liệu mới -> cập nhật biển gỗ trên cây
const store = await storePromise;
const localNote = store.mode === "local" ? " (Chế độ thử: lời chúc chỉ lưu trên máy này.)" : "";
let wishes = [];
panel.setStatus(
  `Gửi với tên “${myName}”. Mỗi người gửi tối đa ${CONFIG.MAX_WISHES_PER_PERSON} lời chúc, mỗi lời treo thêm một biển gỗ lên cây.` + localNote
);
store.subscribe(
  (list) => {
    wishes = list; // mới -> cũ
    // Người thường chỉ nhận tên, nội dung lời chúc không đưa vào cây
    tree.setSigns(list.slice().reverse().map((w) => (isAdmin ? w : { name: w.name })));
  },
  () => panel.setStatus("Chưa tải được lời chúc, bạn thử tải lại trang nhé.")
);

// 4) Nút gửi lời chúc
const ERRORS = {
  limit: `Bạn đã gửi đủ ${CONFIG.MAX_WISHES_PER_PERSON} lời chúc rồi.`,
  reserved: "Tên này dành riêng cho admin.",
};
$("write").onclick = () => panel.openWrite();
panel.onSend(async (text) => {
  const mine = wishes.filter((w) => norm(w.name) === norm(myName)).length;
  if (mine >= CONFIG.MAX_WISHES_PER_PERSON) { panel.setStatus(ERRORS.limit); return false; }
  panel.setStatus("Đang gửi…");
  try {
    await store.add({ name: myName.slice(0, 24), text: text.slice(0, 160), ts: Date.now() });
    panel.setStatus("Đã gửi, một biển gỗ mới đã treo lên cây. Cảm ơn bạn! 🎄");
    return true;
  } catch (e) {
    console.error(e);
    panel.setStatus(ERRORS[e.message] || "Chưa gửi được lúc này, bạn thử lại sau nhé.");
    return false;
  }
});
