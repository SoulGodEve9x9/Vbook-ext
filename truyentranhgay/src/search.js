load('config.js');
function execute(query, page) {
    query = query || "";
    if (query.indexOf("/") === 0 || query.indexOf("http") === 0 || query === "") {
        let url = query === "" ? BASE_URL + LIST_PATH : normalizeUrl(query);
        let response = fetch(url);
        if (!response.ok) return Response.error("HTTP " + response.status);
        let items = parseListing(response.html(), url);
        return Response.success(items, "");
    }
    let response = fetch(BASE_URL + "/api/search-story?keyword=" + encodeURIComponent(query));
    if (!response.ok) return Response.error("HTTP " + response.status);
    let data = response.json();
    let items = [];
    for (let i = 0; i < data.length; i++) {
        items.push({ name: data[i].title || "", cover: absUrl(data[i].cover || ""), link: BASE_URL + DETAIL_PREFIX + data[i].slug });
    }
    return Response.success(items, "");
}
