load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let fetchUrl = url;
    if (FILTER_UNDERAGE && fetchUrl.indexOf("view_adult") === -1) fetchUrl += (fetchUrl.indexOf("?") === -1 ? "?" : "&") + "view_adult=true";
    let response = fetch(fetchUrl);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = response.html();
    if (FILTER_UNDERAGE && /\/tags\/Underage/i.test(doc.html())) return Response.error("Filtered");
    let name = cleanText(doc.select("h2.title, h3.title, .title.heading").first().text());
    if (!name) name = cleanText(doc.select("h1").first().text());
    let h2 = cleanText(doc.select("h2").first().text());
    if (h2 && (name.length < 4 || /\.com$|\.net$|\.org$|Archive$/i.test(name))) name = h2.replace(/\s+by\s+\S+$/i, "");
    if (!name) name = cleanText(doc.select("meta[property=og:title]").attr("content"));
    if (!name) name = cleanText(doc.title()).split("|")[0].split(" - ")[0].trim();
    name = name.replace(/^(Watch|Read)\s+/i, "").replace(/\s+(Hentai\s+)?(Online\s+)?Free.*$/i, "").trim();
    let cover = doc.select("meta[property=og:image]").attr("content");
    if (cover && /logo|icon/i.test(cover)) cover = "";
    if (!cover) {
        doc.select("img").forEach(function (img) {
            if (!cover) { let src = imgSrcOf(img); if (src) cover = absUrl(src, url); }
        });
    }
    let description = doc.select("meta[property=og:description]").attr("content") || doc.select("meta[name=description]").attr("content");
    let genres = []; let seen = {};
    doc.select("a[href]").forEach(function (a) {
        let href = a.attr("href"); let title = cleanText(a.text());
        if (!title || title.length > 50 || seen[href]) return;
        if (!/(genre|category|tag|tags|themes)/i.test(href)) return;
        if (FILTER_UNDERAGE && /underage/i.test(title + href)) return;
        seen[href] = true;
        genres.push({ title: title, input: absUrl(href, url).replace(BASE_URL, ""), script: "search.js" });
    });
    let meta = detailMeta(doc);
    if (!description && meta.synopsis) description = meta.synopsis;
    return Response.success({
        name: name, author: cleanText(doc.select("meta[name=author]").attr("content")),
        cover: cover, description: description, detail: meta.detail || description, url: url,
        type: "video", format: "series", ongoing: true, genres: genres.filter(function (g) { return !/^(Tags|Genres|Genre|Category)$/i.test(g.title); }).slice(0, 30)
    });
}
