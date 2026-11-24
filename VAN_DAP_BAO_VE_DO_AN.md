# CẨM NANG VẤN ĐÁP BẢO VỆ ĐỒ ÁN - DỰ ÁN GAYS STATION (THEO TỪNG MÀN HÌNH GIAO DIỆN)

> **Mục tiêu tài liệu:** Cung cấp câu trả lời kỹ thuật chuẩn xác, trôi chảy cho sinh viên khi đối đáp trực tiếp với Giảng viên chấm đồ án. Tài liệu được biên soạn theo đúng tư duy trực quan: **Giảng viên nhìn vào màn hình nào -> Lật ngay trang giải thích màn hình đó**.

---

## 1. Màn hình Chờ khởi động (Splash Screen)

* **Mục 1 - Nằm trong file JSX nào:**
  * Nằm trong file: `app/index.jsx`.

* **Mục 2 - Các Components sử dụng trên màn hình (Chỉ rõ thẻ nào làm nhiệm vụ gì):**
  * `View`: Làm khung bao toàn màn hình tràn kín diện tích hiển thị (`splashContainer`) với màu nền xanh dương thương hiệu `#128EE8`.
  * `StatusBar`: Cấu hình thanh trạng thái đỉnh máy với `barStyle="light-content"` và `translucent={true}` để nền xanh tràn lên tận mép camera.
  * `Animated.View`: Đóng vai trò lớp bao bọc cụm Logo thương hiệu, tiếp nhận giá trị biến đổi `opacity: fadeAnim` và `transform: [{ scale: scaleAnim }]` để tạo hiệu ứng nảy phóng to và mờ dần xuất hiện.
  * `Image`: Dùng để nạp và hiển thị file ảnh logo gốc hoặc đồ họa thương hiệu từ assets.
  * `ActivityIndicator`: Vòng xoay chuyển động màu trắng (`color="#FFFFFF"`, `size="small"`) báo hiệu hệ thống đang nạp tài nguyên và kiểm tra phiên đăng nhập.
  * `Text`: Hiển thị dòng chữ thương hiệu "GS GAYS STATION", "FITNESS & YOGA CENTER" và chữ thông báo "Đang khởi tạo...".

* **Mục 3 - Thư viện & Hooks sử dụng:**
  * `react` (`useEffect`, `useRef`): `useRef` khởi tạo và giữ tham chiếu ổn định cho 2 biến hiệu ứng `fadeAnim` (từ 0 đến 1) và `scaleAnim` (từ 0.88 đến 1.0); `useEffect` kích hoạt hoạt cảnh và bộ đếm thời gian.
  * `react-native` (`View`, `Image`, `ActivityIndicator`, `Animated`, `StatusBar`, `Platform`, `Text`, `StyleSheet`): Dựng giao diện native và chạy hiệu ứng mượt mà với `useNativeDriver: Platform.OS !== 'web'`.
  * `expo-router` (`router`): Thực hiện chuyển hướng đơn hướng bằng `router.replace('/home')` hoặc `router.replace('/login')` (không lưu lại màn hình chờ trong stack lịch sử).
  * `../context/AppContext` (`useApp`): Lấy 2 biến trạng thái phiên đăng nhập `isLoggedIn` và `currentUser`.

* **Mục 4 - Cách code hoạt động trên màn hình:**
  * Khi mở ứng dụng, `useEffect` chạy đồng thời hoạt cảnh `Animated.parallel`: đẩy độ mờ `fadeAnim` lên 1 trong 800ms và bung độ nảy `scaleAnim` lên 1.0 trong 800ms.
  * Đồng thời kích hoạt bộ hẹn giờ `setTimeout` 1.2 giây (1200ms) để giữ nhận diện thương hiệu. Sau 1.2s, hàm kiểm tra điều kiện:
    * Nếu `isLoggedIn === true` và có `currentUser` hợp lệ -> Điều hướng vào Trang chủ `router.replace('/home')`.
    * Nếu `isLoggedIn === false` (chưa đăng nhập hoặc đã đăng xuất) -> Bắt buộc chuyển sang `router.replace('/login')`.

* **Mục 5 - Kiểm thử (Error Message & Test Case):**
  * *Error Message:* Không có lỗi giao diện (màn hình chuyển hướng tự động theo phiên làm việc ngầm).
  * *Test Case:*
    * **TC01:** Chưa đăng nhập (`isLoggedIn === false`) -> Màn hình chờ hiện 1.2 giây rồi chuyển thẳng về `/login`, tuyệt đối không nhảy vào `/home`.
    * **TC02:** Đã đăng nhập trước đó và F5/mở lại app -> Phiên lưu trữ trong `localStorage` giữ `isLoggedIn === true`, màn hình chờ tự động đưa vào `/home`.

---

## 2. Màn hình Đăng nhập (Login Screen)

* **Mục 1 - Nằm trong file JSX nào:**
  * Nằm trong file: `app/login.jsx`.

* **Mục 2 - Các Components sử dụng trên màn hình (Chỉ rõ thẻ nào làm nhiệm vụ gì):**
  * `View`: Dựng khung nền xanh phía trên, khung thẻ trắng bo tròn chứa form đăng nhập, hàng chứa nút chuyển đổi ngôn ngữ EN/VI và khung viền đỏ hiển thị lỗi.
  * `Text`: Hiển thị tiêu đề "ĐĂNG NHẬP", nhãn hướng dẫn tổng đài CSKH, chữ nút bấm "Đăng nhập" và thông báo lỗi xác thực màu đỏ.
  * `TextInput`: Ô nhập số điện thoại/email tài khoản và ô nhập mật khẩu với thuộc tính `secureTextEntry={!showPassword}`.
  * `TouchableOpacity`: Nút bật/tắt ngôn ngữ EN/VI góc phải, nút icon con mắt ẩn/hiện mật khẩu, nút bấm thực thi "Đăng nhập" và nút liên kết "Đăng ký tài khoản?".
  * `Image`: Hiển thị Logo GS GAYS STATION màu vàng cam nổi bật trên nền xanh đầu trang.
  * `ActivityIndicator`: Vòng xoay nạp dữ liệu khi người dùng vừa nhấn nút Đăng nhập (`isLoading === true`).
  * `Ionicons` (từ `@expo/vector-icons`): Hiển thị icon `eye-outline` / `eye-off-outline`, icon khóa `lock-closed-outline` và icon cảnh báo `alert-circle`.

* **Mục 3 - Thư viện & Hooks sử dụng:**
  * `react` (`useState`): Quản lý giá trị nhập `phone`, `password`, trạng thái ẩn hiện `showPassword`, cờ `isLoading` và chuỗi cảnh báo `errorMessage`.
  * `react-native`: Cung cấp các thẻ giao diện cơ bản và bảng kiểu `StyleSheet.create`.
  * `expo-router` (`router`): Thực hiện chuyển trang sang `/home` khi thành công hoặc sang `/register` khi bấm liên kết đăng ký.
  * `../context/AppContext` (`useApp`): Kết nối hàm `login(phone, password)`, trạng thái ngôn ngữ `currentLang`, `setCurrentLang` và cập nhật `setUserProfile`.

* **Mục 4 - Cách code hoạt động trên màn hình:**
  * Người dùng nhập SĐT/Email và mật khẩu. Khi bấm nút "Đăng nhập", hàm `handleLogin()` kích hoạt:
    * Kiểm tra nếu bỏ trống trường nào -> Cập nhật State `errorMessage` hiển thị cảnh báo đỏ ngay trên form.
    * Nếu đã điền đủ, gọi `login(phone, password)` từ Context để so khớp với danh sách `registeredUsers` trong bộ nhớ.
    * Nếu sai tài khoản hoặc sai mật khẩu: gán `errorMessage` tương ứng và dừng lại.
    * Nếu khớp tài khoản: Bật `isLoading = true`, chuyển sang màn hình Trang chủ bằng `router.replace('/home')`.

* **Mục 5 - Kiểm thử (Error Message & Test Case):**
  * *Error Message:*
    * Khi để trống: *"Vui lòng nhập đầy đủ số điện thoại/email và mật khẩu"* (EN: *"Please enter both phone/email and password"*).
    * Khi tài khoản không tồn tại: *"Tài khoản không tồn tại trong hệ thống. Vui lòng đăng ký!"*.
    * Khi sai mật khẩu: *"Mật khẩu không chính xác. Vui lòng thử lại!"*.
  * *Test Case:*
    * **TC01:** Nhập số điện thoại bất kỳ chưa đăng ký (ví dụ `0999999999`) -> Form báo lỗi viền đỏ "Tài khoản không tồn tại trong hệ thống. Vui lòng đăng ký!".
    * **TC02:** Nhập tài khoản mẫu `0355670212` và mật khẩu `123456` -> Đăng nhập thành công, chuyển mượt mà vào Trang chủ `/home`. Giao diện màn hình tuyệt đối sạch sẽ, không lộ tài khoản test.

---

## 3. Màn hình Đăng ký (Register Screen)

* **Mục 1 - Nằm trong file JSX nào:**
  * Nằm trong file: `app/register.jsx`.

* **Mục 2 - Các Components sử dụng trên màn hình (Chỉ rõ thẻ nào làm nhiệm vụ gì):**
  * `ScrollView`: Cho phép cuộn dọc toàn bộ biểu mẫu đăng ký gồm nhiều trường thông tin dài mà không bị che khuất bàn phím ảo.
  * `View`: Dựng các khối nhập liệu, khung chọn Chi nhánh/Giới tính dạng dropdown và khung thông báo lỗi màu đỏ.
  * `Text`: Hiển thị nhãn trường "Chi nhánh đăng ký", "Tên khách hàng", "Số điện thoại", "Email", "Mật khẩu", "Xác nhận mật khẩu".
  * `TextInput`: Các ô nhập liệu cho họ tên, số điện thoại, email, mật khẩu và mật khẩu xác nhận.
  * `TouchableOpacity`: Nút mở danh sách xổ xuống chọn chi nhánh, nút chọn giới tính (Nam/Nữ/Khác), 2 icon mắt ẩn/hiện ở cả 2 ô mật khẩu, nút bấm "Đăng ký" và nút chuyển về "Đã có tài khoản? Đăng nhập".
  * `Ionicons`: Hiển thị icon mũi tên dropdown `chevron-down`, icon mắt `eye`/`eye-off` và icon cảnh báo.

* **Mục 3 - Thư viện & Hooks sử dụng:**
  * `react` (`useState`): Quản lý các State `name`, `phone`, `email`, `password`, `confirmPassword`, `selectedBranch`, `showBranchDropdown`, `selectedGenderKey`, `showGenderDropdown`, `showPassword`, `showConfirmPassword` và `errorMessage`.
  * `react-native`: Các thành phần giao diện nền tảng di động.
  * `expo-router` (`router`): Chuyển hướng người dùng về màn hình `/login` sau khi đăng ký thành công.
  * `../context/AppContext` (`useApp`): Lấy hàm `registerUser(userData)` để lưu hội viên mới vào Context và `localStorage`.

* **Mục 4 - Cách code hoạt động trên màn hình:**
  * Người dùng điền đầy đủ biểu mẫu và nhấn nút "Đăng ký":
    * Hàm `handleRegister()` kiểm tra tính hợp lệ: họ tên không rỗng, SĐT đủ chuẩn, email hợp lệ, mật khẩu từ 6 ký tự trở lên và khớp với mật khẩu xác nhận.
    * Gọi `registerUser({ fullName, phone, email, password, branch, gender })`. Context kiểm tra trùng lặp SĐT/Email với dữ liệu hiện có.
    * Nếu trùng -> Gán State `errorMessage` hiển thị thông báo lỗi.
    * Nếu hợp lệ -> Tự động sinh mã hội viên ngầm `HV-xxxxxx`, thêm vào danh sách hội viên, lưu vào `localStorage` và điều hướng về `/login`.

* **Mục 5 - Kiểm thử (Error Message & Test Case):**
  * *Error Message:*
    * Khi thiếu thông tin: *"Vui lòng điền đầy đủ các thông tin bắt buộc (*)"*.
    * Khi mật khẩu ngắn: *"Mật khẩu phải có ít nhất 6 ký tự"*.
    * Khi mật khẩu xác nhận lệch: *"Mật khẩu xác nhận không khớp"*.
    * Khi trùng số điện thoại/email: *"Số điện thoại hoặc email này đã được đăng ký trong hệ thống!"*.
  * *Test Case:*
    * **TC01:** Nhập SĐT `0355670212` (đã có trong hệ thống) và bấm Đăng ký -> Hiển thị lỗi đỏ báo trùng số điện thoại.
    * **TC02:** Điền đầy đủ thông tin mới hợp lệ với mật khẩu `123456` -> Đăng ký thành công, tự động chuyển về trang `/login` và có thể dùng tài khoản mới này đăng nhập ngay lập tức.

---

## 4. Màn hình Trang chủ (Home Screen)

* **Mục 1 - Nằm trong file JSX nào:**
  * Nằm trong file: `app/home.jsx`.

* **Mục 2 - Các Components sử dụng trên màn hình (Chỉ rõ thẻ nào làm nhiệm vụ gì):**
  * `SafeAreaView` & `View`: Dựng khung bao an toàn, thanh chọn chi nhánh trên đỉnh, thẻ tóm tắt "Hợp đồng hội viên", dải Pagination Dots, khung chứa 8 ô Tiện ích và thẻ 2 Gói tập nổi bật.
  * `ScrollView` & `Animated.ScrollView`: Cuộn dọc toàn bộ nội dung Trang chủ; cuộn ngang 5 Banner Carousel hỗ trợ kéo chuột mượt mà; cuộn ngang danh sách 8 ô Tiện ích đạt chuẩn 60FPS.
  * `TouchableOpacity` & `ScalePressable`: Các nút tương tác có phản hồi co giãn xúc giác (`scale 0.96` khi chạm) gồm: nút chọn chi nhánh, 8 nút Tiện ích (Lớp cộng đồng, Đặt lịch, Phiếu giảm giá...), nút chuyển tab "Gói Hội Viên / Gói Dịch Vụ", nút "Mua ngay" và 5 nút trên thanh Bottom Navigation Bar.
  * `Text` & `Image`: Hiển thị số buổi đã tập (ví dụ: 9 buổi), ngày hết hạn hợp đồng, giá tiền gói tập và hiển thị ảnh banner phòng tập chất lượng cao.
  * `Modal` & `TextInput`: Hộp thoại Bottom Sheet bật lên từ đáy màn hình để chọn 1 trong 16 chi nhánh câu lạc bộ kèm ô nhập tìm kiếm chi nhánh nhanh.

* **Mục 3 - Thư viện & Hooks sử dụng:**
  * `react` (`useState`, `useRef`, `useMemo`, `useCallback`): Quản lý chỉ số banner hiện tại `currentBannerIndex`, tab gói tập đang chọn `selectedPackageTab`, trạng thái mở Modal chi nhánh `branchModalVisible` và tính toán danh sách chi nhánh tìm kiếm qua `useMemo`.
  * `react-native`: Xử lý kích thước cửa sổ qua `useWindowDimensions`, hỗ trợ kéo lướt chuột bằng `hasMovedRef` và hoạt cảnh `Animated`.
  * `expo-router` (`router`): Điều hướng tức thì sang các màn hình chức năng (`/booking`, `/vouchers`, `/community-classes`, `/search`...).
  * `../context/AppContext` (`useApp`): Lấy `selectedBranch`, `setSelectedBranch`, dữ liệu hợp đồng hội viên `userProfile` và bộ từ điển `t()`.
  * `../components/ScalePressable` & `ScreenTransitionWrapper`: Cung cấp hiệu ứng nảy đàn hồi khi chạm và chuyển cảnh mượt mà 60FPS.

* **Mục 4 - Cách code hoạt động trên màn hình:**
  * Banner Carousel gồm 5 slide (kết hợp ảnh phòng tập và đồ họa khuyến mãi), lắng nghe sự kiện `onScroll` để tính `Math.round(offsetX / bannerWidth)` và đổi chấm chỉ báo Pagination Dot tương ứng.
  * Dải 8 nút Tiện ích sử dụng cơ chế đo tọa độ di chuyển chuột `Math.abs(clientX - startX) > 5px` để phân biệt chính xác giữa hành vi "kéo trượt ngang xem tiếp" và hành vi "click nhẹ để mở màn hình", ngăn chặn tuyệt đối lỗi nhảy trang ngoài ý muốn.
  * Bấm vào thanh chi nhánh trên đỉnh sẽ mở `Modal` Bottom Sheet chọn chi nhánh; khi chọn chi nhánh mới, State `selectedBranch` trong `AppContext` được cập nhật đồng bộ cho toàn bộ ứng dụng.

* **Mục 5 - Kiểm thử (Error Message & Test Case):**
  * *Error Message:* Thông báo khi danh sách tìm kiếm chi nhánh trong Modal không có kết quả: *"Không tìm thấy chi nhánh phù hợp"*.
  * *Test Case:*
    * **TC01:** Dùng chuột kéo lướt ngang khu vực Banner -> Các slide trượt mượt mà, dải 5 chấm chỉ báo phía dưới đổi màu xanh theo slide tương ứng, không bị tràn viền hay vỡ chữ.
    * **TC02:** Bấm vào icon "Lớp cộng đồng" hoặc "Phiếu giảm giá" ở dải Tiện ích -> Nút bấm co nảy nhẹ đàn hồi và chuyển ngay sang màn hình tương ứng không có độ trễ.

---

## 5. Màn hình Tìm kiếm Chi nhánh & Dịch vụ (Search Screen)

* **Mục 1 - Nằm trong file JSX nào:**
  * Nằm trong file: `app/search.jsx`.

* **Mục 2 - Các Components sử dụng trên màn hình (Chỉ rõ thẻ nào làm nhiệm vụ gì):**
  * `View`: Dựng thanh tìm kiếm cố định trên đỉnh máy, thanh lọc tab danh mục và khung hiển thị từng thẻ chi nhánh/dịch vụ.
  * `TextInput`: Ô nhập từ khóa tìm kiếm (tên quận, tên đường, tên chi nhánh hoặc gói tập) kèm icon kính lúp.
  * `TouchableOpacity`: Nút xóa nhanh nội dung tìm kiếm (icon dấu X), các nút bấm tab lọc danh mục và nút gọi điện thoại hotline chi nhánh.
  * `ScrollView`: Cuộn dọc danh sách các kết quả chi nhánh tìm được kèm thông tin địa chỉ và số điện thoại.
  * `Text`: Hiển thị số lượng chi nhánh tìm thấy, tên câu lạc bộ in đậm, địa chỉ chi tiết và số hotline `0889555559`.
  * `Ionicons`: Icon tìm kiếm `search-outline`, icon định vị `location-outline`, icon điện thoại `call-outline` và icon quay lại `arrow-back`.

* **Mục 3 - Thư viện & Hooks sử dụng:**
  * `react` (`useState`, `useMemo`): `searchText` lưu từ khóa người dùng nhập; `useMemo` lọc danh sách 19 chi nhánh theo từ khóa không dấu để tối ưu hiệu năng render 60FPS.
  * `react-native`: Các thành phần hiển thị và tương tác.
  * `expo-router` (`router`): Nút mũi tên quay lại gọi `router.back()` hoặc fallback an toàn về `/home`.
  * `../context/AppContext` (`useApp`): Đồng bộ chế độ Dark/Light Mode và ngôn ngữ hiển thị.

* **Mục 4 - Cách code hoạt động trên màn hình:**
  * Khi người dùng gõ ký tự vào ô `TextInput`, State `searchText` cập nhật.
  * Khối `useMemo` kích hoạt hàm chuẩn hóa tiếng Việt loại bỏ dấu (`normalizeString`) và so khớp với tên chi nhánh, địa chỉ hoặc số điện thoại trong mảng dữ liệu 19 chi nhánh `BRANCHES_DATA`.
  * Giao diện cập nhật danh sách kết quả ngay lập tức; nếu không khớp chi nhánh nào, tự động hiển thị khung minh họa trạng thái trống.

* **Mục 5 - Kiểm thử (Error Message & Test Case):**
  * *Error Message:* Khi từ khóa không khớp với bất kỳ cơ sở nào: *"Không tìm thấy chi nhánh nào phù hợp với từ khóa"* (EN: *"No branches found matching your keyword"*).
  * *Test Case:*
    * **TC01:** Gõ chữ "Quận 12" vào ô tìm kiếm -> Danh sách lập tức lọc ra đúng 3 chi nhánh tại Quận 12 (Tô Ký, Đông Hưng Thuận, Nguyễn Thị Kiểu).
    * **TC02:** Bấm vào icon dấu X bên phải ô nhập -> Ô tìm kiếm được xóa sạch văn bản và danh sách lập tức khôi phục đầy đủ 19 chi nhánh ban đầu.

---

## 6. Màn hình Hợp đồng (Contract Screen)

* **Mục 1 - Nằm trong file JSX nào:**
  * Nằm trong file: `app/contract.jsx`.

* **Mục 2 - Các Components sử dụng trên màn hình (Chỉ rõ thẻ nào làm nhiệm vụ gì):**
  * `SafeAreaView` & `View`: Dựng thanh tiêu đề Header "HỢP ĐỒNG", khung 2 tab phân loại "Hội viên / Dịch vụ" và khung thẻ hợp đồng chính bo góc sang trọng.
  * `TouchableOpacity` & `ScalePressable`: Dùng cho 2 tab chuyển đổi loại hợp đồng, nút "Xem chi tiết", nút "Gia hạn" và 5 nút trên thanh Bottom Bar.
  * `ScrollView`: Cho phép cuộn dọc danh sách các hợp đồng đang sở hữu hoặc lịch sử hợp đồng đã hoàn thành.
  * `Text`: Hiển thị mã hợp đồng (ví dụ `WTKM-05102026-5092`), tên gói tập ("GÓI 1 THÁNG"), ngày kích hoạt, ngày hết hạn và nhãn trạng thái "Đang hoạt động" (màu xanh lá).
  * `Ionicons`: Icon tài liệu `document-text-outline`, icon khiên bảo mật, icon lịch và mũi tên sang phải `chevron-forward`.

* **Mục 3 - Thư viện & Hooks sử dụng:**
  * `react` (`useState`): Quản lý tab hợp đồng đang chọn `activeTab` ('member' hoặc 'service').
  * `react-native`: Các thành phần giao diện gốc và định dạng typography qua `useFonts` (Google Fonts Plus Jakarta Sans).
  * `expo-router` (`router`, `usePathname`): Nhận diện đường dẫn hiện tại để làm sáng icon tab Hợp đồng trên thanh Bottom Navigation.
  * `../context/AppContext` (`useApp`): Truy xuất danh sách hợp đồng hội viên từ `mockDb.contracts`.

* **Mục 4 - Cách code hoạt động trên màn hình:**
  * Màn hình nạp danh sách hợp đồng từ Context. Dựa trên State `activeTab`:
    * Nếu chọn "Hội viên": Hiển thị các gói tập cơ bản (Gym, Yoga, Locker, thời hạn tập luyện).
    * Nếu chọn "Dịch vụ": Hiển thị các hợp đồng huấn luyện viên cá nhân (PT 1:1, số buổi còn lại).
  * Khi bấm vào nút "Xem chi tiết" trên thẻ hợp đồng, hàm gọi `router.push('/contract-detail')` để mở màn hình chi tiết chuyên sâu.

* **Mục 5 - Kiểm thử (Error Message & Test Case):**
  * *Error Message:* Khi tài khoản chưa mua gói nào trong danh mục đã chọn: *"Bạn chưa có hợp đồng nào trong mục này"*.
  * *Test Case:*
    * **TC01:** Bấm chuyển đổi giữa tab "Hội viên" và "Dịch vụ" -> Danh sách hợp đồng chuyển đổi mượt mà tương ứng với từng loại gói.
    * **TC02:** Bấm vào nút "Xem chi tiết" trên thẻ Hợp đồng đang hoạt động -> Màn hình trượt sang phải 260ms mở trang `/contract-detail` với đầy đủ thông tin hội viên.

---

## 7. Màn hình Chi tiết Hợp đồng (Contract Detail Screen)

* **Mục 1 - Nằm trong file JSX nào:**
  * Nằm trong file: `app/contract-detail.jsx`.

* **Mục 2 - Các Components sử dụng trên màn hình (Chỉ rõ thẻ nào làm nhiệm vụ gì):**
  * `View`: Dựng thanh Header có nút Back và nút Gia hạn dạng viên thuốc; khung Thẻ 1 ("Thông tin hội viên") và khung Thẻ 2 ("Thông tin hợp đồng").
  * `Text`: Hiển thị chi tiết từng dòng thông tin: Mã hội viên (`WTDC000197642`), Họ tên (`NGUYỄN NGỌC LIÊN`), Số điện thoại, Tên gói tập, Ngày bắt đầu, Ngày hết hạn, Trạng thái hoạt động, Chi nhánh đăng ký và Số buổi đã tập (9 buổi).
  * `TouchableOpacity`: Nút mũi tên `<` quay lại màn hình trước và nút "Gia hạn" trên thanh tiêu đề.
  * `ScrollView`: Cho phép cuộn dọc êm ái xem toàn bộ các mục điều khoản và quyền lợi của hợp đồng.
  * `Ionicons`: Icon người dùng `person-circle-outline`, icon thẻ hợp đồng `card-outline` và icon kiểm tra `checkmark-circle`.
  * `ScreenTransitionWrapper`: Bọc toàn bộ nội dung với hiệu ứng `slide_from_right` (trượt ngang 220ms).

* **Mục 3 - Thư viện & Hooks sử dụng:**
  * `react` (`useEffect`): Tự động nạp font chữ và đồng bộ giao diện.
  * `react-native`: Các thành phần hiển thị chuẩn native.
  * `expo-router` (`router`): Điều hướng quay lại bằng hàm an toàn `safeBack(router)`.
  * `../context/AppContext` (`useApp`): Đọc thông tin hồ sơ `userProfile` và hợp đồng đang kích hoạt.

* **Mục 4 - Cách code hoạt động trên màn hình:**
  * Khi mở màn hình, component lấy dữ liệu chi tiết của hợp đồng đang hoạt động từ Context.
  * Thẻ 1 hiển thị định danh cá nhân của hội viên đã được mã hóa an toàn.
  * Thẻ 2 hiển thị các mốc thời gian pháp lý của hợp đồng, số tiền thanh toán và trạng thái công nợ (0đ).
  * Bấm nút "Gia hạn" sẽ kích hoạt hàm `handleRenewPress()` điều hướng người dùng tới luồng mua/gia hạn gói tập tại `/order-confirmation`.

* **Mục 5 - Kiểm thử (Error Message & Test Case):**
  * *Error Message:* Nếu mã hợp đồng không hợp lệ trong hệ thống: *"Không tìm thấy thông tin hợp đồng"*.
  * *Test Case:*
    * **TC01:** Kiểm tra thẻ "Thông tin hội viên" -> Hiển thị chuẩn xác Mã hội viên `WTDC000197642` và tên `NGUYỄN NGỌC LIÊN`.
    * **TC02:** Bấm nút `<` trên thanh Header -> Màn hình trượt về bên phải êm ái quay trở lại danh sách hợp đồng mà không bị giật lag.

---

## 8. Màn hình Đặt lịch & Lịch hẹn (Booking Screen)

* **Mục 1 - Nằm trong file JSX nào:**
  * Nằm trong file: `app/booking.jsx`.

* **Mục 2 - Các Components sử dụng trên màn hình (Chỉ rõ thẻ nào làm nhiệm vụ gì):**
  * `View`: Dựng khung 2 tab trượt ("Đặt lịch" / "Lịch hẹn"), các hàng chọn Chi nhánh, Ngày tập, Giờ tập, Huấn luyện viên và khung thẻ lịch hẹn đã tạo.
  * `Animated.View`: Thanh trượt hình viên thuốc màu trắng (`tabSlideAnim`) tự động trượt ngang với thời gian 200ms giữa 2 tab Đặt lịch và Lịch hẹn.
  * `TouchableOpacity` & `ScalePressable`: Dùng cho 2 tab chuyển đổi, các ô chọn ngày/giờ, nút xác nhận "ĐẶT LỊCH NGAY" và nút "Hủy lịch hẹn".
  * `ScrollView`: Cuộn dọc nội dung biểu mẫu chọn lịch và danh sách các lịch hẹn đã đặt.
  * `Text`: Hiển thị nhãn lựa chọn, giờ tập (ví dụ: 18:00 - 19:00), tên HLV phụ trách và trạng thái lịch hẹn ("Đã xác nhận").
  * `Modal` & `TouchableWithoutFeedback`: Hiển thị Bottom Sheet chọn chi nhánh hoặc chọn năm với thao tác chạm vùng ngoài để đóng.
  * `Ionicons`: Icon cuốn lịch `calendar-outline`, icon đồng hồ `time-outline`, icon phòng tập `fitness-outline` và icon mũi tên đóng mở.

* **Mục 3 - Thư viện & Hooks sử dụng:**
  * `react` (`useState`, `useRef`, `useEffect`): Quản lý tab đang chọn `activeTab`, trạng thái trượt viên thuốc `tabSlideAnim`, ngày được chọn `selectedDate`, khung giờ chọn `selectedTimeSlot` và danh sách lịch hẹn `appointmentsList`.
  * `react-native`: Sử dụng `Animated.timing` với đường cong gia tốc `Easing.out(Easing.cubic)` cho chuyển động trượt tab mượt mà.
  * `expo-router` (`router`): Điều hướng quay về bằng `safeBack(router)`.
  * `../context/AppContext` (`useApp`): Lưu trữ lịch hẹn mới vào cơ sở dữ liệu `mockDb.appointments`.

* **Mục 4 - Cách code hoạt động trên màn hình:**
  * Khi người dùng bấm chuyển tab, hàm kích hoạt `Animated.timing(tabSlideAnim, { toValue: targetX, duration: 200 })` giúp thanh trượt lướt sang vị trí tab mới mà không render lại toàn bộ màn hình.
  * Ở tab "Đặt lịch": Người dùng chọn Chi nhánh -> chọn Ngày tập -> chọn Khung giờ còn trống -> bấm "ĐẶT LỊCH NGAY":
    * Hàm kiểm tra tính hợp lệ, thêm 1 bản ghi mới vào danh sách `appointmentsList`.
    * Tự động chuyển người dùng sang tab "Lịch hẹn" để xem ngay lịch vừa đặt thành công.

* **Mục 5 - Kiểm thử (Error Message & Test Case):**
  * *Error Message:*
    * Khi chưa chọn giờ tập mà bấm đặt: *"Vui lòng chọn khung giờ tập luyện hợp lệ"*.
    * Khi khung giờ đã có người đặt trước: *"Khung giờ này đã kín lịch. Vui lòng chọn giờ khác!"*.
  * *Test Case:*
    * **TC01:** Bấm qua lại giữa 2 tab "Đặt lịch" và "Lịch hẹn" -> Thanh trượt viên thuốc chạy êm ái trong 200ms, nội dung bên dưới hoán đổi chuẩn xác.
    * **TC02:** Chọn khung giờ 18:00 và bấm "ĐẶT LỊCH NGAY" -> Lịch hẹn mới xuất hiện ngay trên danh sách Lịch hẹn với trạng thái "Đã xác nhận".

---

## 9. Màn hình Lớp cộng đồng (Community Classes Screen)

* **Mục 1 - Nằm trong file JSX nào:**
  * Nằm trong file: `app/community-classes.jsx`.

* **Mục 2 - Các Components sử dụng trên màn hình (Chỉ rõ thẻ nào làm nhiệm vụ gì):**
  * `View`: Dựng thanh Header với nút Back và icon danh sách lớp đã đăng ký góc phải; khung hiển thị thông tin hợp đồng đang hoạt động; thanh tìm kiếm lớp học và các thẻ lớp học cộng đồng (Yoga, Zumba, Body Combat...).
  * `TextInput`: Ô tìm kiếm tên lớp học hoặc tên huấn luyện viên.
  * `TouchableOpacity`: Nút quay lại, nút mở nhanh màn hình Lớp đã tham gia, nút chọn ngày trong tuần và nút bấm "Đăng ký" / "Đã đăng ký" / "Đã đầy" trên từng thẻ lớp.
  * `ScrollView`: Cho phép cuộn dọc danh sách các lớp học diễn ra trong ngày.
  * `Text`: Hiển thị tên lớp học, giờ học (ví dụ: `08:30 - 09:30`), tên huấn luyện viên ("HLV: Lê Hoàng Nam"), phòng tập ("Studio 1"), sĩ số học viên (ví dụ: `18/20`) và thông tin hợp đồng "Còn 11 ngày".
  * `Banner Thông báo lỗi nội bộ (View + Text màu đỏ #EF4444)`: Thông báo lỗi dạng Toast gắn cố định bên trong khung app (tuyệt đối không dùng popup trình duyệt).
  * `Ionicons`: Icon ngọn lửa `flame`, icon người hướng dẫn `person-outline`, icon đồng hồ `time-outline` và icon dấu tích `checkmark`.

* **Mục 3 - Thư viện & Hooks sử dụng:**
  * `react` (`useState`, `useMemo`, `useEffect`, `useCallback`): Quản lý từ khóa tìm kiếm `searchTerm`, danh sách lớp học `classesList`, ngày trong tuần được chọn và thông báo lỗi tạm thời `errorMessage`.
  * `react-native`: Định dạng giao diện với thuộc tính `userSelect: 'none'` giúp thao tác click chuột trên web không bị bôi xanh thẻ.
  * `expo-router` (`router`): Điều hướng sang `/joined-classes` khi bấm vào icon trên header hoặc sau khi đăng ký.
  * `../context/AppContext` (`useApp`): Đồng bộ danh sách lớp đã đăng ký vào `localStorage` qua khóa `gs_gym_joined_classes`.

* **Mục 4 - Cách code hoạt động trên màn hình:**
  * Màn hình nạp danh sách các lớp học Yoga, Zumba, HIIT, Body Combat.
  * Khi bấm vào nút của một lớp:
    * Nếu lớp ở trạng thái **Đã đầy** (sĩ số `20/20` như lớp Zumba): Kích hoạt Banner thông báo lỗi màu đỏ `#EF4444` xuất hiện trong 2.5 giây cảnh báo lớp đã kín chỗ.
    * Nếu lớp còn chỗ: Hàm xử lý tăng sĩ số lên +1, đổi trạng thái nút thành "Đã đăng ký" với dấu tích xanh, đồng thời ghi đè dữ liệu vào `localStorage` để màn hình Lớp đã tham gia tự động cập nhật.

* **Mục 5 - Kiểm thử (Error Message & Test Case):**
  * *Error Message:*
    * Khi bấm đăng ký lớp đã kín chỗ: *"Lớp học đã đủ số lượng học viên (20/20), không thể đăng ký thêm!"*.
    * Khi tìm kiếm không khớp: *"Không tìm thấy lớp học phù hợp"* (EN: *"No matching classes found"*).
  * *Test Case:*
    * **TC01:** Bấm vào nút "Đã đầy" ở lớp Zumba -> Banner màu đỏ `#EF4444` lập tức hiện lên báo lỗi kín chỗ, không làm thay đổi sĩ số và không văng ứng dụng.
    * **TC02:** Bấm nút "Đăng ký" ở lớp Core & Stretching -> Nút chuyển thành "Đã đăng ký", sĩ số tăng 1 và lớp này xuất hiện ngay trong màn hình `/joined-classes`.

---

## 10. Màn hình Lớp đã tham gia & Lịch sử lớp (Joined Classes Screen)

* **Mục 1 - Nằm trong file JSX nào:**
  * Nằm trong file: `app/joined-classes.jsx`.

* **Mục 2 - Các Components sử dụng trên màn hình (Chỉ rõ thẻ nào làm nhiệm vụ gì):**
  * `View`: Dựng thanh Header có nút Back và nút khám phá thêm lớp mới; khung 2 tab "Sắp diễn ra" / "Lịch sử"; khung thẻ lớp học có viền bo góc 16px.
  * `TouchableOpacity`: Nút chuyển đổi giữa 2 tab chế độ xem, nút "Hủy lớp" màu đỏ nhạt trên từng thẻ lớp sắp học và nút quay lại.
  * `ScrollView`: Cuộn dọc danh sách các lớp học đã đăng ký hoặc danh sách các lớp trong quá khứ đã hoàn thành.
  * `TextInput`: Ô lọc nhanh các lớp đã tham gia theo tên bài tập hoặc huấn luyện viên.
  * `Text`: Hiển thị tên lớp, tag trạng thái "Đã đăng ký" (xanh lá) hoặc "Đã hoàn thành" (xám), thời gian học, tên HLV và phòng Studio.
  * `Ionicons`: Icon lớp học `barbell-outline`, icon lịch `calendar-outline`, icon xóa `trash-outline` và icon mũi tên quay lại.

* **Mục 3 - Thư viện & Hooks sử dụng:**
  * `react` (`useState`, `useMemo`, `useEffect`): Quản lý tab đang chọn `activeTab` ('upcoming' hoặc 'history'), danh sách lớp nạp từ bộ nhớ `joinedClasses` và từ khóa lọc.
  * `react-native`: Các thành phần hiển thị danh sách linh hoạt.
  * `expo-router` (`router`): Chuyển hướng quay lại hoặc điều hướng tắt sang `/community-classes`.
  * `../context/AppContext` (`useApp`): Đọc và ghi đè danh sách lớp đồng bộ với `localStorage` qua khóa `STORAGE_JOINED_CLASSES`.

* **Mục 4 - Cách code hoạt động trên màn hình:**
  * Khi mở màn hình, `useEffect` nạp dữ liệu từ `localStorage`.
  * Ở tab "Sắp diễn ra": Hiển thị các lớp người dùng vừa đăng ký thành công. Khi bấm nút "Hủy lớp":
    * Hệ thống xác nhận và xóa lớp đó khỏi danh sách lưu trữ.
    * Dữ liệu đồng bộ ngược lại sang màn hình `/community-classes` (lớp đó sẽ được mở lại nút "Đăng ký" và giảm sĩ số -1).
  * Ở tab "Lịch sử": Hiển thị 3 lớp học trong quá khứ đã tham gia thành công kèm tag "Đã hoàn thành".

* **Mục 5 - Kiểm thử (Error Message & Test Case):**
  * *Error Message:* Khi danh sách trống hoặc từ khóa tìm kiếm không khớp: *"Không tìm thấy lớp học phù hợp"* hoặc *"Chưa có lớp học nào đã tham gia"*.
  * *Test Case:*
    * **TC01:** Bấm chuyển sang tab "Lịch sử" -> Hiển thị đúng 3 lớp học đã hoàn thành trong quá khứ kèm nhãn tag xám "Đã hoàn thành".
    * **TC02:** Tại tab "Sắp diễn ra", bấm nút "Hủy lớp" ở một lớp học -> Lớp học biến mất khỏi danh sách và dữ liệu được đồng bộ ngay lập tức.

---

## 11. Màn hình Mã giảm giá & Phiếu ưu đãi (Vouchers Screen)

* **Mục 1 - Nằm trong file JSX nào:**
  * Nằm trong file: `app/vouchers.jsx`.

* **Mục 2 - Các Components sử dụng trên màn hình (Chỉ rõ thẻ nào làm nhiệm vụ gì):**
  * `View`: Dựng thanh Header "Phiếu giảm giá", khung chứa từng thẻ voucher dạng vé coupon (có vết khuyết răng cưa cách điệu), khung tag giá trị giảm giá và thanh thông báo áp dụng voucher thành công.
  * `TouchableOpacity`: Nút bấm "Dùng ngay" trên từng thẻ voucher và nút quay lại trang trước.
  * `ScrollView`: Cho phép cuộn dọc danh sách các mã ưu đãi đang phát hành.
  * `Text`: Hiển thị mã voucher (ví dụ: `GS50K`, `GS3PLUS1`, `GSPT200K`), số tiền giảm giá (ví dụ: "Giảm 50.000đ"), điều kiện áp dụng và hạn sử dụng ("HSD: 30/11/2026").
  * `Ionicons`: Icon vé coupon `ticket-outline`, icon đồng hồ hạn dùng `time-outline` và icon dấu tích xác nhận.

* **Mục 3 - Thư viện & Hooks sử dụng:**
  * `react` (`useState`): Quản lý mã voucher đang được kích hoạt `selectedVoucherCode` và trạng thái Banner thông báo.
  * `react-native`: Cung cấp các thẻ dựng giao diện chuẩn responsive.
  * `expo-router` (`router`): Điều hướng sang màn hình thanh toán `/order-confirmation` hoặc quay lại.
  * `../context/AppContext` (`useApp`): Sử dụng `selectedVoucher`, `setSelectedVoucher` để lưu voucher được chọn vào Context toàn cục và `localStorage`.

* **Mục 4 - Cách code hoạt động trên màn hình:**
  * Màn hình hiển thị danh sách 3 mã voucher thực tế:
    * `GS50K`: Giảm trực tiếp 50.000đ cho mọi Gói Hội Viên từ 1 tháng.
    * `GS3PLUS1`: Tặng thêm 1 tháng khi mua gói 3 tháng.
    * `GSPT200K`: Giảm 200.000đ cho Gói Dịch Vụ Huấn luyện viên cá nhân PT.
  * Khi người dùng bấm nút "Dùng ngay" tại mã `GS50K`:
    * Hàm gọi `setSelectedVoucher(voucher)` lưu đối tượng voucher vào Context toàn cục.
    * Hiển thị thông báo nội bộ xác nhận đã chọn mã.
    * Khi người dùng tiến hành mua gói tập, màn hình Xác nhận đơn hàng sẽ tự động nhận diện mã này để trừ tiền.

* **Mục 5 - Kiểm thử (Error Message & Test Case):**
  * *Error Message:* Khi kho ưu đãi rỗng: *"Không có voucher nào khả dụng"*.
  * *Test Case:*
    * **TC01:** Bấm "Dùng ngay" tại voucher `GS50K` -> Nút đổi trạng thái, mã được lưu vào Context toàn cục.
    * **TC02:** Sau khi bấm dùng mã `GS50K`, mở màn hình Mua gói tập 1 tháng (320.000đ) -> Màn hình Xác nhận đơn hàng tự động điền mã `GS50K`, tính giảm giá `-50.000đ` và số tiền cần thanh toán hiển thị đúng `270.000đ`.

---

## 12. Màn hình Xác nhận đơn hàng & Thanh toán (Order Confirmation Screen)

* **Mục 1 - Nằm trong file JSX nào:**
  * Nằm trong file: `app/order-confirmation.jsx` (kết nối chi tiết từ `app/package-detail.jsx`).

* **Mục 2 - Các Components sử dụng trên màn hình (Chỉ rõ thẻ nào làm nhiệm vụ gì):**
  * `View`: Dựng thanh Header, khung tóm tắt thông tin gói tập đang mua, khung chọn mã giảm giá, khung tổng hợp hóa đơn (Tạm tính, Giảm giá, Cần thanh toán) và thanh nút bấm cố định dưới đáy màn hình.
  * `TouchableOpacity`: Nút mở Bottom Sheet chọn mã giảm giá, nút radio chọn phương thức thanh toán (Chuyển khoản / Tiền mặt) và nút bấm lớn "XÁC NHẬN THANH TOÁN".
  * `ScrollView`: Cho phép cuộn dọc kiểm tra toàn bộ chi tiết hợp đồng và điều khoản dịch vụ trước khi trả tiền.
  * `Modal` & `TouchableWithoutFeedback`: Bottom Sheet hiển thị danh sách các mã giảm giá khả dụng kèm lựa chọn "Không áp dụng mã khuyến mãi".
  * `Text`: Hiển thị số tiền tạm tính `320.000đ`, số tiền giảm trừ `-50.000đ` (màu xanh lá) và số tiền cuối cùng cần thanh toán `270.000đ` in đậm nổi bật.
  * `Ionicons`: Icon kim cương `diamond-outline`, icon thẻ ngân hàng, icon tiền mặt và dấu tích chọn màu xanh.

* **Mục 3 - Thư viện & Hooks sử dụng:**
  * `react` (`useState`, `useMemo`, `useEffect`): Quản lý voucher áp dụng `appliedVoucher`, trạng thái mở Modal `voucherModalVisible`, thông báo lỗi điều kiện áp dụng `voucherErrorMsg` và tính toán số tiền thanh toán thực tế.
  * `react-native`: Xử lý giao diện và bố cục linh hoạt.
  * `expo-router` (`router`, `useLocalSearchParams`): Nhận tham số gói tập truyền sang từ trang trước (tên gói, giá niêm yết).
  * `../context/AppContext` (`useApp`): Đọc `selectedVoucher` mặc định từ Context và cập nhật hợp đồng mới sau khi thanh toán.

* **Mục 4 - Cách code hoạt động trên màn hình:**
  * Màn hình tự động liên kết với `selectedVoucher` trong Context:
    * Nếu có mã `GS50K`: Tự động tính toán `finalAmount = originalPrice - 50000`.
  * Khi người dùng bấm vào ô "Chọn mã giảm giá", `Modal` Bottom Sheet mở ra:
    * Nếu người dùng chọn mã không hợp lệ với gói hiện tại (ví dụ: chọn mã `GSPT200K` của gói PT trong khi đang mua gói Hội Viên): Màn hình xuất hiện thông báo lỗi chữ đỏ cảnh báo mã không thỏa mãn điều kiện.
    * Nếu bấm "Không áp dụng mã khuyến mãi": `appliedVoucher` chuyển về `null`, số tiền giảm giá thành `0đ` và số tiền thanh toán quay về `320.000đ`.
  * Bấm "XÁC NHẬN THANH TOÁN": Tạo hợp đồng mới, cập nhật vào Context và chuyển về Trang chủ.

* **Mục 5 - Kiểm thử (Error Message & Test Case):**
  * *Error Message:* Khi chọn mã voucher không đúng chủng loại gói: *"Mã giảm giá này chỉ áp dụng cho [tên gói tương ứng]!"* (chữ đỏ nội bộ trong app).
  * *Test Case:*
    * **TC01:** Mua Gói 1 tháng (320.000đ) khi đã kích hoạt mã `GS50K` -> Tiền giảm giá hiển thị `-50.000đ`, tổng tiền thanh toán hiển thị đúng `270.000đ`.
    * **TC02:** Mở Modal voucher và bấm "Không áp dụng mã khuyến mãi" -> Tiền giảm giá quay về `0đ` và Cần thanh toán lập tức cập nhật lại thành `320.000đ`.

---

## 13. Màn hình Lịch sử gia hạn (Renewal History Screen)

* **Mục 1 - Nằm trong file JSX nào:**
  * Nằm trong file: `app/renewal-history.jsx`.

* **Mục 2 - Các Components sử dụng trên màn hình (Chỉ rõ thẻ nào làm nhiệm vụ gì):**
  * `SafeAreaView` & `View`: Dựng thanh Header chuẩn an toàn, thanh bộ lọc phân loại theo ngày tháng và khung hiển thị các thẻ lịch sử gia hạn.
  * `TouchableOpacity`: Nút quay lại, nút mở hộp thoại chọn khoảng thời gian, nút chuyển đổi lọc "Hợp đồng còn nợ" và nút bấm xem "Chi tiết công nợ".
  * `ScrollView`: Cuộn dọc danh sách các đợt gia hạn gói tập trong quá khứ kèm mã giao dịch.
  * `Modal`: Hộp thoại Wheel Picker cuộn chọn ngày/tháng/năm tùy chỉnh.
  * `Text`: Hiển thị số tiền gia hạn (ví dụ: `320.000đ`), ngày giao dịch, gói tập được gia hạn và nhãn trạng thái thanh toán.
  * `Ionicons` & `MaterialCommunityIcons`: Icon lịch sử giao dịch, icon ví tiền và icon lọc dữ liệu.

* **Mục 3 - Thư viện & Hooks sử dụng:**
  * `react` (`useState`, `useRef`, `useEffect`): Quản lý bộ lọc thời gian, trạng thái mở Modal `showDateModal` và danh sách hợp đồng lọc được.
  * `react-native`: Quản lý cuộn dọc và cuộn chọn ngày qua các thẻ `ScrollView`.
  * `expo-router` (`router`): Điều hướng sang màn hình `/debt-detail` khi người dùng bấm vào mục xem công nợ.
  * `../context/AppContext` (`useApp`): Truy xuất lịch sử thanh toán từ cơ sở dữ liệu `mockDb`.

* **Mục 4 - Cách code hoạt động trên màn hình:**
  * Màn hình nạp toàn bộ các giao dịch gia hạn hợp đồng của hội viên từ trước đến nay.
  * Người dùng có thể lọc theo: "Tất cả", "Tháng này" hoặc chọn khoảng ngày cụ thể qua Modal.
  * Nếu hợp đồng có số tiền công nợ chưa trả hết, thẻ hợp đồng sẽ hiển thị tag cảnh báo màu cam và nút "Chi tiết công nợ". Khi bấm vào nút này, hệ thống gọi `router.push('/debt-detail')`.

* **Mục 5 - Kiểm thử (Error Message & Test Case):**
  * *Error Message:* Khi khoảng thời gian chọn không có giao dịch nào: *"Không có lịch sử gia hạn nào trong khoảng thời gian này"*.
  * *Test Case:*
    * **TC01:** Chọn xem lịch sử tháng 10/2026 -> Hiển thị đúng đợt gia hạn Gói 1 tháng ngày 05/10/2026 với số tiền `320.000đ`.
    * **TC02:** Bấm vào liên kết "Chi tiết công nợ" trên thẻ -> Ứng dụng chuyển tiếp mượt mà sang màn hình Chi tiết công nợ `/debt-detail`.

---

## 14. Màn hình Chi tiết công nợ (Debt Detail Screen)

* **Mục 1 - Nằm trong file JSX nào:**
  * Nằm trong file: `app/debt-detail.jsx`.

* **Mục 2 - Các Components sử dụng trên màn hình (Chỉ rõ thẻ nào làm nhiệm vụ gì):**
  * `SafeAreaView` & `View`: Dựng thanh Header có nút quay lại `<` và tiêu đề "Chi tiết công nợ"; khung Khối 1 ("Thẻ tóm tắt hợp đồng") và khung Khối 2 ("Chi tiết các đợt thanh toán").
  * `TouchableOpacity`: Nút đóng/mở thu gọn hoặc mở rộng thông tin tóm tắt hợp đồng (toggle accordion qua icon mũi tên ⌄/^) và nút quay lại.
  * `ScrollView`: Cuộn dọc xem danh sách chi tiết các đợt đóng tiền, số tiền còn nợ và ngày hẹn thanh toán tiếp theo.
  * `Text`: Hiển thị tên gói tập, mã hợp đồng in hoa màu xanh dương, tổng số tiền cần thanh toán, số tiền đã trả và số dư nợ còn lại (0đ).
  * `Ionicons`: Icon mũi tên điều hướng, icon hóa đơn `receipt-outline` và icon kiểm tra trạng thái thanh toán.

* **Mục 3 - Thư viện & Hooks sử dụng:**
  * `react` (`useState`): Quản lý cờ đóng/mở thẻ tóm tắt `isExpanded` (mặc định là `false` để giao diện gọn gàng).
  * `react-native`: Nạp phông chữ Plus Jakarta Sans và cấu hình bảng kiểu responsive.
  * `expo-router` (`router`): Điều hướng quay lại màn hình trước bằng kiểm tra `router.canGoBack() ? router.back() : router.push('/renewal-history')`.
  * `../context/AppContext` (`useApp`): Kết nối bộ từ điển song ngữ `t()` và màu sắc giao diện sáng/tối.

* **Mục 4 - Cách code hoạt động trên màn hình:**
  * Khi mở màn hình, thẻ tóm tắt hiển thị tên gói, mã hợp đồng và chi nhánh.
  * Người dùng bấm vào thẻ tóm tắt: State `isExpanded` đảo chiều (`!isExpanded`), thẻ bung ra hiển thị 2 cột chi tiết: "Tổng thanh toán" và "Đã thanh toán".
  * Danh sách bên dưới hiển thị lịch sử từng lần nộp tiền, hình thức trả (chuyển khoản/tiền mặt) và xác nhận không còn công nợ quá hạn.

* **Mục 5 - Kiểm thử (Error Message & Test Case):**
  * *Error Message:* Nếu hợp đồng không có dữ liệu nợ: *"Hợp đồng đã hoàn tất thanh toán, không có công nợ tồn đọng"*.
  * *Test Case:*
    * **TC01:** Bấm vào thẻ tóm tắt hợp đồng -> Thẻ mở rộng mượt mà hiển thị đầy đủ 2 cột Tổng thanh toán và Đã thanh toán; bấm lần nữa thì thu gọn lại.
    * **TC02:** Bấm nút mũi tên `<` góc trên bên trái -> Ứng dụng điều hướng an toàn trở về màn hình Lịch sử gia hạn.

---

## 15. Màn hình Lịch sử vào phòng (Checkin History Screen)

* **Mục 1 - Nằm trong file JSX nào:**
  * Nằm trong file: `app/checkin-history.jsx`.

* **Mục 2 - Các Components sử dụng trên màn hình (Chỉ rõ thẻ nào làm nhiệm vụ gì):**
  * `SafeAreaView` & `View`: Dựng thanh Header "Lịch sử vào phòng", thẻ thống kê tổng số lượt check-in trong tháng và khung từng thẻ lượt vào phòng tập.
  * `TouchableOpacity`: Nút quay lại và nút chọn chuyển đổi qua lại giữa các tháng (tháng 10/2026, tháng 09/2026...).
  * `ScrollView`: Cho phép cuộn dọc danh sách các lượt quét mã vào phòng tập.
  * `Text`: Hiển thị ngày giờ check-in chính xác (ví dụ: `22/10/2026 19:33`), tên chi nhánh ("Gays Station 342 Tô Ký") và gói tập sử dụng ("GÓI 1 THÁNG").
  * `Ionicons`: Icon cửa vào `enter-outline`, icon đồng hồ `time-outline` và icon mũi tên chuyển tháng.

* **Mục 3 - Thư viện & Hooks sử dụng:**
  * `react` (`useState`, `useMemo`): `selectedMonth` lưu tháng đang xem; `useMemo` lấy danh sách lượt check-in từ cơ sở dữ liệu `CHECKIN_DATABASE`.
  * `react-native`: Các thành phần hiển thị danh sách.
  * `expo-router` (`router`): Điều hướng an toàn về trang trước.
  * `../context/AppContext` (`useApp`): Đồng bộ chế độ hiển thị sáng/tối và ngôn ngữ.

* **Mục 4 - Cách code hoạt động trên màn hình:**
  * Cơ sở dữ liệu chứa danh sách 6 lượt check-in thực tế trong tháng 10/2026 được sắp xếp thời gian từ mới nhất đến cũ nhất (ngày 22/10, 14/10, 13/10, 12/10, 05/10).
  * Khi người dùng bấm chuyển tháng: State `selectedMonth` thay đổi, hệ thống tự động tính lại tổng số lượt check-in và render danh sách tương ứng.
  * Nếu tháng đó chưa đi tập buổi nào, tự động hiển thị hình minh họa trạng thái trống.

* **Mục 5 - Kiểm thử (Error Message & Test Case):**
  * *Error Message:* Khi tháng được chọn không có lượt tập nào: *"Chưa có dữ liệu check-in trong tháng này"*.
  * *Test Case:*
    * **TC01:** Xem tháng 10/2026 -> Hiển thị đúng 6 thẻ check-in và thẻ thống kê ghi nhận "Tổng số lượt check-in: 6".
    * **TC02:** Bấm chuyển lùi sang tháng trước không có dữ liệu -> Màn hình hiển thị trạng thái trống và thống kê về 0 lượt.

---

## 16. Màn hình Lịch sử dịch vụ (Service History Screen)

* **Mục 1 - Nằm trong file JSX nào:**
  * Nằm trong file: `app/service-history.jsx`.

* **Mục 2 - Các Components sử dụng trên màn hình (Chỉ rõ thẻ nào làm nhiệm vụ gì):**
  * `SafeAreaView` & `View`: Dựng thanh Header, hộp thống kê "Tổng số lượt checkin dịch vụ" và các thẻ buổi tập cùng Huấn luyện viên cá nhân (PT).
  * `TouchableOpacity`: Nút bấm chuyển tháng trước / tháng sau và nút quay lại trang trước.
  * `ScrollView`: Cuộn dọc danh sách các buổi tập PT đã hoàn thành.
  * `Text`: Hiển thị ngày giờ tập (ví dụ: `21/10/2026 18:30`), tên gói dịch vụ ("GÓI PT 12 BUỔI"), tên huấn luyện viên ("HLV: Lê Hoàng Nam") và tiến độ buổi tập ("Buổi 3/12").
  * `Ionicons`: Icon tạ tập `fitness-outline`, icon người hướng dẫn `person-circle-outline` và icon lịch hẹn.
  * `ScreenTransitionWrapper`: Bọc toàn bộ màn hình tạo hiệu ứng trượt 60FPS mượt mà.

* **Mục 3 - Thư viện & Hooks sử dụng:**
  * `react` (`useState`, `useMemo`): Quản lý tháng được chọn và lọc dữ liệu từ `SERVICE_CHECKIN_DATABASE`.
  * `react-native`: Nạp bộ font Plus Jakarta Sans và dựng giao diện responsive.
  * `expo-router` (`router`): Thực hiện quay về trang trước.
  * `../context/AppContext` (`useApp`): Kết nối trạng thái giao diện và dịch thuật.

* **Mục 4 - Cách code hoạt động trên màn hình:**
  * Dữ liệu tháng 10/2026 ghi nhận 3 buổi tập PT hoàn thành: Buổi 3/12 (21/10), Buổi 2/12 (16/10) và Buổi 1/12 (09/10).
  * Header thống kê tự động tính độ dài danh sách để hiển thị "Tổng số lượt checkin: 3".
  * Khi bấm chuyển sang tháng 09/2026: Dữ liệu là mảng rỗng `[]`, biến đếm chuyển thành 0 và giao diện hiển thị thông báo "Chưa có checkin nào!".

* **Mục 5 - Kiểm thử (Error Message & Test Case):**
  * *Error Message:* Khi tháng chọn không có buổi tập dịch vụ: *"Chưa có checkin nào!"* (EN: *"No check-ins yet!"*).
  * *Test Case:*
    * **TC01:** Mở tháng 10/2026 -> Hiển thị đúng 3 lượt check-in PT kèm thông tin HLV Lê Hoàng Nam và số buổi tương ứng (1/12, 2/12, 3/12).
    * **TC02:** Bấm lùi sang tháng 09/2026 -> Thống kê cập nhật về 0 và xuất hiện thông báo "Chưa có checkin nào!".

---

## 17. Màn hình Tập luyện (Workout Screen)

* **Mục 1 - Nằm trong file JSX nào:**
  * Nằm trong file: `app/workout.jsx` (Tab thứ 3 trên thanh Bottom Navigation Bar).

* **Mục 2 - Các Components sử dụng trên màn hình (Chỉ rõ thẻ nào làm nhiệm vụ gì):**
  * `SafeAreaView` & `View`: Dựng thanh Header "TẬP LUYỆN", lưới lịch tháng 7 cột (Thứ 2 đến Chủ nhật), các ô ngày tập và 5 nút Bottom Bar.
  * `ScrollView`: Cuộn dọc toàn trang xem lịch tháng và danh sách 9 buổi tập chi tiết bên dưới.
  * `TouchableOpacity` & `ScalePressable`: Dùng cho các nút chuyển tháng, các ngày trên lịch, nút xem chi tiết từng buổi và 5 nút trên Bottom Bar.
  * `Text`: Hiển thị các thứ trong tuần (T2, T3, T4, T5, T6, T7, CN), số ngày trong tháng, thống kê "Tổng số buổi: 9", "Tổng thời gian: 450 phút" và chi tiết ngày giờ tập.
  * `Ionicons`: Icon lịch `calendar`, icon ngọn lửa tiêu hao calo `flame-outline` và icon đồng hồ bấm giờ `stopwatch-outline`.

* **Mục 3 - Thư viện & Hooks sử dụng:**
  * `react` (`useState`, `useEffect`): Quản lý tháng/năm đang xem trên lịch và ngày đang được chọn highlight.
  * `react-native`: Dựng lưới ma trận Calendar bằng các thẻ `View` linh hoạt.
  * `expo-router` (`router`, `usePathname`): Đồng bộ trạng thái active của tab Tập luyện trên thanh Bottom Navigation.
  * `../context/AppContext` (`useApp`): Kết nối dữ liệu lịch sử tập luyện của hội viên.

* **Mục 4 - Cách code hoạt động trên màn hình:**
  * Màn hình tính toán ma trận lịch tháng 10/2026:
    * Mảng `OCT_2026_WORKED_DAYS = [5, 12, 13, 14, 22, 24, 29]` chứa 7 ngày có đi tập.
    * Khi render lưới lịch, code so khớp: nếu ngày đó nằm trong mảng `OCT_2026_WORKED_DAYS`, ô tròn của ngày sẽ được tô màu xanh dương đậm `#0088FF` với chữ số màu trắng nổi bật.
  * Khu vực bên dưới liệt kê toàn bộ 9 buổi tập cụ thể với mốc giờ check-in tại chi nhánh Tô Ký Quận 12.

* **Mục 5 - Kiểm thử (Error Message & Test Case):**
  * *Error Message:* Khi ngày được chọn không có dữ liệu buổi tập: *"Không có dữ liệu tập luyện cho ngày này"*.
  * *Test Case:*
    * **TC01:** Quan sát lưới lịch tháng 10/2026 -> Đúng 7 ngày (5, 12, 13, 14, 22, 24, 29) được tô màu xanh tròn nổi bật.
    * **TC02:** Bấm vào tab "Tập luyện" từ trang khác -> Màn hình chuyển đổi bằng hiệu ứng Fade 180ms êm dịu, thanh Bottom Bar giữ nguyên vị trí.

---

## 18. Màn hình Thông báo (Notifications Screen)

* **Mục 1 - Nằm trong file JSX nào:**
  * Nằm trong file: `app/notifications.jsx` (Tab thứ 4 trên thanh Bottom Navigation Bar).

* **Mục 2 - Các Components sử dụng trên màn hình (Chỉ rõ thẻ nào làm nhiệm vụ gì):**
  * `SafeAreaView` & `View`: Dựng thanh Header "THÔNG BÁO", thanh 2 tab phân loại ("Hệ thống" / "Tin tức & Ưu đãi"), các nhóm thông báo gom theo ngày (`dateGroup`) và 5 nút Bottom Bar.
  * `TouchableOpacity` & `ScalePressable`: Nút chuyển giữa 2 tab thông báo, nút "Đánh dấu đã đọc tất cả", các thẻ thông báo có thể bấm vào xem chi tiết và 5 nút Bottom Bar.
  * `ScrollView`: Cho phép cuộn dọc danh sách các thông báo dài.
  * `Text`: Hiển thị tiêu đề thông báo (ví dụ: "Hợp đồng Member tái ký", "Bạn có hợp đồng khách sắp hết hạn"), nội dung chi tiết và thời gian nhận tin (ví dụ: `05-10 | 18:01`).
  * `Ionicons`: Icon chuông `notifications-outline`, icon loa thông báo `megaphone-outline` và dấu chấm xanh báo tin nhắn chưa đọc.

* **Mục 3 - Thư viện & Hooks sử dụng:**
  * `react` (`useState`): Quản lý tab đang chọn `activeTab` ('system' hoặc 'news') và danh sách ID các thông báo đã đọc.
  * `react-native`: Nạp bộ font Plus Jakarta Sans và hỗ trợ cuộn mượt mà.
  * `expo-router` (`router`, `usePathname`): Nhận diện route `/notifications` để làm sáng icon chuông dưới đáy màn hình.
  * `../context/AppContext` (`useApp`): Truy cập dữ liệu thông báo toàn cục.

* **Mục 4 - Cách code hoạt động trên màn hình:**
  * Màn hình tải danh sách thông báo hệ thống được phân nhóm theo mốc thời gian:
    * Tab "Hệ thống": Chứa thông tin về hợp đồng mua mới, cảnh báo hợp đồng sắp hết hạn trong 3 ngày và lịch hẹn tập luyện.
    * Tab "Tin tức & Ưu đãi": Chứa các bản tin khuyến mãi giờ vàng và lịch hoạt động ngày lễ của phòng tập.
  * Bấm vào một thông báo chưa đọc: Dấu chấm xanh biến mất, thông báo được đánh dấu là đã đọc.

* **Mục 5 - Kiểm thử (Error Message & Test Case):**
  * *Error Message:* Khi hòm thư rỗng: *"Bạn không có thông báo nào mới"*.
  * *Test Case:*
    * **TC01:** Bấm chuyển đổi giữa tab "Hệ thống" và tab "Tin tức & Ưu đãi" -> Danh sách chuyển đổi mượt mà, phân loại tin nhắn chuẩn xác.
    * **TC02:** Bấm vào một thông báo có dấu chấm xanh -> Dấu chấm xanh biến mất, đánh dấu đã đọc thành công.

---

## 19. Màn hình Tài khoản & Cài đặt (Account Screen)

* **Mục 1 - Nằm trong file JSX nào:**
  * Nằm trong file: `app/account.jsx` (Tab thứ 5 trên thanh Bottom Navigation Bar).

* **Mục 2 - Các Components sử dụng trên màn hình (Chỉ rõ thẻ nào làm nhiệm vụ gì):**
  * `SafeAreaView` & `View`: Dựng khung toàn màn hình, thẻ hồ sơ người dùng trên cùng (chứa Avatar, Tên hội viên, Mã HV và SĐT), các nhóm menu chức năng và 5 nút Bottom Bar.
  * `Image`: Hiển thị ảnh đại diện (Avatar) của hội viên.
  * `TouchableOpacity` & `ScalePressable`: Các mục menu tương tác gồm: "Thông tin cá nhân", "Đổi mật khẩu", nút gạt chuyển đổi Dark Mode, nút gạt đổi ngôn ngữ EN/VI, nút "Đăng xuất" và 5 nút Bottom Bar.
  * `ScrollView`: Cho phép cuộn dọc toàn bộ danh sách menu cài đặt.
  * `Text`: Hiển thị họ tên `NGUYỄN NGỌC LIÊN`, mã số `WTDC000197642`, số điện thoại và tiêu đề từng mục cài đặt bằng 2 ngôn ngữ.
  * `Ionicons`: Icon người dùng `person-outline`, icon đổi mật khẩu `key-outline`, icon mặt trăng `moon-outline`, icon quả địa cầu `globe-outline`, icon đăng xuất `log-out-outline` và mũi tên `chevron-forward`.

* **Mục 3 - Thư viện & Hooks sử dụng:**
  * `react` (`useEffect`): Đồng bộ trạng thái giao diện và nạp phông chữ.
  * `react-native`: Quản lý bố cục và kiểu dáng responsive.
  * `expo-router` (`router`, `usePathname`): Điều hướng sang `/account-detail`, `/change-password` hoặc đẩy về `/login` khi đăng xuất.
  * `../context/AppContext` (`useApp`): Sử dụng `userProfile`, `isDarkMode`, `toggleTheme`, `currentLang`, `toggleLang`, `logout` và hàm dịch `t()`.

* **Mục 4 - Cách code hoạt động trên màn hình:**
  * Thẻ đầu trang hiển thị trực tiếp dữ liệu từ State `userProfile` trong Context.
  * Khi bấm mục "Giao diện tối": Gọi hàm `toggleTheme()` từ Context -> Biến `isDarkMode` đảo chiều từ `false` sang `true` (hoặc ngược lại), lưu vào `localStorage` và toàn bộ màn hình lập tức đổi sang tông màu tối `#121212`.
  * Khi bấm mục "Ngôn ngữ": Gọi hàm `toggleLang()` -> `currentLang` chuyển đổi giữa 'vi' và 'en', toàn bộ chữ trên giao diện tự động dịch theo bộ từ điển.
  * Khi bấm "Đăng xuất": Gọi hàm `logout()` -> Xóa cờ phiên đăng nhập và đưa người dùng về `/login`.

* **Mục 5 - Kiểm thử (Error Message & Test Case):**
  * *Error Message:* Không có lỗi biểu mẫu; hiển thị cảnh báo xác nhận khi đăng xuất: *"Bạn có chắc chắn muốn đăng xuất không?"*.
  * *Test Case:*
    * **TC01:** Bấm vào nút chuyển đổi Giao diện tối -> Toàn bộ ứng dụng đổi màu nền tối ngay tức khắc, không cần khởi động lại app.
    * **TC02:** Bấm vào nút "Đăng xuất" -> Phiên đăng nhập bị hủy bỏ, ứng dụng tự động điều hướng an toàn về màn hình Đăng nhập `/login`.

---

## 20. Màn hình Chi tiết tài khoản (Account Detail Screen)

* **Mục 1 - Nằm trong file JSX nào:**
  * Nằm trong file: `app/account-detail.jsx`.

* **Mục 2 - Các Components sử dụng trên màn hình (Chỉ rõ thẻ nào làm nhiệm vụ gì):**
  * `SafeAreaView` & `View`: Dựng thanh Header có nút Back và nút chỉnh sửa; khung hiển thị Avatar lớn cùng 3 nhóm thẻ thông tin: Thông tin hội viên, Thông tin liên hệ, Chỉ số cơ thể & Chi nhánh.
  * `Image`: Hiển thị ảnh đại diện chất lượng cao của hội viên.
  * `TouchableOpacity`: Nút quay lại `<` và nút "Chỉnh sửa" (icon cây bút `create-outline`) điều hướng sang trang cập nhật thông tin.
  * `ScrollView`: Cuộn dọc kiểm tra toàn bộ các thông số cá nhân chi tiết.
  * `Text`: Hiển thị các trường dữ liệu: Họ và tên, Mã hội viên, Giới tính (tự động dịch Nam/Nữ/Khác), Ngày sinh, Số điện thoại, Email, Chi nhánh sinh hoạt, Chiều cao và Cân nặng.
  * `Ionicons`: Icon thông tin cá nhân, icon hộp thư, icon định vị và icon thước đo sức khỏe.
  * `ScreenTransitionWrapper`: Bọc toàn bộ trang với hoạt cảnh `slide_from_right` 220ms.

* **Mục 3 - Thư viện & Hooks sử dụng:**
  * `react`: Nạp component và render dữ liệu tĩnh.
  * `react-native`: Nạp phông chữ Plus Jakarta Sans và cấu trúc layout.
  * `expo-router` (`router`): Điều hướng quay lại `/account` hoặc mở trang `/update-profile`.
  * `../context/AppContext` (`useApp`): Lấy `userProfile` và hàm dịch giới tính `getGenderDisplay(gender, lang)`.

* **Mục 4 - Cách code hoạt động trên màn hình:**
  * Màn hình chỉ đọc (read-only), kết nối trực tiếp với đối tượng `userProfile` trong Context.
  * Hàm `getGenderDisplay` tự động chuyển đổi giá trị giới tính tương ứng với ngôn ngữ đang chọn (ví dụ: 'nu' hiển thị là "Nữ" khi ở tiếng Việt, hiển thị là "Female" khi ở tiếng Anh).
  * Khi người dùng bấm vào nút icon cây bút hoặc nút "Cập nhật thông tin", hệ thống gọi `router.push('/update-profile')`.

* **Mục 5 - Kiểm thử (Error Message & Test Case):**
  * *Error Message:* Nếu hồ sơ người dùng chưa được khởi tạo: *"Không tìm thấy thông tin hồ sơ hội viên"*.
  * *Test Case:*
    * **TC01:** Quan sát màn hình -> Hiển thị chuẩn xác tên `NGUYỄN NGỌC LIÊN`, mã `WTDC000197642`, số điện thoại `0355670212` và email.
    * **TC02:** Bấm vào icon cây bút góc trên bên phải -> Màn hình trượt sang phải mở ngay trang Cập nhật thông tin `/update-profile`.

---

## 21. Màn hình Cập nhật thông tin (Update Profile Screen)

* **Mục 1 - Nằm trong file JSX nào:**
  * Nằm trong file: `app/update-profile.jsx`.

* **Mục 2 - Các Components sử dụng trên màn hình (Chỉ rõ thẻ nào làm nhiệm vụ gì):**
  * `SafeAreaView` & `View`: Dựng thanh Header, khung thay đổi Avatar có icon máy ảnh nhỏ, các ô nhập form và thanh nút bấm lưu dưới đáy.
  * `Image`: Hiển thị ảnh đại diện xem trước (hỗ trợ cả ảnh chọn từ thiết bị dạng base64 nén).
  * `TextInput`: Các ô nhập liệu có thể chỉnh sửa: Họ và tên, Email, Chiều cao (cm), Cân nặng (kg).
  * `TouchableOpacity`: Nút bấm mở thư viện ảnh để đổi Avatar, các ô mở dropdown chọn Giới tính / Ngày sinh / Chi nhánh và nút bấm lớn "LƯU THAY ĐỔI".
  * `ScrollView`: Cho phép cuộn dọc toàn bộ biểu mẫu cập nhật thông tin dài.
  * `Modal` & `FlatList`: Bottom Sheet hiển thị danh sách 12 chi nhánh chính hãng hoặc danh sách ngày/tháng/năm sinh để lựa chọn.
  * `Ionicons`: Icon máy ảnh `camera`, icon lịch, icon mũi tên chọn và icon lưu đĩa mềm.

* **Mục 3 - Thư viện & Hooks sử dụng:**
  * `react` (`useState`, `useEffect`): Quản lý dữ liệu form đang nhập (`name`, `email`, `gender`, `birthday`, `branch`, `height`, `weight`, `avatarUri`) và các cờ mở Modal.
  * `expo-image-picker`: Thư viện chọn ảnh từ bộ sưu tập của điện thoại (`ImagePicker.launchImageLibraryAsync`).
  * `../utils/imageCompressor`: Hàm nén ảnh `compressImageFileToBase64` giúp giảm dung lượng ảnh đại diện trước khi lưu vào bộ nhớ, tránh tràn dung lượng `localStorage`.
  * `expo-router` (`router`): Điều hướng quay lại trang chi tiết sau khi lưu thành công.
  * `../context/AppContext` (`useApp`): Sử dụng hàm `updateUserProfile(newProfileData)` để ghi đè dữ liệu mới vào Context và `localStorage`.

* **Mục 4 - Cách code hoạt động trên màn hình:**
  * Mở màn hình lên, `useEffect` nạp dữ liệu hiện tại từ `userProfile` vào các biến State của form.
  * Khi bấm đổi ảnh đại diện: Mở thư viện ảnh của máy -> Chọn ảnh -> Nén ảnh thành chuỗi base64 nhẹ -> Cập nhật State `avatarUri`.
  * Khi chỉnh sửa xong và bấm nút "LƯU THAY ĐỔI":
    * Hàm kiểm tra họ tên và email không được bỏ trống.
    * Gọi `updateUserProfile({ fullName, email, gender, birthday, branch, height, weight, avatar })`.
    * Dữ liệu mới được cập nhật vào Context, tự động phản ánh sang màn hình `/account-detail` và Trang chủ, sau đó gọi `router.back()` quay về.

* **Mục 5 - Kiểm thử (Error Message & Test Case):**
  * *Error Message:*
    * Khi xóa trắng họ tên: *"Vui lòng nhập họ và tên"* (EN: *"Please enter full name"*).
    * Khi định dạng email sai: *"Email không hợp lệ"* (EN: *"Invalid email format"*).
  * *Test Case:*
    * **TC01:** Sửa tên thành "NGUYỄN NGỌC LIÊN TEST" và bấm Lưu -> Thông báo cập nhật thành công, quay về màn hình trước thấy họ tên mới được cập nhật ngay lập tức.
    * **TC02:** Bấm vào khung chọn Chi nhánh -> Bottom Sheet mở ra cho phép chọn 1 trong 12 cơ sở; chọn xong chi nhánh mới hiển thị đúng trên form.

---

## 22. Màn hình Đổi mật khẩu (Change Password Screen)

* **Mục 1 - Nằm trong file JSX nào:**
  * Nằm trong file: `app/change-password.jsx`.

* **Mục 2 - Các Components sử dụng trên màn hình (Chỉ rõ thẻ nào làm nhiệm vụ gì):**
  * `SafeAreaView` & `View`: Dựng thanh Header có nút Back và tiêu đề "ĐỔI MẬT KHẨU", khung chứa 3 ô nhập mật khẩu và khung thông báo lỗi chữ đỏ.
  * `TextInput`: 3 ô nhập liệu độc lập gồm: "Mật khẩu hiện tại", "Mật khẩu mới", "Xác nhận mật khẩu mới" với thuộc tính `secureTextEntry` điều khiển riêng biệt.
  * `TouchableOpacity`: Nút mũi tên `<` quay lại, 3 nút icon con mắt bật/tắt ẩn/hiện mật khẩu độc lập cho từng ô và nút bấm "ĐỔI MẬT KHẨU".
  * `ScrollView`: Cho phép cuộn trang tránh bàn phím ảo che khuất nút bấm.
  * `Text`: Hiển thị nhãn ô nhập, dòng ghi chú điều kiện mật khẩu (tối thiểu 6 ký tự) và thông báo lỗi hiển thị bằng chữ màu đỏ viền đỏ.
  * `Ionicons`: Icon chìa khóa `key-outline`, icon con mắt `eye-outline` / `eye-off-outline` và icon cảnh báo.

* **Mục 3 - Thư viện & Hooks sử dụng:**
  * `react` (`useState`): Quản lý giá trị nhập `oldPassword`, `newPassword`, `confirmPassword`; 3 biến boolean ẩn/hiện mật khẩu độc lập `showOldPass`, `showNewPass`, `showConfirmPass`; thông báo lỗi `errorMessage` và trường bị lỗi `errorField`.
  * `react-native`: Nạp phông chữ Plus Jakarta Sans và cấu hình giao diện.
  * `expo-router` (`router`): Điều hướng an toàn bằng `handleGoBack()` quay về `/account`.
  * `../context/AppContext` (`useApp`): Kết nối tài khoản hiện tại để xác thực mật khẩu cũ và cập nhật mật khẩu mới vào cơ sở dữ liệu.

* **Mục 4 - Cách code hoạt động trên màn hình:**
  * Người dùng điền vào 3 ô mật khẩu và bấm nút "ĐỔI MẬT KHẨU":
    * Hàm `handleChangePassword()` kích hoạt chuỗi kiểm tra nghiêm ngặt:
      1. Bỏ trống bất kỳ ô nào -> Báo lỗi *"Vui lòng nhập đầy đủ thông tin mật khẩu"*.
      2. Mật khẩu mới dưới 6 ký tự -> Báo lỗi *"Mật khẩu mới phải có ít nhất 6 ký tự"*.
      3. Mật khẩu mới trùng với mật khẩu cũ -> Báo lỗi *"Mật khẩu mới không được trùng với mật khẩu cũ"*.
      4. Mật khẩu xác nhận không khớp -> Báo lỗi *"Mật khẩu nhập lại không khớp"*.
      5. Mật khẩu cũ không chính xác -> Báo lỗi *"Mật khẩu hiện tại không đúng"*.
    * Khi toàn bộ điều lệ hợp lệ: Cập nhật mật khẩu mới vào Context và `localStorage`, xóa trắng form và hiển thị thông báo đổi mật khẩu thành công.

* **Mục 5 - Kiểm thử (Error Message & Test Case):**
  * *Error Message:*
    * Khi để trống: *"Vui lòng nhập đầy đủ thông tin mật khẩu"* (EN: *"Please fill in all password fields"*).
    * Khi mật khẩu mới < 6 ký tự: *"Mật khẩu mới phải có ít nhất 6 ký tự"*.
    * Khi xác nhận lệch: *"Mật khẩu nhập lại không khớp"*.
    * Khi trùng mật khẩu cũ: *"Mật khẩu mới không được trùng với mật khẩu cũ"*.
  * *Test Case:*
    * **TC01:** Nhập mật khẩu mới là `123` (< 6 ký tự) và bấm Đổi mật khẩu -> Form chặn lại, viền đỏ ô Mật khẩu mới và hiển thị thông báo lỗi yêu cầu tối thiểu 6 ký tự.
    * **TC02:** Bấm vào icon mắt ở ô "Mật khẩu mới" -> Chỉ có ô Mật khẩu mới hiện rõ ký tự, 2 ô còn lại vẫn giữ nguyên chế độ dấu chấm ẩn `••••••`.

---

## 23. File nền tảng 1: Bố cục & Điều hướng gốc (`app/_layout.jsx`)

* **Mục 1 - Nằm trong file JSX nào:**
  * Nằm trong file: `app/_layout.jsx`.

* **Mục 2 - Các Components sử dụng trên màn hình (Chỉ rõ thẻ nào làm nhiệm vụ gì):**
  * `View`: Làm khung chứa gốc bao toàn màn hình với thuộc tính `{ flex: 1, width: '100%', height: '100%' }`, xóa bỏ hoàn toàn khung giả lập viền ngoài để tương thích 100% với trình duyệt và Phone Simulator.
  * `Stack`: Component điều hướng cốt lõi của Expo Router (kế thừa từ Native Stack của React Navigation) quản lý toàn bộ các Route màn hình trong ứng dụng.
  * `Stack.Screen`: Định nghĩa từng màn hình con kèm thuộc tính chuyển cảnh (`animation`, `animationDuration`, `gestureEnabled`).
  * `AppProvider`: Component Provider bọc quanh toàn bộ cây thư mục giao diện để cung cấp dữ liệu từ `AppContext`.

* **Mục 3 - Thư viện & Hooks sử dụng:**
  * `react`: Khởi tạo component bố cục gốc `RootLayout` và `NavigationStack`.
  * `react-native` (`View`, `StyleSheet`): Dựng khung bố cục responsive.
  * `expo-router` (`Stack`): Cấu hình định tuyến toàn cục.
  * `../context/AppContext` (`AppProvider`, `useApp`): Truy xuất biến chế độ tối `isDarkMode` để tính toán màu nền đồng bộ cho Stack.

* **Mục 4 - Cách code hoạt động trên màn hình:**
  * `RootLayout` bao toàn bộ ứng dụng bên trong `<AppProvider>`.
  * `NavigationStack` lấy `isDarkMode` từ Context để tính toán biến màu nền `themeBgColor = isDarkMode ? '#121212' : '#F5F6F8'`.
  * Thuộc tính `screenOptions={{ contentStyle: { backgroundColor: themeBgColor } }}` giúp triệt tiêu hoàn toàn hiện tượng nhấp nháy nền trắng/đen khi chuyển trang.
  * Phân chia cơ chế chuyển trang thông minh:
    * 5 Tab chính (`home`, `contract`, `workout`, `notifications`, `account`): Áp dụng `animation: 'fade'` với thời lượng `180ms` giúp đổi tab mượt mà, không giật cục.
    * Các màn hình con chức năng (`booking`, `contract-detail`, `community-classes`, `vouchers`...): Áp dụng `animation: 'slide_from_right'` với thời lượng `260ms` chuẩn thao tác vuốt trượt iOS native.

* **Mục 5 - Kiểm thử (Error Message & Test Case):**
  * *Error Message:* Tích hợp cơ chế Safe Navigation fallback trong file `utils/navigation.js`. Khi route không tồn tại hoặc lịch sử rỗng, ghi log cảnh báo: `[SafeNavigation Warning] Lịch sử canGoBack() bị rỗng hoặc không tồn tại. Tự động fallback êm ái về /home.`
  * *Test Case:*
    * **TC01:** Chuyển qua lại giữa 5 tab dưới Bottom Bar -> Màn hình chuyển êm dịu bằng hiệu ứng Fade trong 180ms, không bị chớp giật nền.
    * **TC02:** Mở bất kỳ màn hình con nào từ Trang chủ -> Màn hình trượt từ phải sang trái 260ms; bấm nút quay lại trượt về bên phải chuẩn trải nghiệm người dùng cao cấp.

---

## 24. File nền tảng 2: Trái tim dữ liệu & Context (`context/AppContext.jsx`)

* **Mục 1 - Nằm trong file JSX nào:**
  * Nằm trong file: `context/AppContext.jsx`.

* **Mục 2 - Các Components sử dụng trên màn hình (Chỉ rõ thẻ nào làm nhiệm vụ gì):**
  * `AppContext.Provider`: Thành phần phát sóng dữ liệu trạng thái toàn cục, cung cấp tất cả các biến State, hàm xác thực, hàm đổi ngôn ngữ, hàm đổi chủ đề màu sắc cho tất cả 22 màn hình trong cây component con.

* **Mục 3 - Thư viện & Hooks sử dụng:**
  * `react` (`createContext`, `useContext`, `useState`, `useEffect`): Khởi tạo ngữ cảnh dữ liệu, lưu trữ trạng thái trong bộ nhớ RAM và thiết lập lazy initialization từ `localStorage`.
  * `react-native` (`Platform`): Hỗ trợ kiểm tra môi trường chạy là Web hay Native Mobile.
  * `./mockData` (`INITIAL_MOCK_DATABASE`): Cung cấp kho dữ liệu mẫu ban đầu về hồ sơ hội viên, danh sách chi nhánh, hợp đồng và lớp học.

* **Mục 4 - Cách code hoạt động trên màn hình:**
  * Quản lý tập trung toàn bộ các State cốt lõi của ứng dụng:
    * `isLoggedIn` & `currentUser`: Quản lý phiên đăng nhập thực tế.
    * `userProfile`: Quản lý thông tin cá nhân của hội viên (Họ tên, SĐT, Email, Chi nhánh, Avatar...).
    * `isDarkMode`: Quản lý chế độ ban đêm, tự động đổi bảng màu giao diện `colors`.
    * `currentLang`: Quản lý ngôn ngữ hiển thị ('vi' hoặc 'en') và cung cấp hàm dịch thuật `t(key)`.
    * `selectedBranch`: Chi nhánh câu lạc bộ đang được chọn đồng bộ.
    * `selectedVoucher`: Mã giảm giá đang được kích hoạt để trừ tiền tại màn hình đơn hàng.
  * Cung cấp các hàm xử lý dữ liệu dùng chung:
    * `login(account, password)`: Xác thực tài khoản với mảng `registeredUsers`.
    * `registerUser(userData)`: Đăng ký thành viên mới và lưu xuống `localStorage`.
    * `updateUserProfile(newData)`: Cập nhật thông tin hội viên.
    * `toggleTheme()`: Đổi giao diện Sáng / Tối.
    * `toggleLang()`: Đổi ngôn ngữ Tiếng Việt / Tiếng Anh.

* **Mục 5 - Kiểm thử (Error Message & Test Case):**
  * *Error Message:*
    * Khi đăng nhập sai: *"Tài khoản không tồn tại trong hệ thống"* hoặc *"Mật khẩu không chính xác"*.
    * Khi đăng ký trùng: *"Số điện thoại hoặc email này đã được đăng ký trong hệ thống!"*.
  * *Test Case:*
    * **TC01:** Đăng nhập thành công, sau đó F5 tải lại trình duyệt -> Trạng thái phiên đăng nhập, Dark Mode và ngôn ngữ vẫn được giữ nguyên vẹn 100% nhờ cơ chế lazy init từ `localStorage`.
    * **TC02:** Cập nhật thông tin hội viên tại `/update-profile` -> Tên mới và ảnh mới lập tức hiển thị đồng bộ ở cả màn hình Trang chủ `/home`, Tài khoản `/account` và Chi tiết hợp đồng `/contract-detail`.
