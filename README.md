# WCA26 Round 1 — Motion Sections

Kho lưu trữ các demo animation theo từng **section độc lập** cho chiến dịch **WeChoice Awards 2026 — Round 1**, được quy hoạch để dev dễ tách lẻ từng section mang sang web production.

## Cấu trúc thư mục

```text
WCA26-Round1/
├── index.html                        # Trang mục lục xem danh sách mọi section
├── shared/                           # Tài nguyên dùng chung toàn repo
│   ├── fonts/                        # SVN-FL-Rare-Display.woff, SVN-FL-Rare-Text.woff2
│   └── tokens.css                    # @font-face + CSS custom properties
└── sections/
    └── 01-de-cu-cong-dong/           # Mỗi section = 1 folder tự chứa hoàn toàn
        ├── index.html                # Preview độc lập
        ├── section.css               # CSS scope riêng (.wca-nomination)
        ├── section.js                # ES module export mount*() -> { destroy(), ... }
        ├── mobile-layout.js          # Bố cục mobile (≤ 767px)
        ├── layers.json               # Metadata layer & gradient LUT
        ├── assets/                   # Ảnh / SVG riêng của section
        │   ├── cta-icon.svg
        │   └── l/*.png
        └── README.md                 # Ghi chú handoff chi tiết cho dev
```

## Chạy local

Vì các section WebGL2 dùng ES module và `fetch('./layers.json')`, cần mở qua HTTP server (không mở trực tiếp bằng `file://`):

```bash
# Dùng Node.js
npx serve .

# Hoặc Python 3
python -m http.server 3000
```

Sau đó mở `http://localhost:3000/` để xem mục lục, hoặc vào thẳng `http://localhost:3000/sections/01-de-cu-cong-dong/`.

## Quy ước khi thêm page / section mới

1. Tạo folder mới dạng `sections/<stt>-<ten-khong-dau>/` (ví dụ `02-hang-muc/`, `03-timeline/`).
2. Mỗi section **tự chứa** `index.html`, `section.css`, `section.js`, `assets/`, và `README.md`.
3. **Scope CSS** theo class prefix riêng của section (ví dụ `.wca-nomination`, `.wca-categories`) — không viết selector global (`body`, `*`, `.title`, `.cta`).
4. **Đóng gói JS** thành hàm `mountXxx(root, options)` trả về `{ destroy() }` để dọn `requestAnimationFrame`, `ResizeObserver`, listeners và WebGL resources khi unmount.
5. Dùng **đường dẫn tương đối** (`./assets/...`) và truyền `assetBase` qua `options` để dev đặt asset ở CDN/public path tuỳ ý.
6. Dùng lại font & biến màu từ `shared/` thay vì copy lặp lại giữa các section.
7. Thêm 1 thẻ link tương ứng vào `index.html` ở thư mục gốc.

## Quy ước Git

- Branch `main` luôn chứa bản ổn định để dev tham khảo/bốc code.
- Commit message nên gắn prefix theo tên section, ví dụ:
  - `01-de-cu-cong-dong: initial modular layout`
  - `01-de-cu-cong-dong: adjust cta text spacing`
- Khi chốt handoff một section, có thể gắn tag (ví dụ `01-de-cu-cong-dong-v1`).
