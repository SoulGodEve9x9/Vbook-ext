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
        var url = BASE_URL + "/search/" + encodeURIComponent(query).replace(/%20/g, "-") + (pageNo > 1 ? "?page=" + pageNo : "");
        var r = parseListing(getResponse(url).html());
        return Response.success(r.items, r.hasNext ? String(pageNo + 1) : "");
    } catch (error) {
        return Response.error("Lỗi xHamster: " + String(error));
    }
}
