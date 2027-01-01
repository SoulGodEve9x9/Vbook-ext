load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = response.html();
    let name = cleanText(doc.select("h1").first().text()) || cleanText(doc.select("meta[property=og:title]").attr("content"));
    name = name.replace(/\s*[-|]\s*(Viet69VN|PhimSexClub|SexLenLut|SexTop1).*$/i, "");
    let cover = absUrl(doc.select("meta[property=og:image]").attr("content"));
    let desc = doc.select("meta[name=description]").attr("content") || "";
    let genres = []; let seen = {};
    doc.select("a[href]").forEach(function (el) {
        let href = el.attr("href") || "";
        if (/^\/phim-sex-[^/]+\/?$/.test(href.replace(/^https?:\/\/[^/]+/, ""))) {
            let t = cleanText(el.text());
            if (t && !seen[href] && genres.length < 10) { seen[href] = 1; genres.push({ title: t, input: absUrl(href), script: "search.js" }); }
        }
    });
    let meta = detailMeta(doc);
    return Response.success({ name: name, author: meta.author, cover: cover, description: desc || meta.synopsis, detail: meta.detail || desc, url: url, type: "video", format: "series", ongoing: false, genres: genres.length ? genres : meta.genres });
}
