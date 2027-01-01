load('config.js');
// Fanqie-style discover page: Biên tập đề cử (horizontal_list, bìa truyện),
// Bảng xếp hạng (chỉ khi site có mục rank/hot thật), Thể loại (chip từ link
// thể loại thật trên trang), Cập nhật gần đây (grid, chương mới trong
// description khi card có ghi). Mọi mục đều lấy từ dữ liệu thật của site.
function moreList(name, input) {
    return { type: "list", name: name, script: "search.js", input: input };
}
function coverFirst(items) {
    let withCover = [];
    for (let i = 0; i < items.length; i++) if (items[i].cover) withCover.push(items[i]);
    return withCover.length >= 6 ? withCover : items;
}
function genreChips(doc) {
    let chips = [];
    let seen = {};
    doc.select("a[href]").forEach(function (a) {
        if (chips.length >= 24) return;
        let href = a.attr("href") || "";
        let title = cleanText(a.text());
        if (!title || title.length > 40) return;
        if (!isGenreHref(href)) return;
        if (/^(tất cả|all|genres?|thể loại|categories|category|danh sách|see all|xem tất cả|view all)$/i.test(title)) return;
        if (/^[$#]/.test(title) || /^\d+$/.test(title)) return;
        if (/\/sort\/[^\/]+\.html$/i.test(href)) return; // kanman sort pages list via JS, parse empty
        let input = pathOf(absUrl(href, BASE_URL));
        if (!input || input === GENRE_PATH || seen[input]) return;
        seen[input] = true;
        chips.push({ name: title, action: moreList(title, input) });
    });
    return chips;
}
function rankInputOf(doc) {
    let best = "";
    let bestScore = 0;
    doc.select("a[href]").forEach(function (a) {
        let href = a.attr("href") || "";
        if (!href || /^(javascript:|#|mailto:)/i.test(href) || href.indexOf("#") !== -1) return;
        let abs = absUrl(href, BASE_URL);
        let path = pathOf(abs);
        if (DETAIL_RE.test(path)) return;
        if (typeof EXCLUDE_RE !== "undefined" && EXCLUDE_RE && EXCLUDE_RE.test(path)) return;
        let text = cleanText(a.text());
        if (text.length > 40) return;
        let hay = (path + " " + text).toLowerCase();
        let score = 0;
        if (/(rank|ranking|leaderboard|paihang|bang-xep-hang|xep-hang)/.test(hay)) score = 5;
        else if (/(most[-_/ ]?(viewed|read|popular)|popular|trending|top[-_/ ]?(manga|comic|manhwa|manhua|truyen|webtoon))/.test(hay)) score = 4;
        else if (/^(hot|top|popular|trending|ranking|rank|xếp hạng|bảng xếp hạng|nổi bật|phổ biến|đề cử|热门|排行|人气|推荐|ランキング|人気)$/i.test(text)) score = 3;
        else if (/(^|\/)(hot|top|popular|trending)(\/|$)/.test(path)) score = 3;
        if (!score) return;
        if (score < 5 && /(genre|category|the-loai|tag|search|login|register)/.test(path)) return;
        let input = abs.replace(/^https?:\/\/[^\/]+/i, "");
        if (!input) input = "/";
        if (input === "/" || input === LIST_PATH || input === GENRE_PATH) return;
        if (/^\/(manga|series|comics?|webtoon|truyen|danh-sach)\/?$/.test(input)) return;
        if (score > bestScore) { bestScore = score; best = input; }
    });
    return best;
}
function fetchItems(path) {
    let response = fetch(BASE_URL + path);
    if (!response.ok) return null;
    return { doc: response.html(), items: parseListing(response.html(), BASE_URL + path) };
}
function execute() {
    let main = fetchItems(LIST_PATH);
    if (!main || !main.items.length) main = fetchItems("/");
    if (!main || !main.items.length) return Response.error("Không tải được danh sách truyện");
    let sections = [];
    let rankInput = rankInputOf(main.doc);
    let hotItems = null;
    if (rankInput) {
        let rankPage = fetchItems(rankInput);
        if (rankPage && rankPage.items.length >= 5) hotItems = rankPage.items;
        else rankInput = "";
    }
    let featuredSource = hotItems || main.items;
    let hotCovers = 0;
    if (hotItems) for (let i = 0; i < hotItems.length; i++) if (hotItems[i].cover) hotCovers++;
    if (hotItems && hotCovers < 6) featuredSource = main.items;
    let featured = coverFirst(featuredSource).slice(0, 12);
    for (let i = 0; i < featured.length; i++) if (!featured[i].tag) featured[i].tag = "Đề cử";
    sections.push({ id: "featured", title: "Biên tập đề cử",
        subtitle: hotItems ? "Theo mục nổi bật của Khoái Khán Mạn Họa · Tuần này tinh tuyển" : "Truyện chọn lọc trên Khoái Khán Mạn Họa",
        type: "horizontal_list", shape: "book", items: featured,
        more: moreList("Biên tập đề cử", rankInput || LIST_PATH) });
    if (rankInput) {
        sections.push({ id: "ranking", title: "Bảng xếp hạng",
            subtitle: "Mục xếp hạng/nổi bật của Khoái Khán Mạn Họa",
            type: "ranking", shape: "book", script: "search.js", input: rankInput,
            more: moreList("Bảng xếp hạng", rankInput) });
    }
    let chips = genreChips(main.doc);
    if (chips.length < 6 && GENRE_PATH && GENRE_PATH !== LIST_PATH) {
        let genrePage = fetchItems(GENRE_PATH);
        if (genrePage) {
            let more = genreChips(genrePage.doc);
            if (more.length > chips.length) chips = more;
        }
    }
    if (chips.length < 6 && LIST_PATH !== "/") {
        let homePage = fetchItems("/");
        if (homePage) {
            let more = genreChips(homePage.doc);
            if (more.length > chips.length) chips = more;
        }
    }
    if (chips.length >= 3) {
        sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn",
            type: "chip", items: chips });
    }
    sections.push({ id: "latest", title: "Cập nhật gần đây",
        subtitle: "Danh sách mới cập nhật trên Khoái Khán Mạn Họa",
        type: "grid", shape: "book", script: "search.js", input: LIST_PATH,
        more: moreList("Cập nhật gần đây", LIST_PATH) });
    return Response.success(sections);
}
