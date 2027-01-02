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
        sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "Best Of XNXX · Hay nhất tháng",
            type: "horizontal_list", shape: "movie", items: items,
            more: moreList("Biên tập đề cử", "/best") });
    } else {
        sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "Best Of XNXX · Hay nhất tháng",
            type: "horizontal_list", shape: "movie", script: "search.js", input: "/best",
            more: moreList("Biên tập đề cử", "/best") });
    }
    sections.push({ id: "ranking", title: "Bảng xếp hạng", subtitle: "XNXX Hits · Xem nhiều nhất",
        type: "ranking", shape: "movie", script: "search.js", input: "/hits/{page0}",
        more: moreList("Bảng xếp hạng", "/hits/{page0}") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn", type: "chip",
        items: [
            { name: "Amateur", action: moreList("Amateur", "/search/amateur/{page0}") },
            { name: "Milf", action: moreList("Milf", "/search/milf/{page0}") },
            { name: "Teen", action: moreList("Teen", "/search/teen/{page0}") },
            { name: "Anal", action: moreList("Anal", "/search/anal/{page0}") },
            { name: "Lesbian", action: moreList("Lesbian", "/search/lesbian/{page0}") },
            { name: "Asian", action: moreList("Asian", "/search/asian/{page0}") },
            { name: "Big Tits", action: moreList("Big Tits", "/search/big+tits/{page0}") },
            { name: "Homemade", action: moreList("Homemade", "/search/homemade/{page0}") }
        ] });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "Today's Selection · Tuyển chọn hôm nay",
        type: "grid", shape: "movie", script: "search.js", input: "/todays-selection",
        more: moreList("Cập nhật gần đây", "/todays-selection") });
    return Response.success(sections);
}
