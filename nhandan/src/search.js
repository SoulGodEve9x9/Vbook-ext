load('config.js');
// Input is an RSS feed path (home/genre) or a keyword filtered over the home feed.
function execute(query, page) {
    query = query || "";
    let n = parseInt(page) || 1;
    let items;
    if (query.indexOf("/") === 0 || query.indexOf("http") === 0 || query === "") {
        items = feedItems(query || HOME_FEED);
    } else {
        let all = feedItems(HOME_FEED);
        if (!all) return Response.error("Không tải được RSS");
        let q = query.toLowerCase();
        items = [];
        for (let i = 0; i < all.length; i++) {
            if ((all[i].name + " " + all[i].description).toLowerCase().indexOf(q) !== -1) items.push(all[i]);
        }
    }
    if (!items) return Response.error("Không tải được RSS");
    let per = 20;
    let slice = items.slice((n - 1) * per, n * per);
    return Response.success(slice, items.length > n * per ? String(n + 1) : "");
}
