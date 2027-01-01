load('config.js');
// 相关推荐 cards on the detail page, minus the item itself.
function execute(url) {
    url = normalizeUrl(url);
    let response = fetchPage(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let items = parseCards(response.html()).filter(function (item) { return item.link !== url; });
    return Response.success(items.slice(0, 12));
}
