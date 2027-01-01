load('config.js');
// Fanqie-style discover page: home recommendations as featured shelf,
// genre chips from GENRES, ranking shelf and a category grid. Login/config
// handling is untouched; sections reuse the existing search.js listing.
function moreList(name, input) { return { type: "list", name: name, script: "search.js", input: input }; }
function execute() {
    let doc = fetchDoc(BASE_URL + "/");
    if (!doc) return Response.error("Không tải được trang chủ");
    let items = parseItems(doc).slice(0, 18);
    if (!items.length) return Response.error("Trang chủ không có truyện đề cử");
    let rank = null, last = null, i;
    for (i = 0; i < GENRES.length; i++) {
        if (/排行|rank/i.test(GENRES[i].title)) rank = GENRES[i];
        if (GENRES[i].input !== "/" && !/排行|分类|rank/i.test(GENRES[i].title)) last = GENRES[i];
    }
    let sections = [
        { id: "featured", title: "Biên tập đề cử", subtitle: "首页推荐 · Tuần này tinh tuyển",
            type: "horizontal_list", items: items, more: moreList("首页推荐", "/") },
        { id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn", type: "chip",
            items: GENRES.map(function (g) { return { name: g.title, action: moreList(g.title, g.input) }; }) }
    ];
    if (rank) sections.push({ id: "ranking", title: "Bảng xếp hạng", subtitle: rank.title + " · Theo thứ hạng trên site",
        type: "ranking", script: "search.js", input: rank.input, more: moreList(rank.title, rank.input) });
    if (last) sections.push({ id: "latest", title: last.title, subtitle: "Truyện thuộc mục " + last.title,
        type: "grid", script: "search.js", input: last.input, more: moreList(last.title, last.input) });
    return Response.success(sections);
}
