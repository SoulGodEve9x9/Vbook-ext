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
    // Real synopsis block when the page carries one (longer than SEO meta).
    let synopsis = "";
    doc.select("[class*=summary], [class*=synopsis], [class*=description], [itemprop=description]").forEach(function (el) {
        if (synopsis) return;
        let t = cleanText(el.text());
        if (t.length >= 60 && t.length <= 3000 && !/^(read|đọc truyện).{0,80}(online|miễn phí|free)/i.test(t) && !/漫画简介|作者角色|Thanks for your vote/.test(t) && !/^(home|trang chủ)\b/i.test(t)) synopsis = t;
    });
    if (synopsis && synopsis.length > (description || "").length) description = synopsis;
    let genres = [];
    let seen = {};
    let seenTitle = {};
    doc.select("a[href]").forEach(function (a) {
        let href = a.attr("href");
        let title = cleanText(a.text());
        if (!title || title.length > 40 || seen[href] || seenTitle[title.toLowerCase()]) return;
        if (!isGenreHref(href)) return;
        if (/^(tất cả|all|all genres|genres?|thể loại|分类|查看更多|更多|全部|categories|instagram)$/i.test(title)) return;
        seen[href] = true;
        seenTitle[title.toLowerCase()] = true;
        genres.push({ title: title, input: pathOf(absUrl(href, url)), script: "search.js" });
    });
    let genreCount = genres.length;
    if (genres.length > 12) genres = genres.slice(0, 12);
    // Author: JSON-LD, author link, labelled row, then meta author.
    let author = "";
    let htmlText = "";
    try { htmlText = doc.html() || ""; } catch (e) {}
    let jm = htmlText.match(/"author"\s*:\s*(?:\{[^}]*"name"\s*:\s*"([^"]{1,80})"|"([^"]{1,80})")/);
    if (jm) author = cleanText(jm[1] || jm[2] || "");
    if (!author) {
        doc.select("a[href]").forEach(function (a) {
            if (author) return;
            let href = a.attr("href") || "";
            let t = cleanText(a.text());
            if (t && t.length <= 60 && /(\/author\/|author=|tac-gia|\/artist\/)/i.test(href)) author = t;
        });
    }
    let status = "";
    doc.select("li, p, td, dt, dd, span").forEach(function (el) {
        let t = cleanText(el.text());
        if (!t || t.length > 120) return;
        let m;
        if (!author && (m = t.match(/^(?:author|artist|tác giả|作者|作家|原作|著者|作画)\s*[:：]\s*(.+)$/i))) author = cleanText(m[1]);
        if (!status && (m = t.match(/^(?:status|trạng thái|状态|狀態|連載|连载)\s*[:：]\s*(.+)$/i))) status = cleanText(m[1]);
    });
    if (!author) author = cleanText(doc.select("meta[name=author]").attr("content"));
    if (author) author = author.replace(/\u([0-9a-fA-F]{4})/g, function (m, h) { return String.fromCharCode(parseInt(h, 16)); });
    if (author) author = author.replace(/\\/g, "");
    if (author && author.length > 80) author = "";
    if (author && /^(admin|administrator|editor|unknown|đang cập nhật|未詳|不明)$/i.test(author)) author = "";
    if (author) {
        let normAuthor = author.toLowerCase().replace(/[^a-z0-9]/g, "");
        let normSite = "Dâm Cô Nương".toLowerCase().replace(/[^a-z0-9]/g, "");
        if (normAuthor === normSite || normAuthor === normSite + "truyen" || normAuthor === normSite + "manga" || normAuthor === normSite + "comic" || normAuthor === normSite + "manhwa") author = "";
    }
    if (author && author.toLowerCase().replace(/\s+/g, "") === "Dâm Cô Nương".toLowerCase().replace(/\s+/g, "")) author = "";
    let ongoing = true;
    let statusText = "";
    if (status) {
        if (/(completed|complete|hoàn thành|full|完结|完結|结束)/i.test(status)) { ongoing = false; statusText = "Hoàn thành"; }
        else if (/(ongoing|updating|đang|连载|連載|更新)/i.test(status)) statusText = "Đang cập nhật";
        else statusText = status;
    }
    let parts = [];
    if (statusText) parts.push(statusText);
    if (genreCount > 0 && genreCount <= 12) {
        let names = [];
        for (let i = 0; i < genres.length && i < 6; i++) names.push(genres[i].title);
        if (names.length) parts.push(names.join(" / "));
    }
    if (author) parts.push("Tác giả: " + author);
    let detail = {
        name: name,
        author: author,
        cover: cover,
        description: description,
        detail: parts.length ? parts.join(" · ") : description,
        url: url,
        type: "comic",
        format: "comic",
        ongoing: ongoing,
        genres: genres,
        suggests: [{ title: "Cập nhật gần đây", input: LIST_PATH, script: "search.js" }]
    };
    if (IMAGE_REFERRER === "origin") detail.referrerpolicy = "origin";
    if (IMAGE_REFERRER === "none") detail.referrerpolicy = "no-referrer";
    return Response.success(detail);
}
