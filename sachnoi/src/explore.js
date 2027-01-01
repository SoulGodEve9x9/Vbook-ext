load('config.js');
// Fanqie-style audio discover page: newest posts as featured shelf (with
// publish date), real WordPress category chips and a latest grid.
function moreList(name, input) { return { type: "list", name: name, script: "search.js", input: input }; }
function execute() {
    let posts = fetchJson(BASE_URL + "/wp-json/wp/v2/posts?per_page=12&_embed=wp:featuredmedia&_fields=link,title,excerpt,date,_links,_embedded");
    if (!posts || !posts.length) return Response.error("Không tải được danh sách");
    let items = wpItems(posts);
    for (let i = 0; i < items.length && i < posts.length; i++)
        if (posts[i].date) items[i].time = posts[i].date;
    let sections = [
        { id: "featured", title: "Biên tập đề cử", subtitle: "Bài mới đăng trên Sách Nói Online",
            type: "horizontal_list", items: items, more: moreList("Mới nhất", "/latest") }
    ];
    let cats = fetchJson(BASE_URL + "/wp-json/wp/v2/categories?per_page=50&orderby=count&order=desc&_fields=id,name,slug,count");
    if (cats && cats.length) {
        let chips = [];
        for (let i = 0; i < cats.length && chips.length < 16; i++) {
            if (cats[i].count > 0 && cats[i].slug !== "blog" && cats[i].slug !== "uncategorized")
                chips.push({ name: decodeEntities(cats[i].name), action: moreList(decodeEntities(cats[i].name), "cat:" + cats[i].id) });
        }
        if (chips.length) sections.push({ id: "genres", title: "Thể loại",
            subtitle: "Chuyên mục có nhiều bài nhất", type: "chip", items: chips });
    }
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "Bài mới nhất theo thứ tự đăng",
        type: "grid", script: "search.js", input: "/latest", more: moreList("Cập nhật gần đây", "/latest") });
    return Response.success(sections);
}
