// Chuẩn hoá chuỗi để so sánh: bỏ dấu, bỏ hoa thường, gọn khoảng trắng
export function norm(s) {
  return String(s)
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase().replace(/\s+/g, " ").trim();
}
