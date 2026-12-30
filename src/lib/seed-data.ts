import type { DemoStore } from "@/types/database";

function offsetDate(daysFromToday: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromToday);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const NOW_ISO = new Date().toISOString();

export function createInitialSeedStore(): DemoStore {
  return {
    settings: {
      id: "default",
      shop_name: "Hạt Dẻ Camera",
      shop_tagline:
        "Cho thuê máy ảnh Fujifilm X-T3, Canon EOS R50 & DJI Pocket 4 tại Đà Nẵng",
      phone: "+84911072291",
      phone_display: "0911 072 291",
      email: "hello@hatdecamera.vn",
      address: "3655+5HF, Đ. Phạm Văn Nghị, Thanh Khê, Đà Nẵng 550000, Việt Nam",
      district_city: "Thanh Khê, Đà Nẵng",
      opening_hours: "06:00 – 22:30 (Thứ 2 – Chủ Nhật)",
      google_maps_url:
        "https://www.google.com/maps/place/Cho+thu%C3%AA+DJI+Pocket+4+%C4%90%C3%A0+N%E1%BA%B5ng/@16.0497664,108.2032128,14z/data=!4m6!3m5!1s0x314219001d1e1935:0x63ea9b9bef1d80ab!8m2!3d16.057936!4d108.2089204!16s%2Fg%2F11zgm1375d?hl=vi-VN",
      google_maps_place_name: "Cho thuê DJI Pocket 4 Đà Nẵng",
      latitude: 16.057936,
      longitude: 108.2089204,
      google_rating: 5.0,
      google_review_count: 12,
      site_url: process.env.NEXT_PUBLIC_SITE_URL || "https://hatdecamera.vn",
      default_seo_title:
        "Hạt Dẻ Camera — Cho Thuê Máy Ảnh Đà Nẵng | Fujifilm X-T3, Canon R50, DJI Pocket 4",
      default_seo_description:
        "Cho thuê máy ảnh Fujifilm X-T3, Canon EOS R50, DJI Osmo Pocket 4 tại Thanh Khê, Đà Nẵng. Giá hạt dẻ, thủ tục 5 phút, lịch trống minh bạch, mở cửa 06:00–22:30 mỗi ngày.",
      default_seo_keywords: [
        "cho thuê máy ảnh đà nẵng",
        "thuê dji pocket 4 đà nẵng",
        "thuê fujifilm xt3 đà nẵng",
        "thuê canon r50 đà nẵng",
        "hạt dẻ camera",
        "thuê máy ảnh thanh khê đà nẵng",
      ],
      default_og_image: "/images/hero-showcase.jpg",
      ga4_measurement_id: "",
      gsc_verification_code: "",
      fb_pixel_id: "",
      cloudflare_webhook_url: process.env.CLOUDFLARE_WORKER_URL || "",
      enable_booking_notifications: Boolean(process.env.CLOUDFLARE_WORKER_URL),
      social_links: [
        {
          id: "soc-zalo",
          platform: "zalo",
          label: "Zalo Tư Vấn Nhanh",
          handle: "0911 072 291",
          url: "https://zalo.me/0911072291",
          is_active: true,
          sort_order: 1,
        },
        {
          id: "soc-maps",
          platform: "google_maps",
          label: "Google Maps · 5.0★",
          handle: "Đ. Phạm Văn Nghị, Thanh Khê",
          url: "https://www.google.com/maps/place/Cho+thu%C3%AA+DJI+Pocket+4+%C4%90%C3%A0+N%E1%BA%B5ng/@16.057936,108.2089204,17z",
          is_active: true,
          sort_order: 2,
        },
        {
          id: "soc-facebook",
          platform: "facebook",
          label: "Facebook Fanpage",
          handle: "Chưa gắn link — Cập nhật trong Admin",
          url: "",
          is_active: false,
          sort_order: 3,
        },
        {
          id: "soc-instagram",
          platform: "instagram",
          label: "Instagram",
          handle: "Chưa gắn link — Cập nhật trong Admin",
          url: "",
          is_active: false,
          sort_order: 4,
        },
        {
          id: "soc-tiktok",
          platform: "tiktok",
          label: "TikTok",
          handle: "Chưa gắn link — Cập nhật trong Admin",
          url: "",
          is_active: false,
          sort_order: 5,
        },
      ],
      updated_at: NOW_ISO,
    },
    content: {
      hero: {
        announcement_badge: "Sẵn máy hôm nay tại Thanh Khê, Đà Nẵng · Mở 06:00–22:30",
        announcement_link_text: "Xem lịch trống",
        headline_prefix: "Thuê máy ảnh chất,",
        headline_italic: "chạm nhịp Đà Nẵng.",
        subtitle:
          "Fujifilm X-T3 màu film ăn liền, Canon EOS R50 gọn nhẹ nịnh da và DJI Pocket 4 chống rung 3 trục siêu mượt. Kèm sẵn thẻ nhớ, pin dự phòng & đầu đọc ảnh — nhận máy chỉ 5 phút.",
        primary_cta_label: "Đặt lịch giữ máy",
        secondary_cta_label: "Khám phá kho máy",
        trust_stats: [
          { label: "Đánh giá Google Maps", value: "5.0 ★ (12)" },
          { label: "Khung giờ nhận/trả", value: "06:00–22:30" },
          { label: "Thủ tục nhận máy", value: "5 phút" },
          { label: "Vị trí trung tâm", value: "Cách sân bay 5'" },
        ],
      },
      spotlight_eyebrow: "KHO THIẾT BỊ TUYỂN CHỌN",
      spotlight_heading_prefix: "Cầm là mê,",
      spotlight_heading_italic: "bấm là có ảnh đẹp.",
      spotlight_subtitle:
        "Mỗi chiếc máy tại Hạt Dẻ Camera đều được vệ sinh cảm biến, sạc đầy 2 pin và cài sẵn cấu hình đẹp nhất trước khi giao tận tay bạn.",
      why_us: [
        {
          id: "why-1",
          eyebrow: "01 · GIÁ HẠT DẺ",
          title: "Minh bạch từng nghìn, không phí ẩn.",
          description:
            "Giá thuê đã bao gồm đầy đủ 2 pin, thẻ nhớ tốc độ cao, đầu đọc thẻ sang iPhone/Android và túi chống sốc. Thuê từ 2 ngày giảm ngay.",
          metric: "Từ 150k / buổi",
        },
        {
          id: "why-2",
          eyebrow: "02 · MỞ CỬA SỚM",
          title: "Nhận từ 06:00 sáng, trả tới 22:30 tối.",
          description:
            "Rất tiện cho khách bay chuyến sớm hoặc muốn lên đỉnh Bàn Cờ – Sơn Trà săn bình minh rồi tối đi Cầu Rồng mới trả máy.",
          metric: "06:00 – 22:30",
        },
        {
          id: "why-3",
          eyebrow: "03 · TẬN TÌNH CHO NGƯỜI MỚI",
          title: "Cài sẵn công thức màu, hướng dẫn tận tay.",
          description:
            "Chưa từng cầm máy rời? Đừng lo. Tụi mình hướng dẫn cầm máy, cài sẵn màu film Fujifilm và cách truyền ảnh về điện thoại chỉ trong 3 phút.",
          metric: "5.0 ★ Google",
        },
      ],
      postcard_eyebrow: "BƯU THIẾP TỪ THANH KHÊ · ĐÀ NẴNG",
      postcard_title: "Nhỏ gọn một tiệm máy ảnh thân thiện ngay lòng thành phố.",
      postcard_note:
        "Nằm trên đường Phạm Văn Nghị (Thanh Khê) — chỉ cách Sân bay Đà Nẵng và Cầu Rồng vài phút chạy xe. Ghé nhận máy, uống ly trà, nghe tụi mình chỉ vài góc chụp hoàng hôn Sơn Trà cực chill.",
      process_steps: [
        {
          step_number: "01",
          title: "Chọn máy & chốt ngày",
          description:
            "Kiểm tra lịch trống trực tiếp trên web hoặc nhắn Zalo. Chọn dòng máy hợp gu (chụp film, chân dung hay quay vlog) để tụi mình giữ lịch ngay.",
          highlight: "Giữ máy miễn phí",
        },
        {
          step_number: "02",
          title: "Test máy & nhận combo",
          description:
            "Ghé tiệm tại Phạm Văn Nghị (hoặc book giao tận khách sạn). Kiểm tra kỹ máy, nhận 2 pin + thẻ nhớ + đầu đọc chuyển ảnh sang điện thoại.",
          highlight: "Thủ tục chỉ 5 phút",
        },
        {
          step_number: "03",
          title: "Sáng tạo & trả nhẹ nhàng",
          description:
            "Vi vu Đà Nẵng – Hội An thỏa thích. Khi trả máy, tụi mình hỗ trợ chép ảnh nếu cần và hoàn cọc nhanh gọn trong tích tắc.",
          highlight: "Hoàn cọc ngay",
        },
      ],
      deposit_policy_summary:
        "Khách du lịch chỉ cần CCCD gắn chip + khoản cọc nhẹ linh hoạt (hoặc xác nhận vé máy bay / phòng khách sạn). Hỗ trợ giao nhận tận khách sạn khu vực Hải Châu, Thanh Khê, Sơn Trà, Mỹ Khê.",
      addons_catalog: [
        {
          id: "addon-mic",
          name: "Micro không dây thu âm Vlog (DJI / Rode)",
          price_per_day: 60000,
        },
        {
          id: "addon-tripod",
          name: "Chân máy Tripod gấp gọn du lịch",
          price_per_day: 40000,
        },
        {
          id: "addon-sd-extra",
          name: "Thẻ nhớ phụ tốc độ cao 128GB V30",
          price_per_day: 30000,
        },
        {
          id: "addon-delivery",
          name: "Giao & nhận tận khách sạn nội thành Đà Nẵng",
          price_per_day: 50000,
          flat_fee: true,
        },
      ],
      testimonials: [
        {
          id: "rev-1",
          customer_name: "Minh Anh Nguyễn",
          role: "Du lịch Đà Nẵng – Hội An 4N3Đ",
          camera_used: "DJI Osmo Pocket 4",
          rating: 5,
          quote:
            "Thuê em DJI Pocket 4 đi Bà Nà với Sơn Trà quay mượt dã man, máy mới tinh pin trâu. Anh chủ nhiệt tình hướng dẫn cách quay đêm Cầu Rồng không bị nhiễu, 10 điểm!",
          date_label: "Đánh giá trên Google Maps",
        },
        {
          id: "rev-2",
          customer_name: "Quốc Bảo Trần",
          role: "Chụp ảnh cặp đôi phố cổ",
          camera_used: "Fujifilm X-T3",
          rating: 5,
          quote:
            "Mê nhất là shop cài sẵn công thức màu Classic Chrome trên Fujifilm X-T3, chụp ở Hội An xong chép thẳng qua iPhone đăng luôn khỏi chỉnh Lightroom. Giá cực hạt dẻ.",
          date_label: "Khách thuê quay lại lần 2",
        },
        {
          id: "rev-3",
          customer_name: "Thảo Vy Lê",
          role: "Lần đầu cầm máy ảnh rời",
          camera_used: "Canon EOS R50",
          rating: 5,
          quote:
            "Sợ máy nặng nhưng Canon R50 nhẹ hều, màn hình xoay lật tự chụp siêu dễ. Shop mở từ 6h sáng nên tụi mình kịp lấy máy chạy ra biển Mỹ Khê đón bình minh.",
          date_label: "Đánh giá trên Google Maps",
        },
      ],
      faqs: [
        {
          id: "faq-1",
          question: "Thủ tục thuê máy ảnh tại Hạt Dẻ Camera cần giấy tờ gì?",
          answer:
            "Rất đơn giản: bạn chỉ cần mang theo CCCD gắn chip (hoặc Hộ chiếu với khách nước ngoài) kèm một khoản cọc nhẹ theo từng dòng máy. Với khách du lịch không tiện giữ giấy tờ, shop có phương án xác minh linh hoạt qua thông tin đặt phòng / vé máy bay.",
        },
        {
          id: "faq-2",
          question: "Giá thuê đã bao gồm pin, thẻ nhớ và đồ chép ảnh chưa?",
          answer:
            "Đã bao gồm đầy đủ! Mỗi bộ máy bàn giao luôn có sẵn 2 viên pin sạc đầy 100%, thẻ nhớ tốc độ cao 64GB–128GB đã format sạch, túi chống sốc, dây đeo và đầu đọc thẻ trực tiếp cho iPhone / Android để bạn lấy ảnh ngay trong ngày.",
        },
        {
          id: "faq-3",
          question: "Tính 1 ngày thuê như thế nào? Có gói thuê theo buổi không?",
          answer:
            "1 ngày thuê được tính trọn vẹn 24 giờ kể từ lúc nhận máy (hoặc từ sáng 06:00 đến tối 22:30 cùng ngày). Nếu bạn chỉ cần chụp cà phê / hoàng hôn ngắn, shop có gói thuê theo buổi (4–6 tiếng) cực kỳ tiết kiệm.",
        },
        {
          id: "faq-4",
          question: "Mình chưa từng dùng máy ảnh chuyên nghiệp thì có chụp được không?",
          answer:
            "Hoàn toàn được! Khi nhận máy, tụi mình sẽ cài sẵn chế độ tự động thông minh + công thức màu đẹp (đặc biệt trên Fujifilm X-T3 và Canon R50) và hướng dẫn bạn thao tác cơ bản trong 3–5 phút. Trong suốt chuyến đi cần hỏi gì cứ nhắn Zalo là tụi mình hỗ trợ ngay.",
        },
        {
          id: "faq-5",
          question: "Hạt Dẻ Camera có giao máy tận khách sạn hoặc sân bay Đà Nẵng không?",
          answer:
            "Có nhé! Tiệm nằm tại đường Phạm Văn Nghị, Thanh Khê — chỉ cách Sân bay Đà Nẵng khoảng 5 phút. Shop hỗ trợ giao nhận tận khách sạn khu vực trung tâm Hải Châu, Thanh Khê, biển Mỹ Khê và Sơn Trà với mức phí rất nhẹ.",
        },
        {
          id: "faq-6",
          question: "Sắp tới shop có nhập thêm các dòng máy hoặc ống kính khác không?",
          answer:
            "Có! Hiện kho chủ lực gồm Fujifilm X-T3, Canon EOS R50 và DJI Osmo Pocket 4, và tụi mình liên tục cập nhật thêm ống kính góc rộng, lens chân dung, micro không dây và các dòng máy mới ngay trên mục Kho Máy của website.",
        },
      ],
      final_cta: {
        eyebrow: "SẴN SÀNG CHO CHUYẾN ĐI TIẾP THEO?",
        headline_prefix: "Đừng để chuyến Đà Nẵng",
        headline_italic: "thiếu những khung hình đẹp.",
        subtitle:
          "Giữ lịch máy trước để chắc chắn có máy đẹp đúng ngày bạn cần. Nhắn Zalo hoặc đặt lịch trực tiếp ngay trên web chỉ mất 30 giây.",
        primary_button: "Đặt lịch giữ máy ngay",
        secondary_button: "Gọi 0911 072 291",
      },
      updated_at: NOW_ISO,
    },
    cameras: [
      {
        id: "cam-fujifilm-xt3",
        name: "Fujifilm X-T3",
        slug: "fujifilm-xt3",
        brand: "Fujifilm",
        category: "mirrorless",
        tagline: "Màu film trứ danh, chụp đẹp ngay không cần hậu kỳ.",
        short_description:
          "Cảm biến X-Trans CMOS 4 26.1MP cùng hệ giả lập màu Classic Chrome, Eterna cực hợp du lịch Đà Nẵng – Hội An.",
        description:
          "Fujifilm X-T3 là chiếc máy ảnh mirrorless được săn đón nhiều nhất cho những chuyến du lịch Đà Nẵng, phố cổ Hội An và ảnh chân dung phong cách film. Thiết kế vòng xoay cơ cổ điển cầm cực thích tay, chất ảnh JPEG ăn liền đậm chất điện ảnh cùng khả năng quay 4K 60fps 10-bit sắc nét.",
        cover_image: "/images/camera-fujifilm-xt3.jpg",
        gallery: ["/images/camera-fujifilm-xt3.jpg", "/images/hero-showcase.jpg"],
        pricing: {
          half_day: 180000,
          daily: 280000,
          two_days: 250000,
          weekly: 1550000,
        },
        deposit_info: "CCCD gắn chip + Cọc nhẹ 500k (hoặc giấy tờ tùy thân linh hoạt)",
        deposit_amount: 500000,
        quantity: 1,
        status: "available",
        is_featured: true,
        sort_order: 1,
        best_for: [
          "Du lịch Hội An / Sơn Trà",
          "Ảnh chân dung màu film",
          "Cà phê & streetlife",
          "Quay 4K60 điện ảnh",
        ],
        specs: [
          { label: "Cảm biến", value: "APS-C X-Trans CMOS 4 · 26.1MP" },
          { label: "Giả lập màu", value: "Classic Chrome, Provia, Velvia, Eterna" },
          { label: "Quay video", value: "4K 60fps · 10-bit màu" },
          { label: "Ống kính kèm", value: "Fujinon XF 18-55mm f/2.8-4 hoặc Prime 35mm" },
          { label: "Trọng lượng", value: "539g · Thân hợp kim Magie" },
          { label: "Kết nối", value: "Wi-Fi / Bluetooth + Đầu đọc thẻ di động" },
        ],
        included_accessories: [
          "Body Fujifilm X-T3 + Ống kính tùy chọn",
          "2 viên pin NP-W126S sạc đầy 100%",
          "Thẻ nhớ SDXC 64GB U3 tốc độ cao",
          "Đầu đọc thẻ chuyển ảnh sang iPhone / Android",
          "Dây đeo cổ + Túi chống sốc thời trang",
          "Sạc pin & khăn lau ống kính",
        ],
        highlight_exif: "26.1MP · X-TRANS IV · 4K60",
        accent_color: "#E89B4F",
        seo_title:
          "Thuê Fujifilm X-T3 Đà Nẵng Giá Hạt Dẻ — Màu Film Ăn Liền | Hạt Dẻ Camera",
        seo_description:
          "Cho thuê máy ảnh Fujifilm X-T3 tại Thanh Khê, Đà Nẵng chỉ từ 180k/buổi. Kèm sẵn 2 pin, thẻ nhớ, đầu đọc chuyển ảnh điện thoại và công thức màu film miễn phí.",
        seo_keywords: [
          "thuê fujifilm xt3 đà nẵng",
          "cho thuê máy ảnh fujifilm đà nẵng",
          "thuê máy ảnh màu film đà nẵng",
        ],
        og_image: "/images/camera-fujifilm-xt3.jpg",
        created_at: NOW_ISO,
        updated_at: NOW_ISO,
      },
      {
        id: "cam-canon-r50",
        name: "Canon EOS R50",
        slug: "canon-eos-r50",
        brand: "Canon",
        category: "mirrorless",
        tagline: "Siêu gọn nhẹ 375g, lấy nét mắt tức thì, tông da trắng hồng.",
        short_description:
          "Trọng lượng chỉ 375g, màn hình xoay lật cảm ứng, màu da nịnh mắt chuẩn Canon — lý tưởng cho người mới và du lịch nhẹ nhàng.",
        description:
          "Canon EOS R50 là mẫu mirrorless ngàm RF thế hệ mới sinh ra cho giới trẻ thích du lịch gọn nhẹ và sáng tạo nội dung. Hệ thống lấy nét Dual Pixel CMOS AF II nhận diện khuôn mặt, ánh mắt siêu dính kể cả khi bạn tự quay selfie hoặc chụp ngoài trời nắng gắt biển Mỹ Khê.",
        cover_image: "/images/camera-canon-r50.jpg",
        gallery: ["/images/camera-canon-r50.jpg", "/images/hero-showcase.jpg"],
        pricing: {
          half_day: 160000,
          daily: 250000,
          two_days: 220000,
          weekly: 1390000,
        },
        deposit_info: "CCCD gắn chip + Cọc nhẹ 500k (hoặc giấy tờ tùy thân linh hoạt)",
        deposit_amount: 500000,
        quantity: 1,
        status: "available",
        is_featured: true,
        sort_order: 2,
        best_for: [
          "Người mới tập chụp",
          "Chân dung da sáng hồng",
          "Du lịch gọn nhẹ 375g",
          "Tự quay vlog màn hình lật",
        ],
        specs: [
          { label: "Cảm biến", value: "APS-C CMOS · 24.2MP" },
          { label: "Lấy nét", value: "Dual Pixel CMOS AF II (Bắt mắt / chủ thể)" },
          { label: "Quay video", value: "4K 30p oversampled 6K · FullHD 120p" },
          { label: "Màn hình", value: "Xoay lật đa góc 3.0 inch cảm ứng" },
          { label: "Trọng lượng", value: "375g (siêu gọn bỏ vừa túi xách)" },
          { label: "Kết nối", value: "Canon Camera Connect truyền ảnh nhanh" },
        ],
        included_accessories: [
          "Body Canon EOS R50 + Lens RF-S 18-45mm IS STM",
          "2 viên pin LP-E17 sạc đầy 100%",
          "Thẻ nhớ SDXC 64GB V30",
          "Đầu đọc thẻ trực tiếp sang điện thoại",
          "Dây đeo cổ + Túi đeo chéo gọn nhẹ",
          "Cáp sạc & nắp bảo vệ ống kính",
        ],
        highlight_exif: "24.2MP · DUAL PIXEL II · 375G",
        accent_color: "#F28F6B",
        seo_title:
          "Thuê Canon EOS R50 Đà Nẵng — Gọn Nhẹ, Da Sáng, Từ 160k | Hạt Dẻ Camera",
        seo_description:
          "Cho thuê Canon EOS R50 tại Đà Nẵng. Máy siêu nhẹ 375g, lấy nét siêu nhanh, màn hình xoay lật dễ dùng cho người mới. Kiểm tra lịch trống và đặt ngay tại Hạt Dẻ Camera.",
        seo_keywords: [
          "thuê canon r50 đà nẵng",
          "cho thuê canon eos r50 đà nẵng",
          "thuê máy ảnh du lịch đà nẵng",
        ],
        og_image: "/images/camera-canon-r50.jpg",
        created_at: NOW_ISO,
        updated_at: NOW_ISO,
      },
      {
        id: "cam-dji-pocket-4",
        name: "DJI Osmo Pocket 4",
        slug: "dji-osmo-pocket-4",
        brand: "DJI",
        category: "vlog-gimbal",
        tagline: "Chống rung 3 trục siêu êm, rút túi quay 4K mượt trong 1 giây.",
        short_description:
          "Camera gimbal bỏ túi thế hệ mới xoay màn hình dọc/ngang 1 chạm — quay biển Đà Nẵng, Bà Nà, TikTok/Reels nét căng không rung lắc.",
        description:
          "DJI Osmo Pocket 4 là người bạn đồng hành số 1 của mọi vlogger và khách du lịch Đà Nẵng. Chỉ cần rút khỏi túi áo, xoay màn hình OLED là bật quay tức thì: gimbal cơ học 3 trục giữ khung hình êm như trượt ray kể cả khi bạn đang đi bộ phố cổ hay chạy xe máy ven biển Hoàng Sa – Sơn Trà.",
        cover_image: "/images/camera-dji-pocket-4.jpg",
        gallery: ["/images/camera-dji-pocket-4.jpg", "/images/hero-showcase.jpg"],
        pricing: {
          half_day: 150000,
          daily: 250000,
          two_days: 220000,
          weekly: 1350000,
        },
        deposit_info: "CCCD gắn chip + Cọc nhẹ 500k (nhận máy nhanh 5 phút)",
        deposit_amount: 500000,
        quantity: 1,
        status: "available",
        is_featured: true,
        sort_order: 3,
        best_for: [
          "Quay Vlog du lịch & TikTok",
          "Quay đêm Cầu Rồng ít nhiễu",
          "Đi xe máy ven biển Sơn Trà",
          "Siêu gọn bỏ túi áo",
        ],
        specs: [
          { label: "Chống rung", value: "Gimbal cơ học 3 trục thế hệ mới" },
          { label: "Quay video", value: "4K 120fps · 10-bit D-Log M / HLG" },
          { label: "Màn hình", value: "OLED xoay ngang/dọc tức thì" },
          { label: "Bám nét", value: "ActiveTrack tự động khóa khuôn mặt" },
          { label: "Âm thanh", value: "3 Micro định hướng + hỗ trợ Mic không dây" },
          { label: "Sạc nhanh", value: "Lên 80% pin chỉ trong ~16 phút" },
        ],
        included_accessories: [
          "DJI Osmo Pocket 4 + Hộp bảo vệ chính hãng",
          "Tay cầm pin nối dài (Battery Handle) & Mini Tripod",
          "Thẻ nhớ MicroSD 128GB V30 tốc độ cao",
          "Cáp sạc nhanh USB-C & dây đeo cổ tay",
          "Túi đựng chống sốc nhỏ gọn",
          "Hướng dẫn quay đẹp & chép clip qua DJI Mimo",
        ],
        highlight_exif: "4K120 · 3-AXIS GIMBAL · POCKET",
        accent_color: "#4ADE80",
        seo_title:
          "Cho Thuê DJI Pocket 4 Đà Nẵng — Lấy Máy 06:00–22:30 | Hạt Dẻ Camera",
        seo_description:
          "Cho thuê DJI Osmo Pocket 4 tại Thanh Khê, Đà Nẵng (5.0★ Google Maps). Kèm thẻ nhớ 128GB, tay cầm pin, chống rung siêu mượt cho chuyến đi Đà Nẵng – Hội An.",
        seo_keywords: [
          "cho thuê dji pocket 4 đà nẵng",
          "thuê dji osmo pocket đà nẵng",
          "thuê máy quay vlog đà nẵng",
        ],
        og_image: "/images/camera-dji-pocket-4.jpg",
        created_at: NOW_ISO,
        updated_at: NOW_ISO,
      },
    ],
    bookings: [
      {
        id: "bk-demo-1",
        booking_code: "HD2612-A8F1",
        camera_id: "cam-dji-pocket-4",
        camera_name: "DJI Osmo Pocket 4",
        customer_name: "Nguyễn Minh Khoa",
        customer_phone: "0905 412 889",
        customer_zalo: "0905412889",
        customer_id_note: "Đã chụp CCCD",
        start_date: offsetDate(0),
        end_date: offsetDate(1),
        pickup_time: "07:30",
        return_time: "20:00",
        rental_days: 2,
        addons: ["addon-mic"],
        total_price: 560000,
        deposit_amount: 500000,
        deposit_paid: true,
        delivery_method: "pickup",
        status: "picked_up",
        customer_note: "Đi Sơn Trà và Hội An 2 ngày, cần mic rời.",
        admin_note: "Đã giao đủ combo + thẻ 128GB + mic DJI.",
        source: "zalo",
        created_at: NOW_ISO,
        updated_at: NOW_ISO,
      },
      {
        id: "bk-demo-2",
        booking_code: "HD2612-C3D2",
        camera_id: "cam-fujifilm-xt3",
        camera_name: "Fujifilm X-T3",
        customer_name: "Lê Ngọc Trâm",
        customer_phone: "0934 778 102",
        customer_zalo: "0934778102",
        start_date: offsetDate(2),
        end_date: offsetDate(4),
        pickup_time: "08:00",
        return_time: "21:00",
        rental_days: 3,
        addons: ["addon-delivery"],
        total_price: 800000,
        deposit_amount: 500000,
        deposit_paid: true,
        delivery_method: "delivery",
        delivery_address: "Khách sạn gần biển Mỹ Khê, Võ Nguyên Giáp",
        status: "confirmed",
        customer_note: "Nhờ shop cài sẵn công thức Classic Chrome ạ!",
        admin_note: "Đã nhận cọc giữ lịch 300k qua chuyển khoản.",
        source: "website",
        created_at: NOW_ISO,
        updated_at: NOW_ISO,
      },
      {
        id: "bk-demo-3",
        booking_code: "HD2612-K9P4",
        camera_id: "cam-canon-r50",
        camera_name: "Canon EOS R50",
        customer_phone: "0988 221 540",
        customer_name: "Phạm Gia Huy",
        customer_zalo: "0988221540",
        start_date: offsetDate(3),
        end_date: offsetDate(3),
        pickup_time: "09:00",
        return_time: "19:30",
        rental_days: 1,
        addons: [],
        total_price: 250000,
        deposit_amount: 500000,
        deposit_paid: false,
        delivery_method: "pickup",
        status: "pending",
        customer_note: "Chụp ảnh tốt nghiệp tại công viên APEC.",
        admin_note: "Chờ gọi xác nhận giờ ghé lấy máy.",
        source: "website",
        created_at: NOW_ISO,
        updated_at: NOW_ISO,
      },
    ],
    posts: [
      {
        id: "post-1",
        title:
          "Kinh Nghiệm Thuê DJI Pocket 4 Đà Nẵng: Test Máy, Chọn Thẻ Nhớ & 5 Góc Quay Triệu View",
        slug: "kinh-nghiem-thue-dji-pocket-4-da-nang",
        excerpt:
          "Tất tần tật kinh nghiệm thuê DJI Pocket 4 tại Đà Nẵng cho chuyến du lịch 3N2Đ: cách kiểm tra gimbal 3 trục, mẹo quay đêm Cầu Rồng không bị nhiễu và bảng giá mới nhất.",
        content: `## Vì sao DJI Pocket 4 là chiếc máy đáng thuê nhất khi đi Đà Nẵng?

Nếu bạn chỉ muốn mang một chiếc túi đeo chéo nhỏ gọn đi hết **Bán đảo Sơn Trà, Cầu Rồng, Bà Nà Hills và Phố cổ Hội An**, việc cầm một bộ máy lớn + gimbal rời rất nhanh mỏi tay. Khi **thuê DJI Pocket 4 Đà Nẵng**, bạn chỉ mất đúng 1 giây rút máy khỏi túi là đã bắt trọn khoảnh khắc hoàng hôn trên biển Mỹ Khê.

### 1. Kiểm tra nhanh 4 điểm trước khi nhận máy

- **Trục gimbal 3 chiều:** Xoay máy nhẹ qua trái/phải, gật lên xuống để đảm bảo motor chạy êm, không rung giật.
- **Mắt kính & màn hình xoay:** Kiểm tra mặt kính camera sạch trong, không xước để quay ngược nắng hoàng hôn không bị lóa.
- **Thẻ nhớ chuẩn U3/V30:** Quay 4K 60fps/120fps đòi hỏi thẻ tốc độ ghi cao. Tại Hạt Dẻ Camera, gói thuê đã kèm sẵn thẻ 128GB V30 đã format sạch.
- **Ứng dụng DJI Mimo:** Cài sẵn app trên điện thoại để tải clip về đăng TikTok/Reels ngay trong chuyến đi.

## 5 góc quay cực ăn tiền với DJI Pocket 4 tại Đà Nẵng

1. **Đường ven biển Hoàng Sa – Đỉnh Bàn Cờ (06:00 – 08:00):** Bật chế độ Follow mượt, quay cảnh nắng sớm xuyên qua rừng Sơn Trà.
2. **Bãi biển Mỹ Khê & Công viên Biển Đông:** Quay slow-motion 4K 120fps cảnh sóng biển và đàn bồ câu.
3. **Cầu Rồng phun lửa & Cầu Tình Yêu (20:30 – 21:30):** Bật chế độ Low-Light để giữ chi tiết đèn đêm sắc nét, hạn chế nhiễu hạt.
4. **Chợ Cồn & ẩm thực Thanh Khê:** Cầm tay gọn gàng quay POV ăn uống cực tự nhiên mà không gây ngại ngùng.
5. **Phố cổ Hội An lúc chạng vạng:** Xoay màn hình dọc 9:16 quay thước phim đèn lồng sẵn sàng đăng Reels.

> **Mẹo nhỏ từ Hạt Dẻ Camera:** Shop mở cửa từ **06:00 sáng đến 22:30 tối** ngay đường Phạm Văn Nghị, Thanh Khê (chỉ cách Sân bay Đà Nẵng ~5 phút). Bạn có thể ghé lấy máy từ sáng sớm để kịp đón bình minh Sơn Trà!`,
        cover_image: "/images/camera-dji-pocket-4.jpg",
        cover_alt: "Cho thuê DJI Osmo Pocket 4 tại Hạt Dẻ Camera Đà Nẵng",
        category: "Kinh nghiệm thuê máy",
        tags: ["DJI Pocket 4", "Vlog Đà Nẵng", "Kinh nghiệm thuê máy"],
        author_name: "Hạt Dẻ Camera",
        status: "published",
        is_featured: true,
        reading_time_minutes: 4,
        related_camera_ids: ["cam-dji-pocket-4"],
        focus_keyword: "thuê dji pocket 4 đà nẵng",
        seo_title: "Kinh Nghiệm Thuê DJI Pocket 4 Đà Nẵng: Test Máy & 5 Góc Quay Đẹp",
        seo_description:
          "Hướng dẫn chi tiết cách kiểm tra khi thuê DJI Pocket 4 Đà Nẵng, mẹo quay đêm Cầu Rồng sắc nét và lịch nhận máy sớm từ 06:00 tại Hạt Dẻ Camera.",
        canonical_url: "",
        og_image: "/images/camera-dji-pocket-4.jpg",
        noindex: false,
        published_at: offsetDate(-3) + "T08:00:00.000Z",
        created_at: NOW_ISO,
        updated_at: NOW_ISO,
      },
      {
        id: "post-2",
        title:
          "Nên Thuê Fujifilm X-T3 Hay Canon EOS R50 Khi Đi Du Lịch Đà Nẵng – Hội An?",
        slug: "so-sanh-fujifilm-xt3-va-canon-r50-du-lich-da-nang",
        excerpt:
          "Phân vân giữa chất màu film hoài cổ của Fujifilm X-T3 và sự gọn nhẹ nịnh da của Canon EOS R50? Xem ngay bảng so sánh thực tế từ khách thuê tại Hạt Dẻ Camera.",
        content: `## Chọn máy nào cho đúng gu ảnh chuyến đi của bạn?

Đây là câu hỏi được khách nhắn tin hỏi **Hạt Dẻ Camera** nhiều nhất mỗi tuần. Cả **Fujifilm X-T3** lẫn **Canon EOS R50** đều là hai mẫu mirrorless APS-C cực kỳ đáng tiền khi **thuê máy ảnh Đà Nẵng**, nhưng mỗi chiếc lại tỏa sáng ở một phong cách rất riêng.

### Chọn Fujifilm X-T3 nếu bạn mê màu film & chụp phố cổ

- **Màu ảnh ăn liền:** Giả lập *Classic Chrome*, *Velvia* hay *Eterna* cực kỳ hợp tường vàng Hội An, biển xanh Sơn Trà và các quán cà phê tone gỗ.
- **Cảm giác cầm nắm:** Thân máy hợp kim chắc tay, vòng xoay cơ tốc độ / ISO mang lại cảm giác sáng tác rất đã tay.
- **Quay phim chất lượng cao:** 4K 60fps 10-bit sắc nét cho những thước phim điện ảnh.

### Chọn Canon EOS R50 nếu bạn ưu tiên gọn nhẹ & dễ chụp

- **Siêu nhẹ chỉ 375g:** Mang đi bộ cả ngày ở Bà Nà Hills hay dạo quanh sông Hàn không hề mỏi cổ.
- **Tông da trắng hồng tự nhiên:** Rất hợp chụp chân dung cặp đôi, nhóm bạn nữ, ảnh kỷ yếu hoặc check-in cà phê.
- **Dễ làm quen trong 3 phút:** Màn hình xoay lật cảm ứng, lấy nét mắt tự động siêu nhạy, kể cả bạn chưa từng cầm máy ảnh rời vẫn chụp nét căng.

## Gợi ý nhanh theo lịch trình Đà Nẵng

- **Lịch trình Đà Nẵng – Hội An chụp ảnh nghệ thuật, màu film:** Ưu tiên **Fujifilm X-T3**.
- **Lịch trình gia đình / cặp đôi thích gọn nhẹ, dễ tự chụp:** Ưu tiên **Canon EOS R50**.
- **Lịch trình ưu tiên quay Vlog / TikTok di chuyển nhiều:** Chọn **DJI Osmo Pocket 4** (hoặc thuê combo 1 máy ảnh + 1 Pocket 4 sẽ có giá ưu đãi!).`,
        cover_image: "/images/hero-showcase.jpg",
        cover_alt: "So sánh Fujifilm X-T3 và Canon EOS R50 cho thuê tại Đà Nẵng",
        category: "So sánh thiết bị",
        tags: ["Fujifilm X-T3", "Canon EOS R50", "Du lịch Hội An"],
        author_name: "Hạt Dẻ Camera",
        status: "published",
        is_featured: true,
        reading_time_minutes: 4,
        related_camera_ids: ["cam-fujifilm-xt3", "cam-canon-r50"],
        focus_keyword: "thuê máy ảnh đà nẵng",
        seo_title: "So Sánh Fujifilm X-T3 & Canon R50: Nên Thuê Máy Ảnh Đà Nẵng Nào?",
        seo_description:
          "So sánh thực tế Fujifilm X-T3 và Canon EOS R50 khi thuê máy ảnh Đà Nẵng đi du lịch Hội An, Sơn Trà. Xem ưu nhược điểm và giá thuê mới nhất tại Hạt Dẻ Camera.",
        canonical_url: "",
        og_image: "/images/hero-showcase.jpg",
        noindex: false,
        published_at: offsetDate(-7) + "T09:00:00.000Z",
        created_at: NOW_ISO,
        updated_at: NOW_ISO,
      },
      {
        id: "post-3",
        title:
          "3 Công Thức Màu Film Fujifilm X-T3 Chụp Biển Mỹ Khê & Phố Cổ Hội An Đẹp Không Cần Sửa",
        slug: "cong-thuc-mau-film-fujifilm-xt3-da-nang-hoi-an",
        excerpt:
          "Tổng hợp 3 bộ Film Simulation Recipe được Hạt Dẻ Camera cài sẵn trên Fujifilm X-T3 cho nắng biển Đà Nẵng, tường vàng Hội An và quán cà phê buổi chiều.",
        content: `## Chụp JPEG ăn liền — Chép qua điện thoại là đăng ngay

Một trong những lý do khách du lịch thích **thuê Fujifilm X-T3 Đà Nẵng** tại Hạt Dẻ Camera là tụi mình đã cài sẵn 3 công thức màu film (Custom Settings C1, C2, C3) cực hợp ánh sáng miền Trung.

### C1 · Nắng Biển Classic Chrome (Mỹ Khê – Sơn Trà)

- **Film Simulation:** Classic Chrome
- **Grain Effect:** Weak
- **White Balance:** Daylight (R:+2, B:-3)
- **Highlight / Shadow:** -1 / +1 · **Color:** +2

Tông biển lên màu xanh ngọc trầm sâu, bầu trời mịn màng và làn da vẫn giữ sắc ấm rất tự nhiên.

### C2 · Nắng Vàng Hội An (Phố cổ buổi chiều 15:30 – 17:30)

- **Film Simulation:** Classic Chrome / Astia
- **White Balance:** Auto (R:+4, B:-4)
- **Dynamic Range:** DR400 để giữ chi tiết mái ngói rêu phong và bầu trời ngược nắng.

### C3 · Đêm Sông Hàn & Quán Cà Phê (Eterna Cinema)

- **Film Simulation:** Eterna / Cinema
- **Highlight / Shadow:** -2 / -1 · **Noise Reduction:** -2

Giữ vùng sáng đèn lồng và đèn cầu không bị cháy, mang lại cảm giác như ảnh cắt từ phim điện ảnh Hong Kong.

> Khi nhận máy tại **3655+5HF, Đ. Phạm Văn Nghị, Thanh Khê**, bạn chỉ cần xoay nhanh sang C1/C2/C3 theo gợi ý của shop là đã có bộ ảnh nghìn like mang về!`,
        cover_image: "/images/camera-fujifilm-xt3.jpg",
        cover_alt: "Công thức màu film cho Fujifilm X-T3 tại Đà Nẵng",
        category: "Góc ảnh & Preset",
        tags: ["Fujifilm X-T3", "Màu Film", "Hội An"],
        author_name: "Hạt Dẻ Camera",
        status: "published",
        is_featured: false,
        reading_time_minutes: 3,
        related_camera_ids: ["cam-fujifilm-xt3"],
        focus_keyword: "thuê fujifilm xt3 đà nẵng",
        seo_title: "3 Công Thức Màu Film Khi Thuê Fujifilm X-T3 Đà Nẵng – Hội An",
        seo_description:
          "Khám phá 3 công thức màu film cài sẵn khi thuê Fujifilm X-T3 Đà Nẵng tại Hạt Dẻ Camera: chụp biển Mỹ Khê, phố cổ Hội An và đêm sông Hàn đẹp ăn liền.",
        canonical_url: "",
        og_image: "/images/camera-fujifilm-xt3.jpg",
        noindex: false,
        published_at: offsetDate(-12) + "T10:00:00.000Z",
        created_at: NOW_ISO,
        updated_at: NOW_ISO,
      },
    ],
  };
}
