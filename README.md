# Vbook-ext

Kho **253 extension cho vBook** do **Nahona** quản lý. [Xem danh mục JSON](plugin.json) · [Hướng dẫn phát triển](#cấu-trúc-của-extension)

## Thêm kho vào vBook

1. Sao chép đường dẫn bên dưới.
2. Trong vBook, mở phần quản lý extension, chọn thêm nguồn, dán đường dẫn rồi lưu.
3. Làm mới danh sách và chọn extension muốn cài.

```text
https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/plugin.json
```

Nếu đã thêm kho bằng đường dẫn này, bạn chỉ cần làm mới danh sách để xem các bản cập nhật.

> **Lưu ý về UAA (18+)**
> UAA Truyện Chữ và UAA Video yêu cầu đăng nhập. Máy chủ đăng nhập mặc định lần lượt là `api.t269yue1604.com` và `api.t26sep1601.com`. Chỉ nhập mật khẩu sau khi xác minh máy chủ với UAA.

## Danh sách extension

Mở từng nhóm để xem phiên bản và ngôn ngữ. Bấm vào tên để xem mã nguồn hoặc chọn **ZIP** để tải gói cài đặt. Ký hiệu **18+** dựa trên nhãn `nsfw` trong danh mục.

<details>
<summary><strong>Truyện chữ (70)</strong></summary>

| Extension | Tiếng | Phiên bản | Tải |
|---|---|---:|---|
| [17K Tiểu Thuyết](17k/) | Trung | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/17k/plugin.zip) |
| [85 Tiểu Thuyết](85novel/) | Trung | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/85novel/plugin.zip) |
| [Bút Hạ Văn Học](bxwx66/) | Trung | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/bxwx66/plugin.zip) |
| [Bút Thú Các 2bqg](2bqg/) | Trung | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/2bqg/plugin.zip) |
| [Bút Thú Các 5200](bqg9/) | Trung | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/bqg9/plugin.zip) |
| [Bút Thú Các 78](biquge78/) | Trung | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/biquge78/plugin.zip) |
| [Bút Thú Các 8tsw](8tsw/) | Trung | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/8tsw/plugin.zip) |
| [Bút Thú Các aibqu](aibqu/) | Trung | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/aibqu/plugin.zip) |
| [Bút Thú Các biqu520](biqu520/) | Trung | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/biqu520/plugin.zip) |
| [Bút Thú Các byqg](byqg/) | Trung | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/byqg/plugin.zip) |
| [Bút Thú Các conglianhao](conglianhao/) | Trung | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/conglianhao/plugin.zip) |
| [Bút Thú Các xbqg](xbqg/) | Trung | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/xbqg/plugin.zip) |
| [Bút Tiên Các](bixiange/) | Trung | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/bixiange/plugin.zip) |
| [E Truyện](etruyen/) | Việt | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/etruyen/plugin.zip) |
| [Exiled Rebels Truyện Dịch](exiledrebels/) | Anh | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/exiledrebels/plugin.zip) |
| [GoodNovel Truyện](goodnovel/) | Anh | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/goodnovel/plugin.zip) |
| [Gravity Tales Truyện Dịch](gravitytales/) | Anh | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/gravitytales/plugin.zip) |
| [Hoàng Kim Ốc Truyện](hjwzw/) | Trung | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/hjwzw/plugin.zip) |
| [Hòa Đồ Thư](hetushu/) | Trung | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/hetushu/plugin.zip) |
| [ISO Truyện Dịch](isotls/) | Anh | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/isotls/plugin.zip) |
| [Kakuyomu Tiểu Thuyết Nhật](kakuyomu/) | Nhật | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/kakuyomu/plugin.zip) |
| [Kiếm Hiệp](kiemhiep-net/) | Việt | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/kiemhiep-net/plugin.zip) |
| [Kiếm Hiệp Truyện](kiemhieptruyen/) | Việt | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/kiemhieptruyen/plugin.zip) |
| [KnoxT Truyện Dịch](knoxt/) | Anh | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/knoxt/plugin.zip) |
| [MoboReader Truyện](moboreader/) | Anh | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/moboreader/plugin.zip) |
| [Mê Truyện Chữ](metruyenchu/) | Việt | 7 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/metruyenchu/plugin.zip) |
| [Mê Truyện Hot](metruyenhot/) | Việt | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/metruyenhot/plugin.zip) |
| [Mộng Hoa Lâu (Truyenbiz)](truyenbiz/) | Việt | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/truyenbiz/plugin.zip) |
| [Novel Cave Truyện](novelcave/) | Anh | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/novelcave/plugin.zip) |
| [Novel Mania Truyện](novelmania/) | Bồ Đào Nha | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/novelmania/plugin.zip) |
| [NovelBuddy Truyện](novelbuddy/) | Anh | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/novelbuddy/plugin.zip) |
| [Novelgo Truyện](novelgo/) | Indonesia | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/novelgo/plugin.zip) |
| [NovelPing Truyện](novelping/) | Anh | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/novelping/plugin.zip) |
| [Nỗ Nỗ Thư Phường](kanunu8/) | Trung | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/kanunu8/plugin.zip) |
| [PawRead Truyện](pawread/) | Anh | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/pawread/plugin.zip) |
| [Phiêu Thiên Văn Học](piaotia/) | Trung | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/piaotia/plugin.zip) |
| [Quotev Truyện](quotev/) | Anh | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/quotev/plugin.zip) |
| [ReadNovelFull Truyện](readnovelfull/) | Anh | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/readnovelfull/plugin.zip) |
| [RuLit Truyện](rulit/) | Nga | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/rulit/plugin.zip) |
| [Syosetu Tiểu Thuyết Nhật](syosetu/) | Nhật | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/syosetu/plugin.zip) |
| [Thiên Thiên Văn Học](ttwxw/) | Trung | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/ttwxw/plugin.zip) |
| [Thư Viện Gutenberg](gutenberg/) | Anh | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/gutenberg/plugin.zip) |
| [Thư Viện Truyện](thuvientruyen/) | Việt | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/thuvientruyen/plugin.zip) |
| [Thất Tinh Văn Học](7xwx/) | Trung | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/7xwx/plugin.zip) |
| [Thế Giới Mới](thegioimoi/) | Việt | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/thegioimoi/plugin.zip) |
| [Toàn Bản Tiểu Thuyết](quanben-io/) | Trung | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/quanben-io/plugin.zip) |
| [Toàn Bản Tiểu Thuyết 5](quanben5/) | Trung | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/quanben5/plugin.zip) |
| [Toàn Bản Đồng Nhân Tiểu Thuyết](qbtr/) | Trung | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/qbtr/plugin.zip) |
| [Truyện 247](truyen247/) | Việt | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/truyen247/plugin.zip) |
| [Truyện Bách Hợp](truyenbachhop/) | Việt | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/truyenbachhop/plugin.zip) |
| [Truyện C](truyenc/) **18+** | Việt | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/truyenc/plugin.zip) |
| [Truyện Cổ Tích](cotich/) | Việt | 3 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/cotich/plugin.zip) |
| [Truyện Cổ Tích VN](truyencotich/) | Việt | 3 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/truyencotich/plugin.zip) |
| [Truyện Dịch Hay](truyendichhay/) **18+** | Việt | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/truyendichhay/plugin.zip) |
| [Truyện Dịch VN](truyendich-vn/) | Việt | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/truyendich-vn/plugin.zip) |
| [Truyện Hoàn](truyenhoan/) | Việt | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/truyenhoan/plugin.zip) |
| [Truyện Ngắn](truyenngan/) | Việt | 3 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/truyenngan/plugin.zip) |
| [Truyện Nova](truyennova/) | Việt | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/truyennova/plugin.zip) |
| [Truyện Online (Mưa Nhỏ)](truyenonline-net/) | Việt | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/truyenonline-net/plugin.zip) |
| [Truyện TV](tvtruyen/) | Việt | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/tvtruyen/plugin.zip) |
| [Truyện.info](truyen-info/) | Việt | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/truyen-info/plugin.zip) |
| [Tu Trân Truyện](tutrantruyen/) | Việt | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/tutrantruyen/plugin.zip) |
| [Tôi Đọc Truyện](toidoc/) | Việt | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/toidoc/plugin.zip) |
| [Vân Hiên Các Tiểu Thuyết](yunxuange/) | Trung | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/yunxuange/plugin.zip) |
| [Webnovel Việt](webnovel-vn/) | Việt | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/webnovel-vn/plugin.zip) |
| [WoopRead Truyện](woopread/) | Anh | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/woopread/plugin.zip) |
| [Ái Thư Bá Tiểu Thuyết](aishu8/) | Trung | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/aishu8/plugin.zip) |
| [Đắc Kỳ Tiểu Thuyết](deqitxt/) | Trung | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/deqitxt/plugin.zip) |
| [Đọc Ngôn Tình](docngontinh/) | Việt | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/docngontinh/plugin.zip) |
| [Đọc Truyện Việt](doctruyenviet/) | Việt | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/doctruyenviet/plugin.zip) |

</details>

<details>
<summary><strong>Truyện chữ Trung Quốc (20)</strong></summary>

| Extension | Tiếng | Phiên bản | Tải |
|---|---|---:|---|
| [22MT Truyện Trung](22mt/) | Trung | 3 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/22mt/plugin.zip) |
| [AAHHSS Truyện Trung](aahhss/) **18+** | Trung | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/aahhss/plugin.zip) |
| [Book18 Truyện Trung](book18/) **18+** | Trung | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/book18/plugin.zip) |
| [Bút Hạ Văn Học BXWXW](bxwxw/) | Trung | 1 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/bxwxw/plugin.zip) |
| [Bút Thú Các BQQUGE](bqquge/) | Trung | 1 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/bqquge/plugin.zip) |
| [Bút Thú Các ZZ](biqugezz/) | Trung | 2 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/biqugezz/plugin.zip) |
| [Douyin Tiểu Thuyết](douyinxs/) | Trung | 2 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/douyinxs/plugin.zip) |
| [H528 Truyện](h528/) **18+** | Trung | 3 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/h528/plugin.zip) |
| [Kỳ Thư Võng](gatxt/) | Trung | 1 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/gatxt/plugin.zip) |
| [LWXS Truyện Trung](lwxs/) | Trung | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/lwxs/plugin.zip) |
| [Phi Lô Tiểu Thuyết](faloo/) | Trung | 1 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/faloo/plugin.zip) |
| [RouRouWu Truyện Trung](rourouwu/) | Trung | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/rourouwu/plugin.zip) |
| [Sinodan Truyện Trung](sinodan/) **18+** | Trung | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/sinodan/plugin.zip) |
| [Tháp Độc Tiểu Thuyết](tadu/) | Trung | 1 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/tadu/plugin.zip) |
| [Tiêu Tương Thư Viện](xxsy/) | Trung | 1 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/xxsy/plugin.zip) |
| [Toàn Bản Tiểu Thuyết XS](quanben-xiaoshuo/) | Trung | 1 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/quanben-xiaoshuo/plugin.zip) |
| [Tấn Giang Văn Học Thành](jjwxc/) | Trung | 1 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/jjwxc/plugin.zip) |
| [VV Bút Thú Các](vvbiquge/) | Trung | 3 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/vvbiquge/plugin.zip) |
| [UAA Truyện Chữ](uaa-novel/) **18+** | Trung | 1 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/uaa-novel/plugin.zip) |
| [Đấu Phá Tiểu Thuyết Võng](doupoyandi/) | Trung | 1 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/doupoyandi/plugin.zip) |

</details>

<details>
<summary><strong>Truyện tranh (47)</strong></summary>

| Extension | Tiếng | Phiên bản | Tải |
|---|---|---:|---|
| [Cartoon18 Truyện Tranh](cartoon18/) **18+** | Trung | 3 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/cartoon18/plugin.zip) |
| [Drake Truyện Tranh](drakecomic/) | Anh | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/drakecomic/plugin.zip) |
| [FanFox Truyện Tranh](fanfox/) | Anh | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/fanfox/plugin.zip) |
| [Flame Truyện Tranh](flamecomics/) | Anh | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/flamecomics/plugin.zip) |
| [GANMA Truyện Tranh](ganma/) | Nhật | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/ganma/plugin.zip) |
| [HiveToons Truyện Tranh](hivetoons/) | Anh | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/hivetoons/plugin.zip) |
| [ILoveManga Truyện Tranh](ilovemanga/) | Anh | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/ilovemanga/plugin.zip) |
| [KadoKomi Truyện Tranh](comicwalker/) | Nhật | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/comicwalker/plugin.zip) |
| [Khoái Khán Truyện Tranh](kuaikan/) | Trung | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/kuaikan/plugin.zip) |
| [Khán Mạn Truyện Tranh](kanman/) | Trung | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/kanman/plugin.zip) |
| [Kiryuu Truyện Tranh](kiryuu/) | Indonesia | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/kiryuu/plugin.zip) |
| [Kurage Bunch Truyện Tranh](kuragebunch/) | Nhật | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/kuragebunch/plugin.zip) |
| [LxManga Truyện Tranh](lxmanga/) **18+** | Việt | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/lxmanga/plugin.zip) |
| [Manga18fx Truyện Tranh](manga18fx/) **18+** | Anh | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/manga18fx/plugin.zip) |
| [Mangabats Truyện Tranh](mangabats/) | Anh | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/mangabats/plugin.zip) |
| [MangaDistrict Truyện Tranh](mangadistrict/) **18+** | Anh | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/mangadistrict/plugin.zip) |
| [MangaForFree Truyện Tranh](mangaforfree/) **18+** | Anh | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/mangaforfree/plugin.zip) |
| [MangaFreak Truyện Tranh](mangafreak/) | Anh | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/mangafreak/plugin.zip) |
| [MangaGoku Truyện Tranh](mangagoku/) | Anh | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/mangagoku/plugin.zip) |
| [MangaHere Truyện Tranh](mangahere/) | Anh | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/mangahere/plugin.zip) |
| [MangaKatana Truyện Tranh](mangakatana/) | Anh | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/mangakatana/plugin.zip) |
| [Mangakoma Truyện Tranh](mangakoma/) | Nhật | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/mangakoma/plugin.zip) |
| [MangaNato GG Truyện Tranh](manganatogg/) | Anh | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/manganatogg/plugin.zip) |
| [MangaOwl Truyện Tranh](mangaowl/) **18+** | Anh | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/mangaowl/plugin.zip) |
| [MangaPanda Truyện Tranh](mangapanda/) | Anh | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/mangapanda/plugin.zip) |
| [Mangapill Truyện Tranh](mangapill/) | Anh | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/mangapill/plugin.zip) |
| [MangaRead Truyện Tranh](mangaread/) | Anh | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/mangaread/plugin.zip) |
| [MangaSushi Truyện Tranh](mangasushi/) | Anh | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/mangasushi/plugin.zip) |
| [MangaToon Truyện Tranh](mangatoon/) | Anh | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/mangatoon/plugin.zip) |
| [MangaTown Truyện Tranh](mangatown/) | Anh | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/mangatown/plugin.zip) |
| [ManhuaPlus Truyện Tranh](manhuaplus/) | Anh | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/manhuaplus/plugin.zip) |
| [ManhuaVN2 Truyện Tranh](manhuavn2/) | Việt | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/manhuavn2/plugin.zip) |
| [Manhwa18CC Truyện Tranh](manhwa18cc/) **18+** | Anh | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/manhwa18cc/plugin.zip) |
| [ManhwaDen Truyện Tranh](manhwaden/) **18+** | Anh | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/manhwaden/plugin.zip) |
| [Mgeko Truyện Tranh](mgeko/) | Anh | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/mgeko/plugin.zip) |
| [Shonen Jump+ Truyện Tranh](shonenjumpplus/) | Nhật | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/shonenjumpplus/plugin.zip) |
| [Sunday Webry Truyện Tranh](sundaywebry/) | Nhật | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/sundaywebry/plugin.zip) |
| [Tapas Truyện Tranh](tapas/) | Anh | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/tapas/plugin.zip) |
| [Tonari no Young Jump Truyện Tranh](tonarinoyj/) | Nhật | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/tonarinoyj/plugin.zip) |
| [Truyện Tranh Comic DAYS](comicdays/) | Nhật | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/comicdays/plugin.zip) |
| [Truyện Tranh Earth Star](comicearthstar/) | Nhật | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/comicearthstar/plugin.zip) |
| [Vortex Scans Truyện Tranh](vortexscans/) | Anh | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/vortexscans/plugin.zip) |
| [WEBTOON Truyện Tranh](webtoons/) | Anh | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/webtoons/plugin.zip) |
| [Zet Truyện Tranh](zettruyen/) | Việt | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/zettruyen/plugin.zip) |
| [ZinManga Truyện Tranh](zinmanga/) | Anh | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/zinmanga/plugin.zip) |
| [Đông Mạn Truyện Tranh](dongmanmanhua/) | Trung | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/dongmanmanhua/plugin.zip) |
| [Động Mạn Ốc DM5](dm5/) | Trung | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/dm5/plugin.zip) |

</details>

<details>
<summary><strong>Video (70)</strong></summary>

| Extension | Tiếng | Phiên bản | Tải |
|---|---|---:|---|
| [91 Phim Ngắn AI](91dj1/) **18+** | Trung | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/91dj1/plugin.zip) |
| [91 Phim Ngắn Người Lớn](91crdj/) **18+** | Trung | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/91crdj/plugin.zip) |
| [Aki Anime](akianime/) | Trung | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/akianime/plugin.zip) |
| [Anime TV Việt](animetvn/) | Việt | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/animetvn/plugin.zip) |
| [Anitaku Anime](anitaku-io/) | Anh | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/anitaku-io/plugin.zip) |
| [Bilu TV](bilutv/) | Việt | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/bilutv/plugin.zip) |
| [Bilu TV Online](bilutv-online/) | Việt | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/bilutv-online/plugin.zip) |
| [Blender Phim](blender-video/) | Anh | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/blender-video/plugin.zip) |
| [Dramacool](dramacool-site/) | Anh | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/dramacool-site/plugin.zip) |
| [Dramacool OR.AT](dramacool-orat/) | Anh | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/dramacool-orat/plugin.zip) |
| [Dramacool SR](dramacool-sr/) | Anh | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/dramacool-sr/plugin.zip) |
| [ESO Phim Thiên Văn](eso/) | Anh | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/eso/plugin.zip) |
| [FlexTV Phim Ngắn](flextv/) | Anh | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/flextv/plugin.zip) |
| [Girigiri Động Mạn](girigiri/) | Trung | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/girigiri/plugin.zip) |
| [Gogoanime BY](gogoanime-by/) | Anh | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/gogoanime-by/plugin.zip) |
| [Gogoanime Top](gogoanime-top/) | Anh | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/gogoanime-top/plugin.zip) |
| [GoodShort Phim Ngắn](goodshort/) | Anh | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/goodshort/plugin.zip) |
| [HH3D Company Hoạt Hình](hh3d-company/) | Việt | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/hh3d-company/plugin.zip) |
| [HH3D Top Hoạt Hình](hh3d-top/) | Việt | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/hh3d-top/plugin.zip) |
| [Hoàng Quả Phim Ngắn AI](huangguoai/) **18+** | Trung | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/huangguoai/plugin.zip) |
| [Hoàng Đào Phim Ngắn](aihuangdou/) **18+** | Trung | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/aihuangdou/plugin.zip) |
| [HydraHD Phim](hydrahd/) | Anh | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/hydrahd/plugin.zip) |
| [Hảo Phiến Tuyển Chọn](haopian/) | Trung | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/haopian/plugin.zip) |
| [Hồng Quả Phim Ngắn](hongguo/) | Trung | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/hongguo/plugin.zip) |
| [Kho Lưu Trữ Internet - Phim](archive-org-video/) | Anh | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/archive-org-video/plugin.zip) |
| [Khán Phiến Cuồng Nhân](kpkuang/) | Trung | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/kpkuang/plugin.zip) |
| [Khả Khả Phim Ảnh](keke/) | Trung | 1 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/keke/plugin.zip) |
| [KissAsian](kissasian-site/) | Anh | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/kissasian-site/plugin.zip) |
| [KissAsian Top](kissasian-top/) | Anh | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/kissasian-top/plugin.zip) |
| [KissKH Phim](kisskh/) | Anh | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/kisskh/plugin.zip) |
| [KK Phim](kkphim/) | Việt | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/kkphim/plugin.zip) |
| [Kịch Trường TV](juchangtv/) | Trung | 1 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/juchangtv/plugin.zip) |
| [MakerTube Phim](makertube/) | Anh | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/makertube/plugin.zip) |
| [MoboReels Phim Ngắn](moboreels/) | Anh | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/moboreels/plugin.zip) |
| [MX Động Mạn](mxdm/) | Trung | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/mxdm/plugin.zip) |
| [MyAsianTV Phim Châu Á](myasiantv/) | Anh | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/myasiantv/plugin.zip) |
| [Mèo Netflix Phim](ncat/) | Trung | 1 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/ncat/plugin.zip) |
| [Một Phim](motphim/) | Việt | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/motphim/plugin.zip) |
| [NASA Ảnh Và Phim](nasa-images/) | Anh | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/nasa-images/plugin.zip) |
| [Ngoạn Vật Cộng Đồng](wanwuu/) **18+** | Trung | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/wanwuu/plugin.zip) |
| [Như Ý Phim](rysp/) | Trung | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/rysp/plugin.zip) |
| [Nại Phi Công Xưởng](netflixgc/) | Trung | 1 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/netflixgc/plugin.zip) |
| [Nỗ Nỗ Rạp Phim](nnyy/) | Trung | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/nnyy/plugin.zip) |
| [OmoFun Động Mạn](omofun/) | Trung | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/omofun/plugin.zip) |
| [PeerTube TV](peertube-tv/) **18+** | Anh | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/peertube-tv/plugin.zip) |
| [Phi Thố Phim Ảnh](feitu/) | Trung | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/feitu/plugin.zip) |
| [Phim 3S](phim3s/) | Việt | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/phim3s/plugin.zip) |
| [Phim Gì](phimgi/) | Việt | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/phimgi/plugin.zip) |
| [Phim Gì Online](phimgi-online/) | Việt | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/phimgi-online/plugin.zip) |
| [PhimFun](phimfun-net/) | Việt | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/phimfun-net/plugin.zip) |
| [PhimFun TV](phimfun-tv/) | Việt | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/phimfun-tv/plugin.zip) |
| [Phiên Gia Động Mạn](fqdm/) | Trung | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/fqdm/plugin.zip) |
| [PPnix Phim](ppnix/) | Trung | 1 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/ppnix/plugin.zip) |
| [Quang Tốc Phim Ảnh](yingshiso/) | Trung | 1 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/yingshiso/plugin.zip) |
| [ReelShort Phim Ngắn](reelshort/) | Anh | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/reelshort/plugin.zip) |
| [Rổ Phim HD](rophimhd/) | Việt | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/rophimhd/plugin.zip) |
| [Spectra Phim](spectra-video/) **18+** | Anh | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/spectra-video/plugin.zip) |
| [StardustTV Phim Ngắn](stardusttv/) | Anh | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/stardusttv/plugin.zip) |
| [Sở Môn Phim Ảnh](chumenys/) | Trung | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/chumenys/plugin.zip) |
| [TED Bài Nói](ted/) | Anh | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/ted/plugin.zip) |
| [Thư Viện Quốc Hội Mỹ - Phim](loc/) | Anh | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/loc/plugin.zip) |
| [TILvids Phim](tilvids/) | Anh | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/tilvids/plugin.zip) |
| [XDM Động Mạn](xdmdm/) | Trung | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/xdmdm/plugin.zip) |
| [Xem Phim](xemphim-site/) | Việt | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/xemphim-site/plugin.zip) |
| [ZIP0 Phim Ảnh](zip0/) | Trung | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/zip0/plugin.zip) |
| [Đản Đản Tán Rạp Phim](dandanzan/) | Trung | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/dandanzan/plugin.zip) |
| [Độc Bá Khố Phim](dbku/) | Trung | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/dbku/plugin.zip) |
| [Ảnh Tượng Tinh Cầu](yxxq/) | Trung | 1 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/yxxq/plugin.zip) |
| [Ảnh Tịch Phim](yingxi/) | Trung | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/yingxi/plugin.zip) |
| [UAA Video](uaa-video/) **18+** | Trung | 1 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/uaa-video/plugin.zip) |

</details>

<details>
<summary><strong>Dịch thuật (1)</strong></summary>

ChatGPT Translate [Fast] có thể dùng Baidu làm phương án dự phòng khi dịch mục lục và thông tin truyện. Tránh gửi nội dung riêng tư cho các dịch vụ này.

| Extension | Hướng dịch | Phiên bản | Tải |
|---|---|---:|---|
| [ChatGPT Translate [Fast]](chatgpt-translate-fast/) | Trung → Việt | 2 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/chatgpt-translate-fast/plugin.zip) |

</details>

<details>
<summary><strong>Âm thanh (11)</strong></summary>

| Extension | Tiếng | Phiên bản | Tải |
|---|---|---:|---|
| [Apple Podcast](apple-podcasts/) | Anh | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/apple-podcasts/plugin.zip) |
| [Kho Lưu Trữ Internet - Audio](archive-org-audio/) | Anh | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/archive-org-audio/plugin.zip) |
| [Kênh Truyện Ma](kenhtruyenma/) | Việt | 3 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/kenhtruyenma/plugin.zip) |
| [LibriVox Sách Nói](librivox/) | Anh | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/librivox/plugin.zip) |
| [Nghe Truyện Ma](nghetruyenma/) | Việt | 3 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/nghetruyenma/plugin.zip) |
| [Nghe Truyện VN](nghetruyen/) | Việt | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/nghetruyen/plugin.zip) |
| [SomaFM Nhạc](somafm/) | Anh | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/somafm/plugin.zip) |
| [Sách Nói Online](sachnoi/) | Việt | 3 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/sachnoi/plugin.zip) |
| [TED Bài Nói - Audio](ted-talks-audio/) | Anh | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/ted-talks-audio/plugin.zip) |
| [This American Life Podcast](this-american-life/) | Anh | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/this-american-life/plugin.zip) |
| [Thư Viện Sách Nói Mở](openrightslibrary/) | Anh | 5 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/openrightslibrary/plugin.zip) |

</details>

<details>
<summary><strong>Tin tức (23)</strong></summary>

| Extension | Tiếng | Phiên bản | Tải |
|---|---|---:|---|
| [24H Tin Tức](24h/) | Việt | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/24h/plugin.zip) |
| [aFamily Tin Tức](afamily/) | Việt | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/afamily/plugin.zip) |
| [Al Jazeera Tin Tức](aljazeera/) | Anh | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/aljazeera/plugin.zip) |
| [Ars Technica Tin Tức](arstechnica/) | Anh | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/arstechnica/plugin.zip) |
| [BBC Tin Tức](bbc/) | Anh | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/bbc/plugin.zip) |
| [CafeBiz Tin Tức](cafebiz/) | Việt | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/cafebiz/plugin.zip) |
| [CafeF Tin Tức](cafef/) | Việt | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/cafef/plugin.zip) |
| [CNA Tin Tức](cna/) | Anh | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/cna/plugin.zip) |
| [DW Tiếng Anh](dw-en/) | Anh | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/dw-en/plugin.zip) |
| [Dân Trí](dantri/) | Việt | 3 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/dantri/plugin.zip) |
| [GenK Tin Tức](genk/) | Việt | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/genk/plugin.zip) |
| [Kênh 14](kenh14/) | Việt | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/kenh14/plugin.zip) |
| [Nhân Dân](nhandan/) | Việt | 3 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/nhandan/plugin.zip) |
| [NPR Tin Tức](npr/) | Anh | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/npr/plugin.zip) |
| [Soha Tin Tức](soha/) | Việt | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/soha/plugin.zip) |
| [Thanh Niên](thanhnien/) | Việt | 3 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/thanhnien/plugin.zip) |
| [The Conversation Tin Tức](the-conversation/) | Anh | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/the-conversation/plugin.zip) |
| [The Guardian Tin Tức](the-guardian/) | Anh | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/the-guardian/plugin.zip) |
| [Tiền Phong](tienphong/) | Việt | 3 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/tienphong/plugin.zip) |
| [Tuổi Trẻ](tuoitre/) | Việt | 3 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/tuoitre/plugin.zip) |
| [VietnamPlus Tiếng Anh](vietnamplus-en/) | Anh | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/vietnamplus-en/plugin.zip) |
| [VnExpress Quốc Tế](vnexpress-en/) | Anh | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/vnexpress-en/plugin.zip) |
| [VnExpress Tin Tức](vnexpress/) | Việt | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/vnexpress/plugin.zip) |

</details>

<details>
<summary><strong>Diễn đàn (11)</strong></summary>

| Extension | Tiếng | Phiên bản | Tải |
|---|---|---:|---|
| [Diễn Đàn Cloudflare](community-cloudflare/) | Anh | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/community-cloudflare/plugin.zip) |
| [Diễn Đàn Discourse Meta](meta-discourse/) | Anh | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/meta-discourse/plugin.zip) |
| [Diễn Đàn Elastic](discuss-elastic/) | Anh | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/discuss-elastic/plugin.zip) |
| [Diễn Đàn GitLab](forum-gitlab/) | Anh | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/forum-gitlab/plugin.zip) |
| [Diễn Đàn Obsidian](forum-obsidian/) | Anh | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/forum-obsidian/plugin.zip) |
| [Diễn Đàn Python](discuss-python/) | Anh | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/discuss-python/plugin.zip) |
| [Diễn Đàn Rust](rust-users/) | Anh | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/rust-users/plugin.zip) |
| [Diễn Đàn Unity](unity-discussions/) | Anh | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/unity-discussions/plugin.zip) |
| [Hacker News Diễn Đàn](hackernews/) | Anh | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/hackernews/plugin.zip) |
| [Lobsters Diễn Đàn](lobsters/) | Anh | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/lobsters/plugin.zip) |
| [Tinh Tế](tinhte/) | Việt | 4 | [ZIP](https://raw.githubusercontent.com/SoulGodEve9x9/Vbook-ext/Nahona/tinhte/plugin.zip) |

</details>

---

# Cấu trúc của extension

## Thông tin extension
- Tạo một tệp với tên `plugin.json` vào thư mục của extensions, cấu trúc của tệp có dạng như sau
```json
{
  "metadata": {
    "name": "<Tên của extension>",
    "author": "<Tên tác giả>",
    "version": 1,
    "source": "<Địa chỉ trang nguồn>",
    "regexp": "<RegExp khớp với URL của trang truyện>",
    "description": "<Mô tả về extension>",
    "locale": "<Quốc gia áp dụng của extension - Ex: vi_VN, en_US, zh_CN>",
    "tag": "<Thêm nsfw nếu là trang 18+>",
    "type": "<Thể loại của extension, comic/novel/chinese_novel>"
  },
  "script": {
    "home": "<Tên script trang home (không bắt buộc)>",
    "genre": "<Tên script danh sách thể loại, nếu không có thì không thêm>",
    "detail": "<Tên script thông tin truyện (bắt buộc)>",
    "search": "<Tên script tìm kiếm truyện (không bắt buộc)>",
    "page": "<Tên script danh sách trang của mục luc (không bắt buộc)>",
    "toc": "<Tên script mục lục (bắt buộc)>",
    "chap": "<Tên script nội dung chương (bắt buộc)>"
  }
}
```
## Icon extension
- Tạo một ảnh `icon.png` trong thư mục của extension
## Script extension
- Tạo các tệp script đặt tại thư mục `src` của extension

# Cấu trúc script

```javascript

// home trả về các tab hiển thị ở phần khám phá
// home.js
function execute() {
    return Response.success([
        {title, input, script},
    ]);
}
// title: Tiêu đề hiển thị
// script: script dùng để lấy content
// input: Giá trị đầu vào của script

// Kết quả của home.js sẽ gọi sang script với ở đây ví dụ tên file là homecontent.js
// url = input
// page = <rỗng>
// homecontent.js - page đầu
function execute(url, page) {
    return Response.success([
        { name, link, host, cover, description }
    ], next);
}
// name: Tên truyện
// link: url của truyện
// host:<optional> domain của link, nếu link đã bao gồm domain thì không cần
// cover: url của ảnh cover
// description: mô tả thêm

// Kết quả của page đầu sẽ tiếp tục làm input của page tiếp theo
// url = input từ home.js
// page = next trả về từ page đầu, trường hợp next = <rỗng> hoặc null sẽ dừng load
// homecontent.js - page 2
function execute(url, page) {
    return Response.success([
        { name, link, host, cover, description }
    ], next);
}
```

```javascript
// genre trả về danh sách các thể loại
// genre.js
function execute() {
    return Response.success([
        {title, input, script},
    ]);
}
// title: Tiêu đề hiển thị
// script: script dùng để lấy content
// input: Giá trị đầu vào của script

// Kết quả của genre.js sẽ gọi sang script với ở đây ví dụ tên file là genrecontent.js
// url = input
// page = <rỗng>
// genrecontent.js - page đầu
function execute(url, page) {
    return Response.success([
        { name, link, host, cover, description }
    ], next);
}
// name: Tên truyện
// link: url của truyện
// host:<optional> domain của link, nếu link đã bao gồm domain thì không cần
// cover: url của ảnh cover
// description: mô tả thêm

// Kết quả của page đầu sẽ tiếp tục làm input của page tiếp theo
// url = input từ genre.js
// page = next trả về từ page đầu, trường hợp next = <rỗng> hoặc null sẽ dừng load
// genrecontent.js - page 2
function execute(url, page) {
    return Response.success([
        { name, link, host, cover, description }
    ], next);
}
```

```javascript
// detail: Lấy thông tin hiển thị của truyện
// detail.js
// url: url của truyện, url sẽ tự động được bỏ ký tự / ở cuối
function execute(url) {
    return Response.success(
        {
            name,
            cover,
            host,
            author,
            description,
            detail,
            ongoing,
            genres: [{ title, input, script }],
            suggests: [{ title, input, script }],
            comments: [{ title, input, script }],
        }
    );
}
// name: Tên truyện
// cover: Url cover
// host: domain của trang
// author: Tên tác giả
// description: Mô tả của truyện
// detail: Thông tin của truyện
// ongoing: true/false, Trạng thái đang ra của truyện
// genres: <optional>: Trả về list script genre của truyện, cách dùng tương tự mục list genre
// suggests: <optional>: Trả về list script truyện liên quan, cách dùng tương tự phần genre
// comments: <optional>: Trả về list script comments
// comment.js
// function execute(input, next) {
//     return Response.success([
//         {name, content, description}
//     ], next);
// }

```

```javascript
// search trả về kết quả tìm kiếm, trường hợp không có sẽ dùng google seach
// search.js
// key = key search
// page = <rỗng>
// search.js - page đầu
function execute(key, page) {
    return Response.success([
        { name, link, host, cover, description }
    ], next);
}
// name: Tên truyện
// link: url của truyện
// host:<optional> domain của link, nếu link đã bao gồm domain thì không cần
// cover: url của ảnh cover
// description: mô tả thêm

// Kết quả của page đầu sẽ tiếp tục làm input của page tiếp theo
// key = key search
// page = next trả về từ page đầu, trường hợp next = <rỗng> hoặc null sẽ dừng load
// search.js - page 2
function execute(key, page) {
    return Response.success([
        { name, link, host, cover, description }
    ], next);
}

```

```javascript
// page trả về danh sách các trang của mục lục nếu mục lục được phân thành nhiều trang
// page.js
// url = url truyện giống detail
function execute(url) {
    return Response.success([page1, page2]);
}

```

```javascript
// toc: Trả về mục lục trên từng page
// toc.js
// url: path trả về từ page, nếu không có page thì url là url giống ở detail
function execute(url) {
    return Response.success([
        { name, url, host }
    ]);
}
// name: Tên chương
// url: url của chương
// host:<optional> domain của url, nếu url đã bao gồm domain thì không cần
```

```javascript
// chap: trả về nội dung của chương truyện
// chap.js
// url: url trả về từ toc
function execute(url) {
    return Response.success(content);
}
```

# Các function bổ trợ

## Javascript
- Http request

```javascript
var response = fetch(url) // GET equest http return Response
var response = fetch(url, {
  method: "POST", // GET, POST, PUT, DELETE, PATCH
  headers: {
    "aaa": "xxx",
    "bbb": "yyy"
  },
  body: {
    "aaa": "xxx",
    "bbb": "yyy"
  }
}) // Full request http với options return Response
let status = response.status; // Http status code
let isSuccess = response.ok; // Check request success (status >= 200 && status < 300)
let headers = response.headers; // Trả về header của response

let doc = response.html() // Trả về response request dạng Document object
let doc = response.html(charset) // Trả về response request dạng Document object
let text = response.text() // Trả về response request dạng string
let text = response.text(charset) // Trả về response request dạng string
let json = response.json() // Trả về response request dạng JSONObject
```

- Html parse

```javascript
Html.parse(text) // Chuyển html text sang Document object
Html.clean(text, ["div", "p"]) // Clean html trừ các thẻ được liệt kê
```

Document selector using [jsoup](https://jsoup.org/cookbook/extracting-data/selector-syntax)

- Response

```javascript
Response.success(data) // Trả về response thành công với data
Response.success(data, data2) // Trả về response thành công với data, data2
Response.error(message) // Trả về response thất bại với nội dung lỗi
```

-- Browser

```javascript
var browser = Engine.newBrowser() // Khởi tạo browser
browser.launch(url, timeout) // Mở trang web với timeout, trả về Document object
browser.callJs(script, waitTime) // Gọi Javascript function trên trang với waitTime, trả về Document object
browser.urls() // Trả về các url đã request trên trang
browser.waitUrl(urls,  timeout) // Đợi urls load với timeout
browser.html() // Trả về Document object của trang web
browser.close() // Đóng browser khi đã xử lý xong
```

-- Other
```javascript
Console.log() // Log data in tab logcat
load('filename.js') // Load file js
```

# Test extension
- PC cài Java phiên bản 1.8 trở lên
- Kết nối điện thoại và PC cùng 1 mạng lan.
- Trên điện thoại chạm 7 lần vào tên phiên bản để mở tính năng nhà phát triển
  
  ![Version app](tutorial/1.jpg)
- Bật `chế độ nhà phát triển` để lấy IP của điện thoại.

![IP](tutorial/2.jpg)

- Nhập IP vào tool trên PC

![IP](tutorial/3.png)
