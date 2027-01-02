load('config.js');
load('crypto.js');

function execute(query, page) {
    query = clean(query);
    if (!query) return Response.success([], "");
    var pageNo = parseInt(page || "1", 10);
    if (!pageNo || pageNo < 1) pageNo = 1;
    try {
        if (query.indexOf("list:") === 0) {
            var listing = fetchListing(query, pageNo);
            return Response.success(listing.items, listing.next);
        }
        var data = apiGet("/az/search/index?page=" + pageNo + "&pageSize=24&type=0&q=" + encodeURIComponent(query));
        var items = parseRows(data && data.list);
        var next = data && data.pages && pageNo < data.pages ? String(pageNo + 1) : "";
        return Response.success(items, next);
    } catch (error) {
        return Response.error("API 九色 lỗi: " + String(error));
    }
}
