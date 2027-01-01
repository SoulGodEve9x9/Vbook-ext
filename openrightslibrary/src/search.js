load('config.js');
function execute(query, page) {
    query = query || "/audiobooks/";
    let n = parseInt(page) || 1;
    let r = fetch(BASE_URL + "/audiobooks/");
    if (!r.ok) return Response.error("HTTP " + r.status);
    let items = listItems(r.html());
    if (query.charAt(0) !== "/") {
        let q = query.toLowerCase();
        let filtered = [];
        for (let i = 0; i < items.length; i++) {
            if (items[i].name.toLowerCase().indexOf(q) !== -1) filtered.push(items[i]);
        }
        items = filtered;
    }
    let per = 20;
    return Response.success(items.slice((n - 1) * per, n * per),
        items.length > n * per ? String(n + 1) : "");
}
