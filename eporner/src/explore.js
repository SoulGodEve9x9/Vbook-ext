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
        var r = fetchListing("/best-videos/{page1}/", 1);
        if (r && r.items) items = r.items.slice(0, 15);
    } catch (error) {}
    if (items.length) {
        sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "Best Videos · Eporner tuyển chọn",
            type: "horizontal_list", shape: "movie", items: items,
            more: moreList("Biên tập đề cử", "/best-videos/{page1}/") });
    } else {
        sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "Best Videos · Eporner tuyển chọn",
            type: "horizontal_list", shape: "movie", script: "search.js", input: "/best-videos/{page1}/",
            more: moreList("Biên tập đề cử", "/best-videos/{page1}/") });
    }
    sections.push({ id: "ranking", title: "Bảng xếp hạng", subtitle: "Top Rated · Đánh giá cao nhất",
        type: "ranking", shape: "movie", script: "search.js", input: "/top-rated/{page1}/",
        more: moreList("Bảng xếp hạng", "/top-rated/{page1}/") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn", type: "chip",
        items: [
            { name: "Amateur", action: moreList("Amateur", "/cat/amateur/{page1}/") },
            { name: "Asian", action: moreList("Asian", "/cat/asian/{page1}/") },
            { name: "Milf", action: moreList("Milf", "/cat/milf/{page1}/") },
            { name: "Lesbian", action: moreList("Lesbian", "/cat/lesbian/{page1}/") },
            { name: "Anal", action: moreList("Anal", "/cat/anal/{page1}/") },
            { name: "Big Tits", action: moreList("Big Tits", "/cat/big-tits/{page1}/") },
            { name: "HD 1080p", action: moreList("HD 1080p", "/cat/hd-1080p/{page1}/") },
            { name: "4K", action: moreList("4K", "/cat/4k-porn/{page1}/") },
            { name: "AI", action: moreList("AI", "/cat/ai/{page1}/") }
        ] });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "Video mới nhất trên Eporner",
        type: "grid", shape: "movie", script: "search.js", input: "/cat/all/{page1}/",
        more: moreList("Cập nhật gần đây", "/cat/all/{page1}/") });
    return Response.success(sections);
}
