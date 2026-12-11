# 📖 Novel Translator — Web Version

Công cụ đọc và dịch **Light Novel Nhật Bản & Web Novel Trung Quốc sang tiếng Việt** chạy hoàn toàn trên trình duyệt, sử dụng **Gemini AI**.

🔗 **Demo trực tiếp:** `https://<your-username>.github.io/<repo-name>/`

---

## ✨ Tính Năng

- 🌐 **Tải nội dung** từ bất kỳ URL nào (Syosetu, Kakuyomu, 69shuba, Qidian, JJWXC, Biquge...) và tự động giải mã UTF-8 / GBK / GB18030
- 🈯 **2 Prompt chuyên biệt** cho truyện Nhật (`SYSTEM_PROMPT_JP`) và truyện Trung (`SYSTEM_PROMPT_ZH`: chuẩn Hán-Việt, thoát văn phong convert) với chế độ tự động nhận diện ngôn ngữ
- 👥 **Hồ sơ nhân vật & Xưng hô (Auto-Glossary + Ngữ cảnh liên chương)** — tự động ghi nhớ tên riêng, giới tính, cặp xưng hô và đoạn cuối chương trước cho từng bộ truyện để tránh sai giới tính (`他/她`, ẩn chủ ngữ tiếng Nhật) hoặc nhảy ngôi kể, hỗ trợ chỉnh sửa/khóa nhân vật và dịch lại ngay
- 🔑 **Nhiều ô nhập API Key riêng biệt & tự động đổi key khi lỗi** — mỗi key có ô nhập riêng (kèm nút hiện/ẩn), mặc định giữ key đang chạy và tự đổi ngay sang key kế tiếp khi gặp lỗi (tiếp tục ở key mới thành công), lưu song song `localStorage` + `IndexedDB`, kèm Xuất/Nhập file backup `.json` và PWA (`manifest.json`)
- 📋 **Nhập thủ công thông minh** — hỗ trợ dán trực tiếp văn bản hoặc mã nguồn HTML trang truyện
- 🤖 **Dịch tự động** bằng Gemini AI (2.5 Flash, 2.5 Pro, 3.x...)
- 📱 **Responsive** — hoạt động trên điện thoại, máy tính bảng, desktop
- 🔖 **Bookmark** trang yêu thích
- ⚡ **Quick Links** truy cập nhanh các trang phổ biến
- 🔄 **Tự động dịch** khi tải trang
- 📋 **Copy** nội dung gốc & bản dịch
- 💾 **Lưu cài đặt & vị trí đang đọc** tự động vào `localStorage` + `IndexedDB` (reload trang tự mở lại đúng chương và vị trí cuộn đang đọc ở cả tab Online lẫn Thư viện)
- ⌨️ **Phím tắt**: `Ctrl+Enter` = Dịch, `Esc` = Đóng/Hủy

---

## 🚀 Cài Đặt & Sử Dụng

### Bước 1: Lấy Gemini API Key
1. Truy cập [aistudio.google.com](https://aistudio.google.com/app/apikey)
2. Tạo API Key miễn phí
3. Copy key

### Bước 2: Nhập API Key
1. Mở app, click **menu ☰** góc trái
2. Dán API Key vào ô và nhấn **Lưu**

### Bước 3: Dịch truyện
1. Nhập URL trang truyện vào thanh địa chỉ (ví dụ: `https://ncode.syosetu.com/n5375cy/1/`)
2. Nhấn nút **Tải nội dung** (↓)
3. Nhấn nút **Dịch** hoặc `Ctrl+Enter`
4. Đọc bản dịch ở panel phải

---

## 📁 Cấu Trúc File

```
web-translator/
├── index.html    # Giao diện chính
├── style.css     # Styles (dark theme)
├── app.js        # Logic (fetch, dịch, bookmarks...)
└── README.md     # Tài liệu này
```

---

## ⚙️ Deploy Lên GitHub Pages

1. Push code lên GitHub
2. Vào **Settings** → **Pages**
3. Source: `main` branch, folder `/web-translator` (hoặc root)
4. Nhấn **Save** → Chờ ~1 phút

---

## 🔒 Bảo Mật

- API Key lưu trong **localStorage** của trình duyệt, **không gửi** lên bất kỳ server nào
- Mọi request gọi thẳng đến **Google Gemini API**
- CORS Proxy chỉ dùng để đọc trang web (không xử lý API Key)

---

## 🐛 Lưu Ý

- Một số trang web chặn CORS proxy → dán nội dung trực tiếp vào panel trái
- Giới hạn dịch: **30.000 ký tự** / lần (giới hạn token)
- Nếu gặp lỗi `SAFETY`, thử chọn model khác

---

## 📄 License

MIT License
