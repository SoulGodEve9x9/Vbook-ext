load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let response = fetchPage(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = response.html();
    let name = doc.select("h1").text().trim();
    let ogTitle = doc.select("meta[property=og:title]").first();
    if (ogTitle && (ogTitle.attr("content") || "").trim()) name = (ogTitle.attr("content") || "").trim();
    if (!name) name = doc.select("title").text().trim();
    name = cleanName(name.split(/\s+[-_|]\s+/)[0]);
    let cover = "";
    let ogImage = doc.select("meta[property=og:image]").first();
    if (ogImage) cover = absUrl(ogImage.attr("content"));
    if (!cover || /logo|default|social\.png/i.test(cover)) {
        cover = "";
        let cards = parseCards(doc);
        for (let i = 0; i < cards.length; i++) {
            if (cards[i].link === url && cards[i].cover) { cover = cards[i].cover; break; }
        }
    }
    if (!cover) {
        let text = unescapeText(response.text());
        let m = text.match(/"pic"\s*:\s*"(https?:\/\/[^"]+\.(?:jpg|jpeg|png|webp)[^"]*)"/i)
            || text.match(/(https?:\/\/[^\s"'<>]+(?:poster|cover)[^\s"'<>]*\.(?:jpg|jpeg|png|webp))/i);
        if (m) cover = m[1];
    }
    if (!cover && SITE.detailCoverPath) {
        let idm = url.match(/\/id\/(\d+)\//);
        if (idm) {
            let r2 = fetchPage(BASE_URL + SITE.detailCoverPath.replace("{id}", idm[1]));
            if (r2.ok) {
                let doc2 = r2.html();
                let og2 = doc2.select("meta[property=og:image]").first();
                if (og2) cover = absUrl(og2.attr("content"));
                if (!cover) {
                    doc2.select("img[alt]").forEach(function (img) {
                        if (cover) return;
                        let alt = (img.attr("alt") || "").trim();
                        if (alt && (alt === name || name.indexOf(alt) >= 0)) {
                            cover = absUrl(img.attr("data-src") || img.attr("src"));
                        }
                    });
                }
            }
        }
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
        cover: cover,
        description: description,
        detail: meta.detail,
        url: url,
        type: "video",
        format: SITE.format,
        ongoing: ongoing,
        genres: meta.genres
    });
}
