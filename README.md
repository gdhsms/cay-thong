# Cây thông mật mã 3D

Cây thông Noel 3D làm từ ký tự mã, kéo chuột để xoay.

- Vào cây: nhập tên và xếp các chữ cái thành mật khẩu (mặc định xếp **S, O, U, L** thành "SOUL").
- Mỗi lời chúc gửi đi treo thêm một biển gỗ ghi tên người chúc lên cây.
- Ai cũng thấy tên trên biển gỗ. Chỉ **admin** (tên `soul` + mật khẩu admin) mới bấm vào biển để đọc lời chúc.
- Lời chúc lưu trong một Google Sheet của bạn, nên bạn cũng xem được toàn bộ ở đó.

## Cấu trúc

| File | Việc nó làm |
|---|---|
| `index.html` | Khung trang |
| `css/style.css` | Giao diện |
| `js/config.js` | **Cấu hình**: tên admin, mật khẩu xếp chữ, link máy chủ (chỉ cần sửa file này) |
| `js/util.js` | Hàm chuẩn hoá tên (bỏ dấu, hoa thường) |
| `js/gate.js` | Cổng vào: nhập tên, xếp chữ, hỏi mật khẩu admin |
| `js/tree.js` | Cây thông 3D, xoay chuột, biển gỗ bấm được |
| `js/store.js` | Nói chuyện với Google Apps Script (hoặc chế độ thử trên máy) |
| `js/panel.js` | Bảng gửi lời chúc và bảng hiện lời chúc của một biển gỗ |
| `js/main.js` | **Logic tổng**, ghép tất cả các phần trên |
| `apps-script/Code.gs` | Máy chủ chạy trên Google: lưu lời chúc, kiểm tra mật khẩu admin |

## 1. Tạo máy chủ lưu lời chúc (Google Sheets + Apps Script, miễn phí)

1. Vào https://sheets.google.com, tạo một bảng tính trống (đặt tên tuỳ ý).
2. Menu **Extensions > Apps Script**. Xoá code mẫu, dán toàn bộ nội dung file `apps-script/Code.gs`, bấm biểu tượng lưu.
3. Cài mật khẩu admin (không nằm trong code): bấm biểu tượng bánh răng **Project Settings**, kéo xuống **Script properties > Add script property**, nhập
   - Property: `ADMIN_PASSWORD`
   - Value: `050411` (hoặc mật khẩu bạn muốn)
4. Bấm **Deploy > New deployment**, ở biểu tượng bánh răng chọn **Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone**
   
   Bấm Deploy, cấp quyền khi Google hỏi (Advanced > Go to ... > Allow), rồi **chép Web app URL** (kết thúc bằng `/exec`).
5. Mở `js/config.js`, dán link vào `API_URL`.

Sau này nếu sửa `Code.gs`, phải bấm **Deploy > Manage deployments > biểu tượng bút > Version: New version > Deploy** thì thay đổi mới có hiệu lực.

## 2. Đổi tên admin hoặc mật khẩu

- Tên admin: sửa `ADMIN_NAME` trong `js/config.js` **và** `ADMIN_NAME` ở đầu `Code.gs` (hai nơi phải giống nhau).
- Mật khẩu xếp chữ: sửa `GATE_ANSWER` trong `js/config.js` (có dấu cách thì sẽ xếp theo từ, không có thì xếp theo chữ cái).
- Mật khẩu admin: đổi ở Script properties trên Google, không cần sửa code.

## 3. Đưa lên GitHub Pages

1. Tạo repository mới trên GitHub, tải toàn bộ file và thư mục này lên (giữ nguyên cấu trúc).
2. Vào **Settings > Pages**, ở Source chọn **Deploy from a branch**, nhánh `main`, thư mục `/ (root)`, bấm Save.
3. Sau 1 đến 2 phút, link có dạng `https://<tên-github>.github.io/<tên-repo>/`. Gửi link này cho mọi người.

## Chạy thử trên máy

Trang dùng ES modules nên không mở trực tiếp bằng cách nhấp đúp file được. Chạy trong thư mục dự án:

```
py -m http.server 8000
```

rồi mở http://localhost:8000. Nếu `API_URL` để trống, trang chạy chế độ thử: lời chúc chỉ lưu trên máy này và mật khẩu admin không được kiểm tra.

## Bảo mật: cái gì thật, cái gì chỉ để vui

- **Thật:** nội dung lời chúc và mật khẩu admin nằm ở phía Google. Máy chủ chỉ trả nội dung lời chúc khi nhận đúng mật khẩu admin, và không ai khác dùng được tên `soul` để gửi lời chúc. Người thường (kể cả xem mã nguồn trên GitHub) chỉ lấy được tên, không lấy được lời chúc.
- **Chỉ để vui:** câu xếp chữ ở cổng vào nằm trong mã trên GitHub nên ai xem mã đều thấy đáp án. Nó chỉ để tạo bất ngờ, không phải khoá bảo mật.
- Ai biết link máy chủ cũng gửi được lời chúc (mỗi tên tối đa 5 lời), nên nếu có người phá, bạn mở Google Sheet để xoá dòng tương ứng.
