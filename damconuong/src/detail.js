load('config.js');
function cleanDetailName(name) {
    name = cleanText(name);
    name = name.replace(/^Truyện tranh\s+/i, "").replace(/^Truyện\s+/i, "");
    name = name.replace(/\s+mới tại\s+.*$/i, "").replace(/\s+tại\s+(TruyenTranhGay|Navy Team|TeLeTruyen|TeleTruyen|dualeotruyen|quaanhdaocuteo|VinaHentai|VietManhwa|CManga|Dâm Cô Nương|damconuong|Manhwa19|Thiên Thai Truyện).*$/i, "");
    name = name.replace(/\s*[-|]\s*(TruyenTranhGay|Navy Team|TeLeTruyen|TeleTruyen|dualeotruyen|quaanhdaocuteo|VinaHentai|VietManhwa|CManga|Dâm Cô Nương|damconuong|Manhwa19|Thiên Thai Truyện).*$/i, "");
    return cleanText(name);
}
function execute(url) {
    url = normalizeUrl(url);
    let response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = response.html();
    let siteNames = /^(navy|navy team|teletruyen|truyentranhgay|dualeotruyen|qadcuteo|vinahentai|vietmanhwa|manhwa19|damconuong|dâm cô nương|thienthaitruyen|cmanga)$/i;
    let name = "";
    doc.select("h1").forEach(function (h) {
        if (name) return;
        let t = cleanDetailName(h.text());
        let cls = h.attr("class") || "";
        if (t.length >= 3 && !siteNames.test(t) && cls.indexOf("logo") === -1) name = t;
    });
    if (!name) {
        let cands = [];
        doc.select("meta[property=og:title]").forEach(function (m) { cands.push(cleanDetailName(m.attr("content"))); });
        cands.push(cleanDetailName(doc.title().split("|")[0]));
        for (let i = 0; i < cands.length; i++) {
            if (cands[i].length >= 3 && !siteNames.test(cands[i]) && cands[i].length > name.length) name = cands[i];
        }
    }
    let cover = doc.select("meta[property=og:image]").attr("content");
    if (cover && /logo|icon/i.test(cover)) cover = "";
    if (!cover) {
        doc.select("img").forEach(function (img) {
            if (!cover) {
                let src = imgSrcOf(img);
                if (src && !/logo|icon|avatar/i.test(src)) cover = absUrl(src, url);
            }
        });
    } else {
        cover = absUrl(cover, url);
    }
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
