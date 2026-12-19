# 01 · Đề cử từ cộng đồng

Banner hero WebGL2 cho khối "Đề cử từ cộng đồng" — WeChoice Awards 2026 (Round 1).

## Cấu trúc riêng của section
```text
01-de-cu-cong-dong/
├── index.html          # Preview độc lập
├── section.css         # Toàn bộ CSS scope trong .wca-nomination
├── section.js          # ES module: mountNominationSection(root, options)
├── mobile-layout.js    # Bố cục layer riêng cho mobile (≤ 767px)
├── layers.json         # Toạ độ, gradient LUT và thông số shader cho từng layer
└── assets/
    ├── cta-icon.svg    # Icon mũi tên trong nút CTA
    └── l/*.png         # 56 ảnh layer PNG
```

## Kích thước & Responsive
- **Desktop (`> 767px`):** `aspect-ratio: 1920 / 700`
- **Mobile (`≤ 767px`):** `aspect-ratio: 868 / 1144`
- **Font dùng từ `shared/fonts/`:** `SVN-FL Rare Display` (500), `SVN-FL Rare Text` (400)

## Cách nhúng vào app / web thật
```js
import '../../shared/tokens.css';
import './sections/01-de-cu-cong-dong/section.css';
import { mountNominationSection } from './sections/01-de-cu-cong-dong/section.js';

const instance = mountNominationSection(containerEl, {
  assetBase: '/path/to/01-de-cu-cong-dong', // mặc định '.'
  count: 105,                                // số lượt đề cử (động)
  eyebrow: 'ĐỀ CỬ TỪ CỘNG ĐỒNG',
  ctaLabel: 'GỬI ĐỀ CỬ',
  onCtaClick: (event) => {
    // mở modal / điều hướng form đề cử
  },
});

// Cập nhật số lượt đề cử realtime:
instance.setCount(128);

// Phát lại intro (nếu cần debug/demo):
instance.replayIntro();

// Dọn sạch rAF, ResizeObserver, listeners và WebGL resources khi unmount:
instance.destroy();
```

## Hiệu ứng & Tương tác
1. **Mở màn (Intro):**
   - Nút CTA mở ngang từ tâm ngay chính giữa banner (`transition: none` tạm thời trong intro để không giật từ dưới lên).
   - Eyebrow + tiêu đề mở mặt nạ từ trên xuống, nút trượt mượt xuống vị trí nghỉ.
   - Artwork WebGL2 toả gợn sóng từ tâm nút CTA (`MODE = 10`).
2. **Loop & Parallax:**
   - Hạt grain, dải sáng quét chéo, sao/khối nón chuyển động nhẹ theo chu kỳ; parallax nhẹ theo chuột (desktop).
3. **Nút CTA:**
   - Hover / Focus-visible: mảng đen từ ô vuông chạy sang phải phủ kín, chữ đảo trắng qua `mix-blend-mode: difference`.
   - Icon mũi tên vuông (`42×42px`): phóng chéo lên góc trên phải ra khỏi khung → khoảng trống ngắn → quay lại từ góc dưới trái về tâm (`wcaNominationArrow`, `0.55s`). Chạy cả khi **hover vào** lẫn **rời chuột / thả focus**.
   - Click: kích hoạt sóng xung kích + zoom nhẹ trên WebGL canvas và gọi `onCtaClick`.
4. **Fallback & Accessibility:**
   - Tôn trọng `prefers-reduced-motion: reduce` (tắt loop, parallax, intro và hiệu ứng arrow).
   - Nếu trình duyệt không hỗ trợ WebGL2 sẽ hiển thị thông báo nhỏ ở góc dưới phải, nội dung chữ & CTA vẫn hoạt động bình thường.

## Lưu ý đã biết cho dev
- Nút `.wca-nomination__cta` hiện giữ `width: 156px` theo bản Figma; phần text `GỬI ĐỀ CỬ` đang có `padding: 0 16px` nên khoảng trống bên phải (khi tính cả râu chữ `Ử` và biên trong khi hover) hẹp hơn bên trái khoảng `2–6px` tuỳ mốc đo. Có thể chỉnh cân đối theo biên ngoài hoặc biên trong khi ghép design system chính thức.
