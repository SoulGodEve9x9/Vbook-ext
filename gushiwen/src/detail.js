load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = response.html();
    let name = cleanName(doc.select(".entry-title, article h1, main h1, h1.title, .article-title, .post-title").first().text());
    if (!name) name = cleanName(doc.select("meta[property=og:title]").attr("content"));
    if (!name) name = cleanName(doc.select("h1").first().text());
    if (!name) name = cleanName(doc.title());
    name = name.replace(/\s*[|\-_]\s*[^|\-_]{2,40}$/, function (m) { return name.length - m.length > 10 ? "" : m; });
    name = name.replace(/^The History Place\s*-\s*/i, "");
    let cover = doc.select("meta[property=og:image]").attr("content")
        || doc.select("meta[name=twitter:image]").attr("content") || "";
    if (!cover) {
        let img = doc.select("article img, .entry-content img, main img, .content img, img").first();
        if (img.size() > 0) cover = imgSrc(img, url);
    }
    if (!cover && COVER_TEMPLATE) cover = COVER_TEMPLATE.replace("{title}", encodeURIComponent(name));
    if (!cover) cover = FALLBACK_COVER;
    let author = cleanText(doc.select("meta[name=author]").attr("content"))
        || cleanText(doc.select("a[rel=author], .author a, .byline a").first().text());
    let desc = doc.select("meta[name=description]").attr("content")
        || doc.select("meta[property=og:description]").attr("content") || "";
    let descEl = doc.select(".entry-summary, .excerpt, .summary, .description, .lead, .sapo").first();
    if (descEl.size() > 0 && descEl.text().length > 60) desc = descEl.html();
    let authorSplit = name.match(/^(.*?)\s*作者[:：]\s*(.+)$/);
    if (authorSplit) { name = authorSplit[1]; if (!author) author = authorSplit[2]; }
    if (desc && (desc === name || (desc.length < 30 && /官方网站|official website/i.test(desc)))) desc = "";
    if (!cover || /(favicon|logo|og-default|wechat_share|siteimg|APP\.png)/i.test(cover)) {
        let altImg = "";
        doc.select("img").forEach(function (im) {
            if (altImg) return;
            let s = imgSrc(im, url);
            if (s && !/(favicon|logo|icon|share|siteimg|APP\.png|btn|button)/i.test(s)) altImg = s;
        });
        cover = altImg || cover;
    }
    if (!author) {
        let src = cleanText(doc.select(".source").first().text());
        if (src) author = src.replace(/\s*〔/g, " · ").replace(/〕/g, "");
    }
    let genres = [];
    let seen = {};
    doc.select("a[href]").forEach(function (a) {
        let href = a.attr("href") || "";
        if (!/(category|genre|tag|topic|period|danh-muc|the-loai|chuyen-muc)/i.test(href)) return;
        if (DETAIL_RE && (new RegExp(DETAIL_RE)).test(pathOf(absUrl(href, url)))) return;
        let t = cleanText(a.text());
        if (!t || t.length > 45 || seen[href] || genres.length >= 10) return;
        seen[href] = 1;
        genres.push({ title: t, input: absUrl(href, url), script: "search.js" });
    });
    let detailParts = [];
    if (author) detailParts.push("Tác giả: " + author);
    let date = cleanText(doc.select("time").first().text())
        || cleanText(doc.select("meta[property=article:published_time]").attr("content")).substring(0, 10);
    if (date) detailParts.push(date);
    if (genres.length) detailParts.push(genres.map(function (g) { return g.title; }).join(", "));
    return Response.success({
        name: name, author: author, cover: absUrl(cover, url),
        description: desc || "", detail: detailParts.join("\n"),
        url: url, type: "novel", format: "novel", ongoing: false, genres: genres
    });
}
