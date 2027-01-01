load('config.js');
function execute() {
    let r = fetch(BASE_URL + "/truyen-moi-dang");
    if (!r.ok) return Response.error("HTTP " + r.status);
    let items = listItems(r.html());
    return Response.success([
        { id: "latest", type: "grid", title: "Truyện mới đăng", items: items.slice(0, 20) },
        { id: "more", type: "grid", title: "Tất cả", script: "search.js", input: "/truyen-moi-dang" }
    ]);
}
