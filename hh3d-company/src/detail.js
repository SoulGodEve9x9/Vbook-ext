load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let doc = fetchDoc(url);
    if (!doc) return Response.error("Cannot load detail");
    let name = cleanText(doc.select("h1.entry-title").first().text());
    if (!name) name = cleanText(doc.select("meta[property=og:title]").attr("content"));
    if (!name) name = cleanText(doc.select("h1").first().text());
    name = name.replace(/^(Xem phim|Watch)\s+/i, "").replace(/\s*[-|]\s*(Vietsub|Thuyết minh|Full HD|HD).*$/i, "");
    let cover = absUrl(doc.select("meta[property=og:image]").attr("content"));
    if (!cover) cover = coverOf(doc.select("body").first());
    let desc = doc.select("meta[name=description]").attr("content") || doc.select("meta[property=og:description]").attr("content") || "";
    let genres = [];
    let seen = {};
    doc.select("a[href]").forEach(function (el) {
        let href = el.attr("href") || "";
        if (/\/(the-loai|genre|genres|category|country|quoc-gia)\//.test(href)) {
            let title = cleanText(el.text());
            if (title && !seen[href] && genres.length < 12) {
                seen[href] = true;
                genres.push({ title: title, input: absUrl(href), script: "search.js" });
            }
        }
    });
    let meta = detailMeta(doc);
    return Response.success({
        name: name, author: meta.author, cover: cover, description: desc || meta.synopsis,
        detail: meta.detail || desc, url: url, type: "video", format: "series",
        ongoing: true, genres: genres.length ? genres : meta.genres
    });
}
