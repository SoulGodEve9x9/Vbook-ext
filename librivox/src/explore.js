load('config.js');
function execute() {
    let data = fetchJson(API + "&limit=10");
    if (!data) return Response.error("Không tải được LibriVox");
    return Response.success([
        { id: "latest", type: "grid", title: "Audiobooks", items: bookItems(data.books || []) },
        { id: "more", type: "grid", title: "Tất cả", script: "search.js", input: "/latest" }
    ]);
}
