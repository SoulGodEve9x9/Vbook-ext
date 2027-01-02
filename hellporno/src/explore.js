load('config.js');
// Fanqie-style discover: đề cử (horizontal) / xếp hạng (rank thật) / thể loại chip / cập nhật (grid).
function moreList(name, input) { return {type: "list", name: name, script: "search.js", input: input}; }
function listingItems(route) {
    if (!route || route.charAt(0) !== "/") return [];
    try {
        var url = BASE_URL + route.replace("{page}", "1");
        return parseListing(getDoc(url), url).slice(0, 12);
    } catch (error) { return []; }
}
function execute() {
    var sections = [];
    var hotRoute = RANK_ROUTE || LATEST_ROUTE;
    var hot = listingItems(hotRoute);
    var s1 = {id: "hot", title: SECTION1_TITLE, subtitle: SITE_NAME + " · " + (RANK_ROUTE ? "Xem nhiều nhất" : "Gợi ý cho bạn"),
        type: "horizontal_list", shape: "landscape", more: moreList(SECTION1_TITLE, hotRoute)};
    if (hot.length) s1.items = hot; else { s1.script = "search.js"; s1.input = hotRoute; }
    sections.push(s1);
    if (RANK_ROUTE) sections.push({id: "ranking", title: "Bảng xếp hạng", subtitle: SITE_NAME + " · Xếp theo lượt xem",
        type: "ranking", shape: "landscape", script: "search.js", input: RANK_ROUTE,
        more: moreList("Bảng xếp hạng", RANK_ROUTE)});
    var chips = [];
    try { chips = parseGenres(getDoc(BASE_URL + GENRE_PAGE)).slice(0, 18); } catch (error) {}
    if (chips.length >= 4) sections.push({id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn", type: "chip",
        items: chips.map(function (c) { return {name: c.title, action: moreList(c.title, c.input)}; })});
    sections.push({id: "latest", title: SECTION4_TITLE, subtitle: SITE_NAME + " · Mới cập nhật",
        type: "grid", shape: "landscape", script: "search.js", input: LATEST_ROUTE,
        more: moreList(SECTION4_TITLE, LATEST_ROUTE)});
    return Response.success(sections);
}
