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
        var r = fetchListing("/most-popular/{page1}/", 1);
        if (r && r.items) items = r.items.slice(0, 15);
    } catch (error) {}
    if (items.length) {
        sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "Most Popular · PornTrex",
            type: "horizontal_list", shape: "movie", items: items,
            more: moreList("Biên tập đề cử", "/most-popular/{page1}/") });
    } else {
        sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "Most Popular · PornTrex",
            type: "horizontal_list", shape: "movie", script: "search.js", input: "/most-popular/{page1}/",
            more: moreList("Biên tập đề cử", "/most-popular/{page1}/") });
    }
    sections.push({ id: "ranking", title: "Bảng xếp hạng", subtitle: "Top Rated · Đánh giá cao nhất",
        type: "ranking", shape: "movie", script: "search.js", input: "/top-rated/{page1}/",
        more: moreList("Bảng xếp hạng", "/top-rated/{page1}/") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn", type: "chip",
        items: [
            { name: "Amateur", action: moreList("Amateur", "/categories/amateur/{page1}/") },
            { name: "Asian", action: moreList("Asian", "/categories/asian/{page1}/") },
            { name: "Homemade", action: moreList("Homemade", "/categories/homemade/{page1}/") },
            { name: "Milf", action: moreList("Milf", "/categories/milf/{page1}/") },
            { name: "Teen", action: moreList("Teen", "/categories/teen/{page1}/") },
            { name: "Lesbian", action: moreList("Lesbian", "/categories/lesbian/{page1}/") },
            { name: "Blonde", action: moreList("Blonde", "/categories/blonde/{page1}/") },
            { name: "Brunette", action: moreList("Brunette", "/categories/brunette/{page1}/") },
            { name: "4K", action: moreList("4K", "/categories/4k-porn/{page1}/") }
        ] });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "Video mới cập nhật trên PornTrex",
        type: "grid", shape: "movie", script: "search.js", input: "/latest-updates/{page1}/",
        more: moreList("Cập nhật gần đây", "/latest-updates/{page1}/") });
    return Response.success(sections);
}
