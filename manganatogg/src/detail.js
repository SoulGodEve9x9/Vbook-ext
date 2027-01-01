load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = response.html();
    let name = cleanText(doc.select("h1").text());
    let ogTitle = cleanText(doc.select("meta[property=og:title]").attr("content"));
    if (!name) name = ogTitle;
    if (!name || name.length < 3) {
        let t = cleanText(doc.title());
        if (t) name = t.split("|")[0].trim();
    }
    name = name.replace(/^(Read|18\+|Komik|Baca Komik)\s+/i, "");
    let cover = doc.select("meta[property=og:image]").attr("content");
    if (cover && /logo|icon/i.test(cover)) cover = "";
    if (!cover) {
        doc.select("img").forEach(function (img) {
            if (!cover) {
                let src = imgSrcOf(img);
                if (src && !/logo|icon|avatar/i.test(src)) cover = absUrl(src, url);
            }
        });
    }
    if (cover && cover.indexOf("_next/image") !== -1) { let m = cover.match(/[?&]url=([^&]+)/); if (m) { try { cover = decodeURIComponent(m[1]); } catch (e) {} } }
    let description = doc.select("meta[property=og:description]").attr("content") || doc.select("meta[name=description]").attr("content");
    let genres = [];
    let seen = {};
    doc.select("a[href]").forEach(function (a) {
        let href = a.attr("href");
        let title = cleanText(a.text());
        if (!title || title.length > 60 || seen[href]) return;
        if (!/(genre|category|the-loai|tag|genres|classify|webtoon-genre|manga-genre|publication-genre)/i.test(href)) return;
        seen[href] = true;
        genres.push({ title: title, input: pathOf(absUrl(href, url)), script: "search.js" });
    });
    let detail = {
        name: name,
        author: cleanText(doc.select("meta[name=author]").attr("content")),
        cover: cover,
        description: description,
        detail: description,
        url: url,
        type: "comic",
        format: "comic",
        ongoing: true,
        genres: genres
    };
    if (IMAGE_REFERRER === "origin") detail.referrerpolicy = "origin";
    if (IMAGE_REFERRER === "none") detail.referrerpolicy = "no-referrer";
    return Response.success(detail);
}
