load('config.js');
function execute() {
    let cats = fetchJson(BASE_URL + "/wp-json/wp/v2/categories?per_page=50&orderby=count&order=desc&_fields=id,name,slug,count");
    let out = [{ title: "Mới nhất", input: "/latest", script: "search.js" }];
    if (cats) {
        for (let i = 0; i < cats.length; i++) {
            if (cats[i].count > 0 && cats[i].slug !== "blog" && cats[i].slug !== "uncategorized") {
                out.push({ title: decodeEntities(cats[i].name), input: "cat:" + cats[i].id, script: "search.js" });
            }
        }
    }
    return Response.success(out);
}
