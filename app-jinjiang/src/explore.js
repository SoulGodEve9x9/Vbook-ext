load('config.js');
function execute() {
    let doc = fetchDoc(BASE_URL + "/");
    if (!doc) return Response.error("Fetch failed");
    return Response.success([{ id: "home", type: "grid", title: "推荐", items: parseItems(doc).slice(0, 30) }]);
}
