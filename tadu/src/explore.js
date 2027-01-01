load('config.js');
function execute() {
    let doc = fetchDoc(BASE_URL + "/");
    if (!doc) return Response.error("Fetch failed");
    let items = parseItems(doc, BASE_URL + "/");
    return Response.success([{ id: "home", type: "grid", title: "热门", items: items.slice(0, 30) }]);
}
