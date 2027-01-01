load('config.js');
// Fanqie-style discover page from the official home payload: bannerList,
// seoColumnVos （短剧推荐/最新短剧/短剧精选） and typeThreeList genre chips.
function execute() {
    let r = fetch(BASE + "/", { headers: headers() });
    if (!r.ok) return Response.error("HTTP " + r.status);
    let pp = nextData(r.text());
    if (!pp) return Response.error("Không tải được trang chủ Hà Mã");
    let sections = [];
    let banner = (pp.bannerList || []).map(function (b) {
        let genreNames = (b.bookTypeThree || []).map(function (g) { return g.name; });
        let desc = (b.introduction || "").substring(0, 90);
        if (genreNames.length) desc += (desc ? " · " : "") + genreNames.join(" / ");
        return { name: b.bookName || b.name || "", link: BASE + "/drama/" + b.bookId,
            cover: b.wapUrl || b.pcUrl || "", description: desc,
            tag: genreNames.length ? genreNames[0] : "Đề cử", host: BASE };
    }).filter(function (item) { return item.name && item.link; });
    if (banner.length) sections.push({ id: "banner", title: "", subtitle: "", type: "banner", items: banner });
    let columns = {};
    (pp.seoColumnVos || []).forEach(function (c) { columns[c.name] = c.bookInfos || []; });
    function column(name, title, subtitle, type) {
        let items = mapBooks(columns[name] || []);
        if (items.length) sections.push({ id: name, title: title, subtitle: subtitle,
            type: type, shape: "short", items: items });
    }
    column("短剧推荐", "Biên tập đề cử", "短剧推荐 · Tuần này tinh tuyển", "horizontal_list");
    let chips = (pp.typeThreeList || []).slice(0, 24).map(function (g) {
        let id = (g.typeThreeIds && g.typeThreeIds[0]) || "";
        return { name: g.name, action: { type: "list", name: g.name, script: "genre.js", input: String(id) } };
    }).filter(function (c) { return c.name && c.action.input; });
    if (chips.length) sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn",
        type: "chip", items: chips });
    column("短剧精选", "Tinh tuyển", "短剧精选 · Hà Mã chọn lọc", "horizontal_list");
    column("最新短剧", "Cập nhật gần đây", "最新短剧 · Mới lên sóng", "grid");
    if (!sections.length) return Response.error("Trang chủ Hà Mã không có mục nào");
    return Response.success(sections);
}
