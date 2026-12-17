// Kho lưu lời chúc. createStore(CONFIG) ->
//   { mode, subscribe(onData,onError), add(wish), loginAdmin(password) -> Promise<boolean> }
// Mỗi phần tử danh sách: { id, name, ts, text? } (mới -> cũ).
// Chế độ "api": máy chủ là Google Apps Script; chỉ admin (đúng mật khẩu) mới nhận được `text`.
// Chế độ "local": chỉ để chạy thử trên máy, lưu bằng localStorage.
const LS_KEY = "cay-thong-ma:wishes";
const POLL_MS = 8000;

async function call(url, payload) {
  // text/plain để trình duyệt không cần bước hỏi CORS trước (Apps Script không hỗ trợ)
  const r = await fetch(url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload) });
  if (!r.ok) throw new Error("http_" + r.status);
  return r.json();
}

function apiStore(url) {
  let password = "";
  async function fetchList() {
    const res = await call(url, { action: "list", password });
    if (!res.ok) throw new Error(res.error || "list_failed");
    return res.wishes;
  }
  return {
    mode: "api",
    subscribe(onData, onError) {
      const tick = async () => {
        if (document.hidden) return;
        try { onData(await fetchList()); } catch (e) { onError && onError(e); }
      };
      tick();
      const id = setInterval(tick, POLL_MS);
      document.addEventListener("visibilitychange", tick);
      return () => { clearInterval(id); document.removeEventListener("visibilitychange", tick); };
    },
    async loginAdmin(pw) {
      const res = await call(url, { action: "list", password: pw });
      if (res.ok && res.admin) { password = pw; return true; }
      return false;
    },
    async add(wish) {
      const res = await call(url, { action: "add", name: wish.name, text: wish.text, password });
      if (!res.ok) throw new Error(res.error || "add_failed");
    },
  };
}

function localStore() {
  const read = () => { try { return JSON.parse(localStorage.getItem(LS_KEY)) || []; } catch { return []; } };
  const subs = new Set();
  const emit = () => { const all = read().sort((a, b) => b.ts - a.ts); subs.forEach((fn) => fn(all)); };
  addEventListener("storage", (e) => { if (e.key === LS_KEY) emit(); });
  return {
    mode: "local",
    subscribe(onData) { subs.add(onData); queueMicrotask(emit); return () => subs.delete(onData); },
    async loginAdmin() { return true; },
    async add(wish) {
      const all = read(); all.push({ id: wish.ts + Math.random(), ...wish });
      try { localStorage.setItem(LS_KEY, JSON.stringify(all)); } catch {}
      emit();
    },
  };
}

export async function createStore(config) {
  return config.API_URL ? apiStore(config.API_URL) : localStore();
}
