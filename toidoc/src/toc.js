load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let slug = url.replace(/\/+$/, "").split("/").pop();
    let chapters = [];
    for (let page = 0; page < 20; page++) {
        let api = BASE_URL + "/api/proxy/anonymous/chapter/list/" + slug + "/" + page + "/500";
        let response = fetch(api);
        if (!response.ok) break;
        let data = null;
        try { data = response.json(); } catch (e) { break; }
        let list = data && data.data && data.data.data ? data.data.data : [];
        for (let i = 0; i < list.length; i++) {
            let ch = list[i];
            if (!ch.slug) continue;
            chapters.push({
                name: ch.title || ("Chương " + (ch.order || (chapters.length + 1))),
                url: BASE_URL + "/" + slug + "/" + ch.slug,
                description: "", lock: ch.isFree === false, pay: ch.isFree === false
            });
        }
        if (!data.data || !data.data.hasNext || list.length === 0) break;
    }
    if (chapters.length > 0) return Response.success(chapters);
    let response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    return Response.success(parseToc(response.html(), url));
}
