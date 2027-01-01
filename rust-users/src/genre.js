load('config.js');
function execute() {
    let data = fetchJson(BASE_URL + "/categories.json");
    if (!data) return Response.error("Không tải được chuyên mục");
    let cats = (data.category_list && data.category_list.categories) || [];
    let out = [{ title: "Mới nhất", input: "/latest", script: "search.js" }];
    for (let i = 0; i < cats.length; i++) {
        out.push({ title: cats[i].name, input: "/c/" + cats[i].slug + "/" + cats[i].id, script: "search.js" });
    }
    return Response.success(out);
}
