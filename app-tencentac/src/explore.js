load('config.js');
function execute() {
    let response = authFetch(BASE_URL + "/");
    if (!response.ok) return Response.error("HTTP " + response.status);
    return Response.success([{ id: "home", type: "grid", title: "推荐", items: parseItems(response.html()).slice(0, 30) }]);
}
