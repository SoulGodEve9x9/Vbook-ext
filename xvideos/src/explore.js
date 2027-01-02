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
        sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "Best of XVideos · Hay nhất tháng",
            type: "horizontal_list", shape: "movie", items: items,
            more: moreList("Biên tập đề cử", "/best") });
    } else {
        sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "Best of XVideos · Hay nhất tháng",
            type: "horizontal_list", shape: "movie", script: "search.js", input: "/best",
            more: moreList("Biên tập đề cử", "/best") });
    }
    sections.push({ id: "ranking", title: "Bảng xếp hạng", subtitle: "XVideos Best · Xếp hạng theo tháng",
        type: "ranking", shape: "movie", script: "search.js", input: "/best",
        more: moreList("Bảng xếp hạng", "/best") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn", type: "chip",
        items: [
            { name: "Amateur", action: moreList("Amateur", "/c/Amateur-65/{page0}") },
            { name: "Asian", action: moreList("Asian", "/c/Asian_Woman-32/{page0}") },
            { name: "Milf", action: moreList("Milf", "/c/Milf-19/{page0}") },
            { name: "Teen", action: moreList("Teen", "/c/Teen-13/{page0}") },
            { name: "Lesbian", action: moreList("Lesbian", "/c/Lesbian-26/{page0}") },
            { name: "Big Tits", action: moreList("Big Tits", "/c/Big_Tits-23/{page0}") },
            { name: "Anal", action: moreList("Anal", "/c/Anal-12/{page0}") },
            { name: "Creampie", action: moreList("Creampie", "/c/Creampie-40/{page0}") },
            { name: "Blonde", action: moreList("Blonde", "/c/Blonde-20/{page0}") },
            { name: "Mature", action: moreList("Mature", "/c/Mature-38/{page0}") },
            { name: "AI", action: moreList("AI", "/c/AI-239/{page0}") }
        ] });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "Video mới nhất trên XVideos",
        type: "grid", shape: "movie", script: "search.js", input: "/new/{page0}",
        more: moreList("Cập nhật gần đây", "/new/{page0}") });
    return Response.success(sections);
}
