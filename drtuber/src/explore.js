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
        var r = fetchListing("/categories/amateur/{page1}", 1);
        if (r && r.items) items = r.items.slice(0, 15);
    } catch (error) {}
    if (items.length) {
        sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "Amateur · DrTuber",
            type: "horizontal_list", shape: "movie", items: items,
            more: moreList("Biên tập đề cử", "/categories/amateur/{page1}") });
    } else {
        sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "Amateur · DrTuber",
            type: "horizontal_list", shape: "movie", script: "search.js", input: "/categories/amateur/{page1}",
            more: moreList("Biên tập đề cử", "/categories/amateur/{page1}") });
    }
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn", type: "chip",
        items: [
            { name: "Amateur", action: moreList("Amateur", "/categories/amateur/{page1}") },
            { name: "Asian", action: moreList("Asian", "/categories/asian/{page1}") },
            { name: "Anal", action: moreList("Anal", "/categories/anal/{page1}") },
            { name: "BBW", action: moreList("BBW", "/categories/bbw/{page1}") },
            { name: "Blonde", action: moreList("Blonde", "/categories/blonde/{page1}") },
            { name: "Brunette", action: moreList("Brunette", "/categories/brunette/{page1}") },
            { name: "Chinese", action: moreList("Chinese", "/categories/chinese/{page1}") },
            { name: "3D", action: moreList("3D", "/categories/3d/{page1}") }
        ] });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "Video mới nhất trên DrTuber",
        type: "grid", shape: "movie", script: "search.js", input: "/{page1}",
        more: moreList("Cập nhật gần đây", "/{page1}") });
    return Response.success(sections);
}
