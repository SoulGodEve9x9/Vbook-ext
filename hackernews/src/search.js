load('config.js');
let TAGS = { front_page: 1, story: 1, ask_hn: 1, show_hn: 1, job: 1 };
function execute(query, page) {
    query = query || "front_page";
    let n = parseInt(page) || 1;
    let url;
    if (TAGS[query]) url = API + "/search?tags=" + query + "&hitsPerPage=30&page=" + (n - 1);
    else url = API + "/search?query=" + encodeURIComponent(query) + "&tags=story&hitsPerPage=30&page=" + (n - 1);
    let data = fetchJson(url);
    if (!data) return Response.error("Không tải được Hacker News");
    let items = hitItems(data.hits || []);
    return Response.success(items, n < (data.nbPages || 1) ? String(n + 1) : "");
}
