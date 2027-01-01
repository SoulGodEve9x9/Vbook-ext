load('config.js');
// Fanqie-style discover page with few API calls (Wikimedia rate limits):
// featured items fetched once, genre chips, one category grid.
function moreList(name, input) {
    return { type: "list", name: name, script: "search.js", input: input };
}
function execute() {
    let featured = HOME_TABS[0];
    let res = searchItems(featured.input, 1);
    if (!res.items || !res.items.length) return Response.error("Không tải được danh sách");
    let last = HOME_TABS[HOME_TABS.length - 1];
    let chips = [];
    for (let i = 0; i < GENRE_TABS.length; i++)
        chips.push({ name: GENRE_TABS[i].title, action: moreList(GENRE_TABS[i].title, GENRE_TABS[i].input) });
    for (let i = 1; i < HOME_TABS.length; i++)
        chips.push({ name: HOME_TABS[i].title, action: moreList(HOME_TABS[i].title, HOME_TABS[i].input) });
    return Response.success([
        { id: "featured", title: "Biên tập đề cử", subtitle: featured.title + " · Tuyển chọn từ chuyên mục này",
            type: "horizontal_list", shape: "movie", items: res.items.slice(0, 15),
            more: moreList(featured.title, featured.input) },
        { id: "genres", title: "Thể loại", subtitle: "Triều đại · Nhân vật · Chiến tranh · Thể loại", type: "chip", items: chips },
        { id: "latest", title: last.title, subtitle: "Toàn bộ mục " + last.title,
            type: "grid", shape: "movie", script: "search.js", input: last.input,
            more: moreList(last.title, last.input) }
    ]);
}
