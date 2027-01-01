load('config.js');
function execute() {
    let r = fetch(BASE_URL + "/audiobooks/");
    if (!r.ok) return Response.error("HTTP " + r.status);
    let items = listItems(r.html());
    return Response.success([
        { id: "all", type: "grid", title: "Free Audiobooks", items: items.slice(0, 20) },
        { id: "more", type: "grid", title: "Tất cả", script: "search.js", input: "/audiobooks/" }
    ]);
}
