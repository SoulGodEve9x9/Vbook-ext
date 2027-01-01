load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let bm = url.match(/\/titles\/([A-Za-z0-9]+)/);
    if (bm) {
        let response = fetch("https://api.novelbuddy.me/titles/" + bm[1] + "/chapters");
        if (response.ok) {
            let data = null;
            try { data = response.json(); } catch (e) {}
            let list = data && data.data && data.data.chapters ? data.data.chapters : [];
            if (list.length > 0) {
                let chapters = [];
                for (let i = list.length - 1; i >= 0; i--) {
                    if (!list[i].url) continue;
                    chapters.push({ name: cleanText(list[i].name) || list[i].url, url: absUrl(list[i].url), description: "", lock: false, pay: false });
                }
                if (chapters.length > 0) return Response.success(chapters);
            }
        }
    }
    let response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = response.html();
    let needle = bm ? "/titles/" + bm[1] : "";
    let chapters = []; let seen = {};
    doc.select("a[href]").forEach(function (a) {
        let href = absUrl(a.attr("href")).split("#")[0];
        if (!new RegExp("novelbuddy\\.me/titles/[^/]+/[^/]+$").test(href)) return;
        if (needle && href.indexOf(needle) === -1) return;
        if (seen[href]) return; seen[href] = true;
        let name = cleanText(a.text()) || cleanText(a.attr("title"));
        chapters.push({ name: name || href, url: href, description: "", lock: false, pay: false });
    });
    chapters.reverse();
    return Response.success(chapters);
}
