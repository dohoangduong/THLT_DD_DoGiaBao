# Quy trình Làm việc & Đồng bộ Git (`DOGIABAO` & `main`)

Tài liệu quy định chuẩn nhánh Git, quy tắc bảo toàn mã nguồn và vị trí lưu trữ tài liệu cho dự án **Gays Station (`THLT_DD`)**.

---

## 1. Quy ước Nhánh Git

- **`DOGIABAO`** *(nhánh làm việc chính)*: Mọi chỉnh sửa tính năng, tái cấu trúc, sửa lỗi và kiểm thử đều phải thực hiện và commit trước trên nhánh `DOGIABAO`.
- **`main`** *(nhánh ổn định)*: Chỉ nhận mã nguồn đã kiểm thử đạt yêu cầu từ `DOGIABAO` thông qua `git merge DOGIABAO --no-ff`.

---

## 2. Quy trình Commit & Đồng bộ Chuẩn

Sau khi hoàn thành mỗi đầu việc và kiểm thử chạy ổn:

```powershell
# 1. Đảm bảo đang đứng trên nhánh DOGIABAO
git checkout DOGIABAO
git status

# 2. Tạo commit tiến độ rõ ràng (không chứa node_modules/, .expo/, .env, *.log)
git add -A
git commit -m "loai(pham-vi): mo ta ngan gon tien do"

# 3. Đẩy nhánh DOGIABAO lên remote origin
git push -u origin DOGIABAO

# 4. Đồng bộ an toàn sang nhánh main
git checkout main
git merge DOGIABAO --no-ff -m "chore(sync): dong bo tien do tu DOGIABAO sang main"
git push -u origin main

# 5. Quay về nhánh làm việc chính DOGIABAO
git checkout DOGIABAO
```

---

## 3. Quy tắc An toàn Bắt buộc

1. **Tuyệt đối không** dùng `git push --force`, `git reset --hard` hoặc `git clean -fd` làm mất lịch sử hay ghi đè dữ liệu.
2. Luôn giữ đầy đủ các mục loại trừ trong [`.gitignore`](../.gitignore): `node_modules/`, `.expo/`, `dist/`, `.env`, `*.log`, `.DS_Store`, `Thumbs.db`.
3. **Quy tắc lưu tài liệu:** Chỉ giữ duy nhất file [`README.md`](../README.md) ngắn gọn tại thư mục gốc; toàn bộ tài liệu thiết kế, hướng dẫn API/CSDL, quy trình và báo cáo kiểm thử mới đều phải lưu gọn trong thư mục `docs/` theo định dạng `TEN_TAI_LIEU.md`.
