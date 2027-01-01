load('config.js');
// Fanqie-style discover page: editor shelf, ranking, genre chips,
// category shelves and a latest grid, all from this site's real
// home/genre inputs (search.js listing, enriched card metadata).
function moreList(name, input) {
    return { type: "list", name: name, script: "search.js", input: input };
}
function execute() {
    let sections = [];
    sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "Mới nhất · Tuần này tinh tuyển", type: "horizontal_list", shape: "movie",
        script: "search.js", input: "/", more: moreList("Biên tập đề cử", "/") });
    sections.push({ id: "ranking", title: "Bảng xếp hạng", subtitle: "Thịnh hành · Đang được xem nhiều", type: "ranking", shape: "movie",
        script: "search.js", input: "/trending", more: moreList("Bảng xếp hạng", "/trending") });
    try {
        let gdoc = fetch(BASE_URL + GENRE_PATH).html();
        let chips = [], seenChip = {};
        gdoc.select("a[href]").forEach(function (a) {
            let href = a.attr("href") || "";
            let label = cleanText(a.text());
            if (!label || label.length > 50 || /^(Tags|Genre|Genres|Category|Categories|All genres|Date|Views|Random|Latest|Popular)$/i.test(label)) return;
            if (!/(genre|category|tag|tags|themes|genres|cat=|categorylist)/i.test(href)) return;
            if (FILTER_UNDERAGE && /underage/i.test(label + href)) return;
            let input = absUrl(href, BASE_URL).replace(BASE_URL, "");
            if (seenChip[input] || chips.length >= 24) return;
            seenChip[input] = true;
            chips.push({ name: label, action: moreList(label, input) });
        });
        if (chips.length) sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn", type: "chip", items: chips });
    } catch (error) {}
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "Mới nhất · Mới lên sóng", type: "grid", shape: "movie",
        script: "search.js", input: "/", more: moreList("Cập nhật gần đây", "/") });
    return Response.success(sections);
}
