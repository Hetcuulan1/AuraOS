# AuraOS — Kế Hoạch Nâng Cấp Lên "Daily-Driver Web OS" (v2.0)

Tài liệu tổng hợp chi tiết toàn bộ tính năng và chỉnh sửa sẽ triển khai cho **AuraOS** dựa trên yêu cầu ngày 30/11/2026.

---

## 1. Boot Screen & UEFI Firmware Hoạt Động Thật ✅ *(Đã hoàn thành)*
- **Boot Screen phong cách Windows:**
  - Thiết kế màn hình khởi động chuẩn Windows 10/11: nền tối sạch sẽ, logo AuraOS ở trung tâm, **vòng xoay chấm tròn (Windows spinning dots ring)** mượt mà bằng CSS animation và dòng trạng thái tiến trình (`Starting AuraOS...`, `Loading Virtual File System...`).
- **UEFI Firmware dùng được thật (lưu vào `localStorage`):**
  - Chuyển màn hình UEFI từ bảng chỉ đọc thành **UEFI Setup Utility tương tác được**:
    - **Boot Mode mặc định:** Chọn `Hybrid Dark`, `Hybrid Light`, hoặc `Fast Boot` (bỏ qua Boot Menu nếu bật).
    - **Security / PIN:** Bật/tắt yêu cầu mật khẩu khi khởi động hoặc đổi mã PIN mới (mặc định `1234`).
    - **Graphics & Compositor:** Bật/tắt *Depth Blur* cửa sổ nền và *GPU Eco Mode* (giảm bán kính blur để nhẹ GPU).
    - **Storage & VFS Diagnostics:** Xem dung lượng `localStorage` đang dùng, số file/folder, nút Export toàn bộ VFS ra JSON backup, hoặc Factory Reset VFS.
    - Nút **Save Changes & Boot** lưu cấu hình và khởi động vào OS với đúng thiết lập vừa chỉnh.

---

## 2. Desktop, Widget & Chặn Chuột Phải Hệ Thống ✅ *(Đã hoàn thành)*
- **Chặn chuột phải mặc định của trình duyệt (Global Context Guard):**
  - Chặn `e.preventDefault()` cho sự kiện `contextmenu` trên toàn bộ `document` ở các vùng chưa định nghĩa menu riêng để không bao giờ lộ menu chuột phải mặc định của Chrome/Brave/Edge (trừ các ô nhập liệu text nếu người dùng cần copy/paste, hoặc bổ sung Copy/Paste OS riêng).
  - Chỉ hiển thị **AuraOS Context Menu** tại các vùng hợp lệ: Desktop, File/Folder, Icon App, nút Start, Thanh tiêu đề cửa sổ, Dock/Separator.
- **Desktop kéo thả tự do & ghim Widget:**
  - **Kéo thả File & Icon trên Desktop:** Sắp xếp vị trí icon tự do theo lưới hoặc tọa độ (lưu vị trí vào `localStorage`), kéo thả file vào thư mục trên Desktop hoặc vào Trash.
  - **Di chuyển & Ghim Widget:** Cho phép nắm kéo **Desktop Clock Widget** sang bất kỳ vị trí nào trên màn hình; có nút/menu chuột phải **Pin / Lock Widget Position** (ghim cố định để tránh lỡ tay kéo nhầm) và **Snap to Corner**.
- **Thêm App ra ngoài Desktop:**
  - Trong menu chuột phải của app (trên **Start Menu** hoặc **Dock**) có thêm tùy chọn **"Send to Desktop"** / **"Remove from Desktop"** để tạo shortcut ứng dụng trực tiếp ngoài màn hình chính.

---

## 3. Taskbar / Dock & Nút Start ✅ *(Đã hoàn thành)*
- **Menu chuột phải cho nút Start:**
  - Chuột phải vào nút **Start** sẽ mở menu nhanh kiểu Power User (`Win + X`):
    - *System Monitor (Task Manager)*
    - *Terminal*
    - *Explorer*
    - *Settings*
    - *Search / Spotlight (`Ctrl + K`)*
    - *Lock Screen* / *Restart to Boot / UEFI*
- **Kéo thả sắp xếp App trên Dock:**
  - Hỗ trợ Drag & Drop trực tiếp các icon ứng dụng trên Dock để thay đổi thứ tự, có animation trượt chỗ mượt mà khi kéo qua và lưu thứ tự vào `localStorage`.
- **Thêm vách ngăn (Separator) giữa các nhóm App:**
  - Giữ vách ngăn chuẩn ngăn cách `Start` — `[Nhóm App]` — `Trash`, đồng thời trong menu chuột phải của icon trên Dock có thêm **"Add Separator After"** / **"Remove Separator"** để người dùng tự chia nhóm ứng dụng (VD: Nhóm Văn phòng | Nhóm Code | Nhóm Giải trí).

---

## 4. Explorer (Tab, TreeMap kiểu Windows & Kéo thả / Quét chọn) ✅ *(Đã hoàn thành)*
- **Hỗ trợ đa Tab trong Explorer:**
  - Thanh tab ngay trên toolbar Explorer: mỗi tab lưu đường dẫn (`currentPath`), lịch sử Back/Forward và chế độ xem riêng; có nút `+` mở tab mới và `×` đóng tab.
- **Cây thư mục (Navigation Tree) chuẩn Windows File Explorer:**
  - Nâng cấp sidebar bên trái thành **Tree View đệ quy** có mũi tên đóng/mở nhánh (`▸` / `▾`), thụt lề từng cấp cho toàn bộ phân cấp thư mục trong `Aura HD (C:)` (`Desktop`, `Documents -> Projects`, `Downloads`, `Pictures`, `Trash`).
- **Quét chọn nhiều File (Marquee Selection) & Kéo thả File:**
  - Kéo chuột vùng trống bên trong Explorer để vẽ khung xanh **quét chọn nhiều file/thư mục** cùng lúc (hỗ trợ `Ctrl+Click`, xóa/di chuyển hàng loạt).
  - Kéo thả file/nhóm file đang chọn vào thư mục con, lên các nhánh trong Navigation Tree hoặc sang `Trash`.

---

## 5. Terminal: Lệnh `exp <a> [<b>]` Export File ra máy thật ✅ *(Đã hoàn thành)*
- Bổ sung lệnh `exp` vào `mountTerminal` ([apps.js](file:///e:/AuraOS/js/apps.js)):
  - Cú pháp: `exp <-m | -t> [file_path]`
  - **`-m` (Menu Mode):** Mở một **Hộp thoại Export File** giao diện AuraOS cho phép duyệt/chọn file từ VFS (nếu bỏ trống `[<b>]` thì chọn trong danh sách; nếu truyền `[<b>]` thì chọn sẵn file đó), xem trước thông tin và tải xuống máy thật (`.txt`, `.md`, `.js`, `.png`, `.jpg`...).
  - **`-t` (Terminal / TUI Mode):** Không mở modal UI, xử lý và xuất file trực tiếp ngay trên Terminal (nếu thiếu `[<b>]` sẽ báo cú pháp hoặc liệt kê gợi ý file trong thư mục hiện tại, có `[<b>]` thì kích hoạt tải xuống ngay và in log thành công).

---

## 6. Thiết Kế Lại Aura Browser Theo Đúng Sketch ✅ *(Đã hoàn thành)*
Dựa trên 2 bản phác thảo giao diện người dùng cung cấp:
- **Trạng thái thu gọn (Compact Floating URL):**
  - Toàn bộ viewport web tràn khung cửa sổ.
  - Ở góc trên bên trái chỉ có 1 thanh pill nổi bo tròn chứa ô nhập **URL** và nút mũi tên xuống **`↓`** ở bên phải thanh URL.
- **Trạng thái mở rộng (Floating Tab Drawer — khi bấm `↓`):**
  - Bung mượt mà (animation trượt/mở rộng) thành một **panel nổi bo tròn bên trái** đè nhẹ lên viewport:
    - Trên cùng: ô nhập **URL** (gõ địa chỉ / Enter để điều hướng) + nút `+ Tab mới`.
    - Bên dưới: danh sách các **Tab dạng dọc**, mỗi hàng là `[Icon trang + Tên tab + Nút X đóng]`.
    - Góc dưới cùng bên phải của panel: nút mũi tên lên **`↑`** để thu gọn panel trở lại thành thanh URL nhỏ gọn như trạng thái ban đầu.

---

## 7. Calculator (Animation Chuẩn Samsung OneUI) ✅ *(Đã hoàn thành)*
- Làm lại hiệu ứng tương tác cho **Calculator**:
  - **OneUI Button Ripple & Spring Press:** Nút bấm tròn/bo mềm phản hồi co nhẹ + gợn sóng lan tỏa khi click.
  - **Animated Result Transition:** Khi bấm `=`, biểu thức trượt mượt lên trên làm lịch sử, còn kết quả phóng nhẹ và chuyển màu nhấn mượt mà; hỗ trợ nút xóa lùi (`⌫`) và nhập từ bàn phím vật lý (`0-9`, `+ - * /`, `Enter`, `Backspace`, `Esc`).

---

## 8. Arcade (Màn Hình Chọn Game, 2048 Animation & Scale + Thêm Game) ✅ *(Đã hoàn thành)*
- **Màn hình Game Launcher (Chọn game trước khi vào):**
  - Khi mở Arcade sẽ hiện giao diện **Thư viện Game (Game Selector)** dạng thẻ trực quan cho người dùng chọn game rồi mới vào chơi (có nút `← Back to Arcade` để đổi game khác bất kỳ lúc nào).
- **Nâng cấp 2048:**
  - Thêm **animation trượt ô theo đúng 4 hướng** (lên, xuống, trái, phải) khi vuốt/nhấn phím và hiệu ứng nảy (`pop`) khi 2 ô gộp lại hoặc ô mới xuất hiện.
  - **Responsive Scale khi phóng to:** Dùng CSS Grid/Container responsive (`aspect-ratio: 1 / 1` theo kích thước cửa sổ) để khi phóng to/Maximize cửa sổ thì **cả bàn cờ 2048 phóng to cân đối theo**, không bị bé tí ở giữa.
- **Bổ sung thêm game mới:**
  - Giữ **2048** và **Neon Snake**, thêm mới:
    1. **Minesweeper (Dò mìn)** — có đặt cờ chuột phải, đếm mìn, chọn độ khó.
    2. **Neon Tetris** — xếp gạch kinh điển, xem trước khối tiếp theo, tính điểm.
    3. **Memory Match / Tic-Tac-Toe AI** — chơi giải trí nhanh.

---

## 9. Photos: Kéo Thả Ảnh Từ Máy Thật (Local Drag & Drop) ✅ *(Đã hoàn thành)*
- Hỗ trợ kéo thả 1 hoặc nhiều file ảnh (`.png`, `.jpg`, `.jpeg`, `.webp`, `.svg`, `.gif`) trực tiếp từ **Windows Explorer ngoài máy thật** thả vào cửa sổ **Photos** (có lớp overlay highlight `"Drop images here to import to /Pictures"`).
- Tự động đọc qua `FileReader`, lưu vào `/Pictures` trong VFS và hiển thị ngay trong thư viện (có thể xem phóng to hoặc đặt làm hình nền Desktop).

---

## 10. Settings Mở Rộng & Tối Ưu GPU ✅ *(Đã hoàn thành)*
- **Bổ sung thêm các mục trong Settings:**
  - **Desktop & Dock:** Bật/tắt Desktop Clock Widget, khóa vị trí widget, bật/tắt hiệu ứng sóng Dock, quản lý vách ngăn Dock, reset thứ tự Dock.
  - **Security & Boot:** Đổi mã PIN đăng nhập, bật/tắt Fast Boot, nút mở UEFI Firmware Setup.
  - **Performance & GPU:** Chế độ **GPU Eco Mode** (giảm bán kính blur mặc định xuống `12px–14px` và tắt `backdrop-filter` ở cửa sổ nền để không bị ngốn 90%+ GPU khi mở nhiều cửa sổ), bật/tắt Animations.
  - **Date & Time:** Chọn định dạng 24h / 12h, hiển thị giây trên thanh đồng hồ.
  - **Storage & Backup:** Biểu đồ dung lượng VFS `localStorage`, nút **Export Backup (.json)** và **Import Backup**.

---

## Thứ Tự Triển Khai Đề Xuất (Cho Ngày Mai)
1. **Giai đoạn 1 (Core & Performance):** Tối ưu GPU Blur + Global Context Menu Guard + Mở rộng UEFI thật & Windows Boot Screen.
2. **Giai đoạn 2 (Desktop & Dock):** Kéo thả Desktop icons/widget + Pin widget + Nút Start context menu + Kéo thả & Separator trên Dock + Send app to Desktop.
3. **Giai đoạn 3 (Explorer & Terminal & Photos):** Explorer đa Tab + Windows Tree View + Marquee Selection/Drag-Drop + Terminal `exp -m/-t` + Photos kéo thả ảnh local.
4. **Giai đoạn 4 (Apps Polish & New Games):** Aura Browser theo sketch + Calculator OneUI animation + Arcade Launcher & 2048 slide/responsive + Minesweeper & Tetris + Settings mở rộng.
5. **Giai đoạn 5 (Test & Deploy):** Kiểm thử toàn diện trên trình duyệt, tối ưu hiệu năng và đẩy bản cập nhật lên GitHub Pages (`Hetcuulan1/AuraOS`).
