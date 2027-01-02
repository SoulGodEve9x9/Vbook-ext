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
        var url = BASE_URL + "/search/videos/" + encodeURIComponent(query) + (pageNo > 1 ? "/" + pageNo : "");
        var r = parseListing(fetchListingDoc(url));
        return Response.success(r.items, r.hasNext ? String(pageNo + 1) : "");
    } catch (error) {
        return Response.error("Lỗi DrTuber: " + String(error));
    }
}
