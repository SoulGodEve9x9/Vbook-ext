load('config.js');
function execute(query, page) {
    query = query || "collection:librivoxaudio";
    let n = parseInt(page) || 1;
    let q;
    if (query.indexOf("collection:") === 0 || query.indexOf("language:") === 0) q = "mediatype:audio AND (" + query + ")";
    else if (query.charAt(0) === "/") q = "mediatype:audio AND collection:librivoxaudio";
    else q = "mediatype:audio AND (" + query + ")";
    let data = fetchJson(searchUrl(q, n));
    if (!data) return Response.error("Không tải được Internet Archive");
    let items = docItems(data.response.docs || []);
    let total = data.response.numFound || 0;
    return Response.success(items, total > n * 20 ? String(n + 1) : "");
}
