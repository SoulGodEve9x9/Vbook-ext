load('config.js');
// Fanqie-style forum discover page: hottest threads (author, tags and
// comment counts), real tag chips from /tags.json and a newest list.
function moreList(name, input) { return { type: "list", name: name, script: "search.js", input: input }; }
function execute() {
    let data = fetchJson(BASE_URL + "/hottest.json");
    if (!data || !data.length) return Response.error("Không tải được Lobsters");
    let sections = [
        { id: "featured", title: "Nổi bật", subtitle: "Hottest · Tác giả, thẻ và bình luận trên từng chủ đề",
            type: "thread_list", items: storyItems(data).slice(0, 12), more: moreList("Hottest", "/hottest") }
    ];
    let tags = fetchJson(BASE_URL + "/tags.json");
    if (tags && tags.length) {
        let chips = [{ name: "Hottest", action: moreList("Hottest", "/hottest") },
            { name: "Newest", action: moreList("Newest", "/newest") },
            { name: "Active", action: moreList("Active", "/active") }];
        for (let i = 0; i < tags.length && chips.length < 19; i++)
            chips.push({ name: tags[i].tag, action: moreList(tags[i].tag, "/t/" + tags[i].tag) });
        sections.push({ id: "tags", title: "Thể loại", subtitle: "Thẻ thật của Lobsters", type: "chip", items: chips });
    }
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "Chủ đề mới nhất trên Lobsters",
        type: "thread_list", script: "search.js", input: "/newest", more: moreList("Newest", "/newest") });
    return Response.success(sections);
}
