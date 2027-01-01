load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let bm = url.match(/\/novel\/([^/]+)\//);
    if (bm) {
        let api = BASE_URL + "/wp-json/noveils/v1/chapters?paged=1&perpage=10000&category=" + encodeURIComponent(bm[1]);
        let response = fetch(api);
        if (response.ok) {
            let data = null;
            try { data = response.json(); } catch (e) {}
            if (data && data.length) {
                let chapters = [];
                for (let i = 0; i < data.length; i++) {
                    if (!data[i].permalink) continue;
                    chapters.push({ name: cleanText(data[i].post_title) || data[i].permalink, url: data[i].permalink, description: "", lock: false, pay: false });
                }
                if (chapters.length > 0) return Response.success(chapters);
            }
        }
    }
    let response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = response.html();
    let needle = bm ? "/" + bm[1] + "/chapter-" : "";
    let chapters = []; let seen = {};
    doc.select("a[href]").forEach(function (a) {
        let href = absUrl(a.attr("href")).split("#")[0];
        if (!new RegExp("novelgo\\.id/[^/]+/chapter-[^/]+/$").test(href)) return;
        if (needle && href.indexOf(needle) === -1) return;
        if (seen[href]) return; seen[href] = true;
        let name = cleanText(a.text()) || cleanText(a.attr("title"));
        if (name.toLowerCase() === "read") name = "Chapter 1";
        chapters.push({ name: name || href, url: href, description: "", lock: false, pay: false });
    });
    return Response.success(chapters);
}
