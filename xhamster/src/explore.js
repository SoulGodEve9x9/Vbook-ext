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
        var r = fetchListing("/best", 1);
        if (r && r.items) items = r.items.slice(0, 15);
    } catch (error) {}
    if (items.length) {
        sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "Best · xHamster",
            type: "horizontal_list", shape: "movie", items: items,
            more: moreList("Biên tập đề cử", "/best") });
    } else {
        sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "Best · xHamster",
            type: "horizontal_list", shape: "movie", script: "search.js", input: "/best",
            more: moreList("Biên tập đề cử", "/best") });
    }
    sections.push({ id: "ranking", title: "Bảng xếp hạng", subtitle: "Best · xHamster",
        type: "ranking", shape: "movie", script: "search.js", input: "/best",
        more: moreList("Bảng xếp hạng", "/best") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn", type: "chip",
        items: [
            { name: "Amateur", action: moreList("Amateur", "amateur") },
            { name: "Asian", action: moreList("Asian", "asian") },
            { name: "Milf", action: moreList("Milf", "milf") },
            { name: "Teen", action: moreList("Teen", "teen") },
            { name: "Lesbian", action: moreList("Lesbian", "lesbian") },
            { name: "Anal", action: moreList("Anal", "anal") },
            { name: "Homemade", action: moreList("Homemade", "homemade") },
            { name: "Big Tits", action: moreList("Big Tits", "big tits") }
        ] });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "Video mới nhất trên xHamster",
        type: "grid", shape: "movie", script: "search.js", input: "/newest",
        more: moreList("Cập nhật gần đây", "/newest") });
    return Response.success(sections);
}
