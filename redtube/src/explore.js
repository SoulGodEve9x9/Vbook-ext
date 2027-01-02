load('config.js');
// Fanqie-style discover page: editor shelf (real hot listing, inline items),
// ranking only where the site has a real rank route, genre chips and a
// latest grid. All inputs are real site routes parsed by search.js/config.
function moreList(name, input) {
    return { type: "list", name: name, script: "search.js", input: input };
}
function execute() {
    var sections = [];
    var items = [];
    try {
        var r = fetchListing("/top?period=weekly&page={page}", 1);
        if (r && r.items) items = r.items.slice(0, 15);
    } catch (error) {}
    if (items.length) {
        sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "Top tuần · RedTube",
            type: "horizontal_list", shape: "movie", items: items,
            more: moreList("Biên tập đề cử", "/top?period=weekly&page={page}") });
    } else {
        sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "Top tuần · RedTube",
            type: "horizontal_list", shape: "movie", script: "search.js", input: "/top?period=weekly&page={page}",
            more: moreList("Biên tập đề cử", "/top?period=weekly&page={page}") });
    }
    sections.push({ id: "ranking", title: "Bảng xếp hạng", subtitle: "Top Rated · Đánh giá cao nhất",
        type: "ranking", shape: "movie", script: "search.js", input: "/top?page={page}",
        more: moreList("Bảng xếp hạng", "/top?page={page}") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn", type: "chip",
        items: [
            { name: "Amateur", action: moreList("Amateur", "/redtube/amateur?page={page}") },
            { name: "Asian", action: moreList("Asian", "/redtube/asian?page={page}") },
            { name: "Anal", action: moreList("Anal", "/redtube/anal?page={page}") },
            { name: "BBW", action: moreList("BBW", "/redtube/bbw?page={page}") },
            { name: "Big Ass", action: moreList("Big Ass", "/redtube/bigass?page={page}") },
            { name: "Big Tits", action: moreList("Big Tits", "/redtube/bigtits?page={page}") },
            { name: "Blonde", action: moreList("Blonde", "/redtube/blonde?page={page}") },
            { name: "Brunette", action: moreList("Brunette", "/redtube/brunette?page={page}") }
        ] });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "Video mới nhất trên RedTube",
        type: "grid", shape: "movie", script: "search.js", input: "/newest?page={page}",
        more: moreList("Cập nhật gần đây", "/newest?page={page}") });
    return Response.success(sections);
}
