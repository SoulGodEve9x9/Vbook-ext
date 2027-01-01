load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let response = fetchPage(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = response.html();
    let name = SITE.titleFromTag ? "" : doc.select("h1").text().trim();
    let ogTitle = doc.select("meta[property=og:title]").first();
    if (!name && ogTitle) name = (ogTitle.attr("content") || "").split(/[-_|]/)[0].trim();
    if (!name) name = doc.select("title").text().split(/[-_|]/)[0].trim();
    let cover = "";
    let ogImage = doc.select("meta[property=og:image]").first();
    if (ogImage) cover = absUrl(ogImage.attr("content"));
    if (!cover || /expose\.|default/i.test(cover)) {
        let cards = parseCards(doc);
        for (let i = 0; i < cards.length; i++) {
            if (cards[i].link === url && cards[i].cover) { cover = cards[i].cover.replace(/#script=cover\.js$/, ""); break; }
        }
    }
    if (!cover) {
        doc.select("img").forEach(function (img) {
            if (cover) return;
            let v = absUrl(img.attr("data-src") || img.attr("data-original") || img.attr("src"));
            let alt = img.attr("alt") || "";
            if (v && !/logo|icon|qr|placeholder|default/i.test(v) && (alt === name || /poster|cover|pic|thumb/i.test(img.attr("class") || ""))) cover = v;
        });
    }
    let description = "";
    let ogDesc = doc.select("meta[property=og:description]").first();
    if (ogDesc) description = (ogDesc.attr("content") || "").trim();
    let bodyText = doc.select("body").text() || "";
    let ongoing = /连载|更新至|更新中/.test(bodyText) && bodyText.indexOf("已完结") < 0;
    let meta = detailMeta(doc);
    if (!description && meta.synopsis) description = meta.synopsis;
    return Response.success({
        name: name,
        author: meta.author || SITE.name,
        cover: withCover(cover),
        description: description,
        detail: meta.detail,
        url: url,
        type: "video",
        format: SITE.format,
        ongoing: ongoing,
        genres: meta.genres
    });
}
