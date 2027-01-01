load('config.js');
// Fanqie-style audio discover page from the site's home pool and real
// categories (CATS in config.js).
function moreList(name, input) { return { type: "list", name: name, script: "search.js", input: input }; }
function execute() {
    let data = fetchJson(BASE_URL + "/api/stories.php?home=1&n=8");
    if (!data || !data.ok) return Response.error("Không tải được danh sách");
    let sections = [
        { id: "featured", title: "Biên tập đề cử", subtitle: "Truyện cho bé · Tuyển chọn trên trang chủ",
            type: "horizontal_list", items: storyItems(data.pool || []).slice(0, 20),
            more: moreList(CATS[0].title, CATS[0].input) },
        { id: "genres", title: "Thể loại", subtitle: "Chọn theo độ tuổi và sở thích", type: "chip",
            items: CATS.map(function (c) { return { name: c.title, action: moreList(c.title, c.input) }; }) }
    ];
    for (let i = 0; i < CATS.length && i < 2; i++) {
        sections.push({ id: "shelf-" + i, title: CATS[i].title, subtitle: "Truyện thuộc mục " + CATS[i].title,
            type: i === 0 ? "horizontal_list" : "grid", script: "search.js", input: CATS[i].input,
            more: moreList(CATS[i].title, CATS[i].input) });
    }
    return Response.success(sections);
}
