load('config.js');

function execute(query, page) {
    query = clean(query);
    if (!query) return Response.success([], "");
    var pageNo = parseInt(page || "1", 10);
    if (!pageNo || pageNo < 1) pageNo = 1;
    try {
        if (query.charAt(0) === "/") {
            var listing = fetchListing(query, pageNo);
            return Response.success(listing.items, listing.next);
        }
        var listing2 = fetchListing("/search?q=" + encodeURIComponent(query) + "&max-results=20", pageNo);
        return Response.success(listing2.items, listing2.next);
    } catch (error) {
        return Response.error("Lỗi Xbookcn: " + String(error));
    }
}
