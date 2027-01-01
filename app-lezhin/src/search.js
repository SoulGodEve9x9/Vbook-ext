load('config.js');
function execute(key, page) {
    page = page || 1;
    let data = apiList("/v2/advanced-search?q=" + encodeURIComponent(key || "") + "&t=all&order=popular&offset=" + ((page - 1) * 30) + "&limit=30");
    if (!data) return Response.error("Tìm kiếm thất bại");
    let items = mapItems(data);
    return Response.success(items, items.length >= 30 ? page + 1 : null);
}
