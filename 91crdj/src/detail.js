load('config.js');
// Detail page carries 作品资料 (category/status/episodes/heat/dates), score,
// tag links and a synopsis. Surface all of it.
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
    let bodyText = (doc.select("body").text() || "").replace(/\s+/g, " ");
    let description = "";
    let syn = bodyText.match(/作品简介\s*(.+?)\s*展开/);
    if (syn) description = syn[1].trim();
    if (!description) {
        let ogDesc = doc.select("meta[property=og:description]").first();
        if (ogDesc) description = (ogDesc.attr("content") || "").trim();
    }
    let genres = [], seenGenre = {};
    doc.select("a[href]").forEach(function (a) {
        let href = a.attr("href") || "";
        let label = (a.text() || "").trim();
        if (/^\/biaoqian\/[a-z0-9-]+\/$/.test(href) && label && !seenGenre[href]) {
            seenGenre[href] = true;
            genres.push({ title: label, input: href + "page/{page}/", script: "search.js" });
        }
    });
    let parts = [], m, category = "", status = "";
    if ((m = bodyText.match(/分类\s*(成人短剧|成人漫剧|真人剧)/))) { category = m[1]; parts.push(category); }
    if ((m = bodyText.match(/状态\s*(更新中|完结)/))) {
        status = m[1];
        parts.push(status === "完结" ? "Hoàn thành" : "Đang cập nhật");
    }
    if ((m = bodyText.match(/集数\s*共\s*(\d+)\s*集/))) parts.push(m[1] + " tập");
    if ((m = bodyText.match(/作品评分\s*([\d.]+)\s*\/\s*10/))) parts.push("★" + m[1]);
    if ((m = bodyText.match(/热度\s*([\d.]+万)/))) parts.push(m[1] + "热度");
    if ((m = bodyText.match(/发布\s*(\d{4}-\d{2}-\d{2})/))) parts.push("Phát hành " + m[1]);
    if ((m = bodyText.match(/更新\s*(\d{4}-\d{2}-\d{2})/))) parts.push("Cập nhật " + m[1]);
    if (genres.length) parts.push(genres.map(function (g) { return g.title; }).join(" / "));
    return Response.success({
        name: name,
        author: category || SITE.name,
        cover: withCover(cover),
        description: description,
        detail: parts.join(" · "),
        url: url,
        type: "video",
        format: SITE.format,
        ongoing: status !== "完结",
        genres: genres,
        suggests: [{ title: "Có thể bạn thích", input: url, script: "similar.js" }]
    });
}
