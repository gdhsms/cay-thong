// ===== CẤU HÌNH: chỉ cần sửa file này =====
export const CONFIG = {
  // Tên admin: chỉ tên này mới bấm vào biển gỗ để đọc lời chúc (và phải nhập mật khẩu admin)
  ADMIN_NAME: "soul",

  // Mật khẩu vào cây cho mọi người: xếp các chữ cái (hoặc các từ, nếu có dấu cách) theo đúng thứ tự
  GATE_ANSWER: "SOUL",

  // Số lời chúc tối đa cho mỗi tên
  MAX_WISHES_PER_PERSON: 5,

  // Link web app của Google Apps Script (kết thúc bằng /exec). Xem README.md.
  // Để trống thì chạy chế độ thử: lời chúc chỉ lưu trên máy này và KHÔNG kiểm tra mật khẩu admin.
  API_URL: "https://script.google.com/macros/s/AKfycbzlmn31Hg5rxDy81wKkLXNMFYa6XUs1xh_APSqiMSTYaWxBCmed3L4KNHZ6EuAON5uGOg/exec"
};
