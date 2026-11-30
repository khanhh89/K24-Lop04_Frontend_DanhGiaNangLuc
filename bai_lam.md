# BÀI LÀM – ĐÁNH GIÁ NĂNG LỰC FRONTEND (K24)

- **Mã đề:** 02
- **Họ tên:** Đào Xuân Khánh
- **Lớp:** K24-Lop04
- **Link repository:** https://github.com/khanhh89/K24-Lop04_Frontend_DanhGiaNangLuc.git
- **Hệ điều hành (Windows/macOS):** Windows
- **Mã commit P2 đã nộp trước phút 90 (gõ `git log --oneline -1`):** 72f2545
- **Phiên bản Node.js (gõ `node -v`):** v24.21.0

## 4.1. Giao diện danh sách sản phẩm

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục booknest_admin. Đánh dấu `[x]` vào các mục đã làm để tự kiểm tra.

- [x] 4.1.1. Bố cục trang
- [x] 4.1.2. Bảng sản phẩm
- [x] 4.1.3. Định dạng dữ liệu
- [x] 4.1.4. Hiển thị trên điện thoại

## 4.2. Thêm, sửa, xoá sản phẩm qua API

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục booknest_admin.

- [x] 4.2.1. Tải danh sách
- [x] 4.2.2. Form thêm sản phẩm
- [x] 4.2.3. Gửi form
- [x] 4.2.4. Sửa sản phẩm
- [x] 4.2.5. Xoá sản phẩm

## 4.3. Tìm kiếm, lọc và phân trang

> Pha 2 – mức AI-2 (được dùng AI, ghi nhật ký ở Mục 4.3.5).

> Mục 4.3.1 đến 4.3.3 và ý c của Mục 4.3.4 chấm trực tiếp trên mã nguồn.

- [x] 4.3.1. Tìm kiếm và lọc
- [x] 4.3.2. Phân trang
- [x] 4.3.3. Đồng bộ URL

### 4.3.4. Phản biện mã do AI sinh

#### a) Thao tác làm danh sách hiển thị sai

Các bước thao tác:

```text
1. Khởi động API mock ở chế độ chậm bằng lệnh: npm run api:cham (ở chế độ này, mọi request có từ khoá q bắt đầu bằng "tieu" bị trễ 2,5 giây, request khác trễ 0,1 giây).
2. Khởi động ứng dụng frontend: npm run dev và mở trang http://localhost:5173/products trên trình duyệt (sử dụng hook ban đầu useProductSearch_ai.js).
3. Tại ô tìm kiếm (search-input), gõ từ khoá "tieu". Request GET /api/products?q=tieu được gửi đi và bị trễ 2,5 giây trên máy chủ.
4. Ngay lập tức khi request trên chưa phản hồi (trong vòng dưới 2 giây), xoá từ khoá "tieu" và gõ từ khoá "hoa" (hoặc "truyen"). Request GET /api/products?q=hoa được gửi đi và máy chủ phản hồi rất nhanh (sau 0,1 giây).
```

Kết quả hiển thị:

```text
Ô tìm kiếm hiển thị từ khoá mới nhất là "hoa", nhưng danh sách sản phẩm bên dưới lại hiển thị kết quả của từ khoá "tieu" (do phản hồi của request "tieu" về sau 2,5 giây và ghi đè lên kết quả của "hoa").
```

Kết quả đúng:

```text
Danh sách sản phẩm phải hiển thị kết quả tìm kiếm tương ứng với từ khoá mới nhất trên ô tìm kiếm là "hoa" (chỉ hiển thị các sản phẩm có tên hoặc SKU khớp với "hoa").
```

#### b) Vì sao hook hiển thị sai

Hook useProductSearch_ai.js bị lỗi Race Condition (cạnh tranh dữ liệu bất đồng bộ giữa các request mạng). Khi người dùng đổi từ khoá từ "tieu" sang "hoa", request "tieu" gửi trước nhưng phản hồi chậm (2,5s), request "hoa" gửi sau nhưng phản hồi nhanh (0,1s) nên cập nhật state trước. Khi request "tieu" về sau cùng, callback của nó thực thi và ghi đè dữ liệu cũ lên state của component. Nguyên nhân cốt lõi là hook không sử dụng AbortController để huỷ request cũ đang chờ khi tham số tìm kiếm thay đổi, và không kiểm tra thứ tự phản hồi.

#### c) Hook đã sửa

> Chấm trực tiếp trên file src/hooks/useProductSearch.js và trang danh sách.

### 4.3.5. Nhật ký dùng AI (giữ – sửa – loại bỏ)

> Ghi ít nhất 2 lần dùng AI có ảnh hưởng đến mã nộp. Không dùng AI trong Pha 2 thì xoá bảng và ghi "Không sử dụng AI trong Pha 2".

| Lần | Câu lệnh chính gửi cho AI | Đoạn mã hoặc ý AI đưa ra (file) | Quyết định (giữ/sửa/loại bỏ) | Lý do | Bằng chứng kiểm chứng (chạy thử gì, kết quả) |
|---|---|---|---|---|---|
| 1 | Viết custom hook useProductSearch nhận params và huỷ request cũ bằng AbortController khi params đổi để tránh race condition trong axios | `src/hooks/useProductSearch.js`: Khởi tạo `const controller = new AbortController()`, truyền `signal: controller.signal` vào `api.get`, trong hàm cleanup của `useEffect` gọi `controller.abort()`. Bắt lỗi axios cancel và bỏ qua. | Sửa | Ý tưởng dùng AbortController đúng yêu cầu đề bài, nhưng mã AI sinh chưa xử lý trường hợp tham số `q` có khoảng trắng thừa, thiếu `reloadTrigger` để component danh sách có thể tải lại khi xoá sản phẩm, và chưa kiểm tra `controller.signal.aborted` trong khối `finally` dẫn đến trạng thái `loading` có thể bị tắt sớm khi request bị huỷ. Đã sửa lại hoàn chỉnh. | Chạy thử chế độ `npm run api:cham`, gõ `"tieu"` rồi đổi ngay sang `"hoa"`. Trong DevTools Network thấy request `"tieu"` lập tức bị huỷ (status canceled), danh sách hiển thị đúng kết quả `"hoa"`. Viết test unit vitest kiểm tra `signal.aborted` chuyển thành `true` khi đổi props. |
| 2 | Làm thế nào để đồng bộ 2 chiều giữa useSearchParams của React Router 6 và ô tìm kiếm có debounce 500ms mà không bị vòng lặp vô tận? | `src/pages/ProductListPage.jsx`: Dùng state cục bộ `searchInput` cho ô nhập kết hợp `useDebounce(searchInput, 500)`. Khi giá trị debounced thay đổi thì gọi `setSearchParams`. Dùng `useEffect` lắng nghe `urlQ` từ URL để gán lại `searchInput` khi người dùng Back/Forward. | Sửa | Cấu trúc đồng bộ hợp lý, tuy nhiên cần bổ sung điều kiện so sánh `trimmedDebounced !== urlQ.trim()` trước khi gọi `setSearchParams` để tránh push thừa vào lịch sử duyệt web khi URL thay đổi từ Back/Forward. Đồng thời cần reset `page = 1` mỗi khi thay đổi từ khoá hoặc bộ lọc danh mục, trạng thái. | Mở trực tiếp URL `/products?q=truyen&category=comic&status=active&page=2`, ô tìm kiếm hiển thị `"truyen"`, dropdown hiển thị `"comic"`, danh sách và phân trang hiển thị đúng trang 2. Thử bấm Back/Forward trình duyệt, các ô input và danh sách chuyển trang mượt mà không bị lặp request. |
| 3 | Gợi ý cách xử lý trường hợp biên khi URL có tham số page không hợp lệ như page=-3 hoặc page=999 | `src/pages/ProductListPage.jsx`: Kiểm tra số trang khi parse từ URL, nếu nhỏ hơn 1 hoặc NaN thì gán bằng 1. Khi nhận dữ liệu từ API và tính được `totalPages`, nếu `page > totalPages` thì cập nhật lại URL về `totalPages`. | Giữ | Giải pháp xử lý triệt để cả trường hợp người dùng cố tình sửa URL bằng tay thành trang âm, trang chữ hoặc trang vượt quá tổng số trang có sẵn. Giữ nguyên mã gợi ý vì an toàn và tăng độ ổn định của ứng dụng. | Thử truy cập `/products?page=-5`, ứng dụng tự động hiển thị trang 1. Thử truy cập `/products?page=999`, sau khi API trả dữ liệu (tổng 15 trang), URL tự động cập nhật về `/products?page=15` và danh sách hiển thị đúng trang cuối cùng. |

## Ghi chú (không tính điểm)

- Xử lý từ khoá tìm kiếm chỉ có khoảng trắng: Áp dụng `q.trim()`; nếu sau khi trim chuỗi rỗng thì không gắn tham số `q` vào URL và request API, tránh gửi chuỗi khoảng trắng lên server.
- Xử lý số trang trên URL không hợp lệ (`page <= 0`, `NaN`, chuỗi không phải số): Tự động chuẩn hoá về `page = 1` thông qua `isNaN(rawPage) || rawPage < 1 ? 1 : rawPage`.
- Xử lý số trang vượt quá tổng số trang (`page=999`): Sau khi API trả về `total` và tính được `totalPages`, nếu `page > totalPages` thì tự động cập nhật URL và hiển thị về `page = totalPages`.
- Xử lý huỷ request: Hook `useProductSearch` phân biệt lỗi do huỷ bởi AbortController (`axios.isCancel` / `CanceledError`) để bỏ qua, không hiển thị thông báo lỗi giả trên giao diện.
- Chặn gửi form nhiều lần (Double-submit): Nút "Lưu sản phẩm" bị khoá (`disabled`) và hàm `handleSubmit` kiểm tra cờ `submitting` để đảm bảo dù người dùng bấm nhiều lần liên tiếp cũng chỉ gửi duy nhất 1 request POST/PUT lên API.
