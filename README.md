# Ngân

App nghe nhạc cá nhân, chạy trong trình duyệt và nghe được khi mất mạng. Nhạc người dùng thêm vào chỉ nằm trên máy của họ, không có trong kho này.

Không cần build: mỗi lần push lên `main` là trang web cập nhật. Khi đổi bất kỳ file nào, tăng `V` trong `sw.js` để các máy đã cài tải bản mới.

- `app.js`: phát nhạc, thư viện, playlist, màn hình khóa
- `art.js`: màu nền, vệt màu và ảnh vuông lấy từ poster
- `poster.js`: tìm poster gốc trên iTunes (chỉ gửi tên bài và ca sĩ)
- `drive.js`: đồng bộ qua Google Drive
- `tags.js`: đọc tên bài và ảnh bìa từ MP3, M4A, FLAC
- `samples.js`, `nhac/`: nhạc mẫu tạo bằng máy
- `sw.js`: lưu app để mở khi mất mạng

## Bản mới

Thư mục `app/` là Ngân bản mới, đã build sẵn, chạy ở `/ngan/app/`. Bản cũ ở gốc giữ nguyên và chạy song song.
