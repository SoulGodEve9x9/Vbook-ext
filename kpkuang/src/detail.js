load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let response = fetchPage(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = response.html();
    let name = doc.select("h1").text().trim();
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
        // Detail poster often sits in an <img alt="<title>"> with no og:image.
        doc.select("img").forEach(function (img) {
            if (cover) return;
            let alt = (img.attr("alt") || "").trim();
            let src = img.attr("data-original") || img.attr("data-src") || img.attr("src") || "";
            if (name && alt === name && src && !/logo|\.gif($|\?)/i.test(src)) cover = absUrl(src);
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
