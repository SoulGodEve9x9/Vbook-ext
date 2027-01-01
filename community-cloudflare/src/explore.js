load('config.js');
// Fanqie-style forum discover page: latest Discourse topics (author, views
// and replies), real category chips from /categories.json and a top list.
function moreList(name, input) { return { type: "list", name: name, script: "search.js", input: input }; }
function execute() {
    let data = fetchJson(BASE_URL + "/latest.json?page=0");
    if (!data) return Response.error("Không tải được danh sách");
    let sections = [
        { id: "featured", title: "Chủ đề mới", subtitle: "Tác giả, lượt xem và trả lời trên từng chủ đề",
            type: "thread_list", items: topicItems(data).slice(0, 12), more: moreList("Mới nhất", "/latest") }
    ];
    let catData = fetchJson(BASE_URL + "/categories.json");
    let cats = (catData && catData.category_list && catData.category_list.categories) || [];
    if (cats.length) {
        let chips = [{ name: "Mới nhất", action: moreList("Mới nhất", "/latest") },
            { name: "Nổi bật", action: moreList("Nổi bật", "/top") }];
        for (let i = 0; i < cats.length && chips.length < 18; i++)
            chips.push({ name: cats[i].name, action: moreList(cats[i].name, "/c/" + cats[i].slug + "/" + cats[i].id) });
        sections.push({ id: "boards", title: "Chuyên mục", subtitle: "Chuyên mục thật của diễn đàn", type: "chip", items: chips });
    }
    sections.push({ id: "top", title: "Nổi bật", subtitle: "Chủ đề được quan tâm nhất", type: "thread_list",
        script: "search.js", input: "/top", more: moreList("Nổi bật", "/top") });
    return Response.success(sections);
}
