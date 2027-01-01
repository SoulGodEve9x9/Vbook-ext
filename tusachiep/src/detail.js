load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = response.html();
    let name = doc.select("h1").first().text();
    if (!name) name = doc.select("meta[property=og:title]").attr("content");
    let cover = doc.select("meta[property=og:image]").attr("content");
    if (!cover) {
        let img = doc.select("img[itemprop=image], .cover img, .book-cover img, .story-cover img, img[src*=cover]").first();
        if (img.size() > 0) cover = imgSrc(img);
    }
    if (!cover) {
        doc.select("img").forEach(function (im) {
            if (cover) return;
            let src = imgSrc(im);
            if (!src) return;
            if (/logo|icon|favicon|payment|momo|vnpay|zalopay|bank_|nameweb|avatar|banner/i.test(src)) return;
            let alt = im.attr("alt") || "";
            if (!name || alt.indexOf(name) !== -1 || name.indexOf(alt) !== -1 && alt.length > 3) cover = src;
        });
    }
    let author = doc.select("a[href*=tac-gia], a[href*=author]").first().text();
    let desc = doc.select("meta[name=description]").attr("content");
    let descEl = doc.select(".desc-text, .description, .story-description, .gioi-thieu, #gioi-thieu, .summary, .tom-tat").first();
    if (descEl.size() > 0 && descEl.text().length > 50) desc = descEl.html();
    let genres = []; let seen = {};
    doc.select("a[href*=the-loai], a[href*=genre], a[href*=category], a[href*=danh-muc]").forEach(function (a) {
        let t = a.text().replace(/\s+/g, " ").replace(/^\s+|\s+$/g, "");
        let href = a.attr("href");
        if (t && t.length < 40 && !seen[href] && genres.length < 12) {
            seen[href] = 1;
            genres.push({ title: t, input: href, script: "search.js" });
        }
    });
    let bodyText = doc.select("body").text();
    let ongoing = bodyText.indexOf("Hoàn thành") === -1 && bodyText.indexOf("Đã full") === -1 && bodyText.indexOf("Full") === -1;
    return Response.success({
        name: cleanName(name), author: author, cover: absUrl(cover),
        description: desc || "", detail: author ? "Tác giả: " + author : "",
        url: url, type: "novel", format: "novel", ongoing: ongoing, genres: genres
    });
}
