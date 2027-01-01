load('config.js');
function execute(query, page) {
    query = query || "/hottest";
    let n = parseInt(page) || 1;
    if (query.charAt(0) !== "/") {
        let hot = fetchJson(BASE_URL + "/hottest.json") || [];
        let q = query.toLowerCase();
        let filtered = [];
        for (let i = 0; i < hot.length; i++) {
            if ((hot[i].title + " " + (hot[i].tags || []).join(" ")).toLowerCase().indexOf(q) !== -1) filtered.push(hot[i]);
        }
        return Response.success(storyItems(filtered), "");
    }
    let data = fetchJson(BASE_URL + query + ".json?page=" + n);
    if (!data) return Response.error("Không tải được Lobsters");
    return Response.success(storyItems(data), data.length >= 25 ? String(n + 1) : "");
}
