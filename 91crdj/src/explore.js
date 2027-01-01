load('config.js');
// Fanqie-style discover page from the real home sections: 官方推荐 hero,
// 热播榜 ranking, 追剧日历 (recent updates), category shelves, tag chips.
function moreList(name, input) {
    return { type: "list", name: name, script: "search.js", input: input };
}
function heroItems(doc) {
    let items = [];
    doc.select(".sh-slide").forEach(function (slide) {
        let name = slide.select(".sh-title").text().trim();
        let link = "";
        slide.select("a[href]").forEach(function (a) {
            let href = a.attr("href") || "";
            if (!link && /^\/(duanju|manju|zhenrenju)\/\d+-[a-z0-9-]+\/?$/.test(href)) link = absUrl(href);
        });
        if (!name || !link) return;
        let metaParts = [];
        slide.select(".sh-meta strong, .sh-meta span").forEach(function (n) {
            let txt = (n.text() || "").replace(/\s+/g, " ").trim()
                .replace(/更新中\s*·\s*(\d+)集/, "Đang cập nhật $1 tập")
                .replace(/完结\s*·\s*(\d+)集/, "Hoàn thành $1 tập");
            if (txt) metaParts.push(txt);
        });
        let tags = [];
        slide.select(".sh-tags a").forEach(function (a) { tags.push((a.text() || "").trim()); });
        if (tags.length) metaParts.push(tags.join(" / "));
        let desc = metaParts.join(" · ");
        items.push({ name: name, cover: withCover(coverOf(slide)), link: link,
            description: desc, tag: badgeLabel(slide.select(".sh-badge").text().trim()) || "Đề cử" });
    });
    return items;
}
function execute() {
    let response = fetchPage(BASE_URL + "/");
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = response.html();
    let byHeading = {};
    doc.select("section").forEach(function (sec) {
        let heading = sec.select("h2").text().trim();
        if (heading && !byHeading[heading]) byHeading[heading] = parseCards(sec);
    });
    let sections = [];
    let hero = heroItems(doc);
    if (hero.length) sections.push({ id: "banner", title: "Biên tập đề cử", subtitle: "官方推荐 · Tuần này tinh tuyển",
        type: "banner", shape: "short", items: hero });
    let chips = [], seenChip = {};
    doc.select("a[href]").forEach(function (a) {
        let href = a.attr("href") || "";
        let label = (a.text() || "").trim();
        if (/^\/biaoqian\/[a-z0-9-]+\/$/.test(href) && label && label.length <= 8 && !seenChip[href] && chips.length < 20) {
            seenChip[href] = true;
            chips.push({ name: label, action: moreList(label, href + "page/{page}/") });
        }
    });
    if (chips.length) sections.push({ id: "tags", title: "Thể loại", subtitle: "标签榜 · Chọn theo gu của bạn",
        type: "chip", items: chips });
    sections.push({ id: "ranking", title: "Bảng xếp hạng", subtitle: "🔥 热播榜 · Theo nhiệt độ toàn站",
        type: "ranking", shape: "short", script: "search.js", input: "/paihang/page/{page}/",
        more: moreList("Bảng xếp hạng", "/paihang/page/{page}/") });
    // Calendar section holds one hidden block per day; take today's block.
    let calendar = [];
    doc.select("[data-calendar-day]").forEach(function (day) {
        let summary = day.attr("data-summary") || "";
        if (!calendar.length && summary.indexOf("今日") === 0) calendar = parseCards(day);
    });
    if (!calendar.length) calendar = (byHeading["追剧日历"] || []).slice(0, 18);
    if (calendar.length) sections.push({ id: "calendar", title: "Lịch ra tập", subtitle: "追剧日历 · Vừa cập nhật",
        type: "horizontal_list", shape: "short", items: calendar, more: moreList("Lịch ra tập", "/calendar/") });
    [["成人漫剧", "Mạn kịch", "/manju/page/{page}/"], ["真人剧", "Phim người thật", "/zhenrenju/page/{page}/"]]
    .forEach(function (shelf) {
        let items = byHeading[shelf[0]] || [];
        if (items.length) sections.push({ id: shelf[2], title: shelf[1], subtitle: shelf[0],
            type: "horizontal_list", shape: "short", items: items, more: moreList(shelf[1], shelf[2]) });
    });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "成人短剧 mới nhất",
        type: "grid", shape: "short", script: "search.js", input: "/duanju/page/{page}/",
        more: moreList("Cập nhật gần đây", "/duanju/page/{page}/") });
    return Response.success(sections);
}
