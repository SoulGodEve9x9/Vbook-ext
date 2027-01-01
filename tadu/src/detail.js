load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let doc = fetchDoc(url);
    if (!doc) return Response.error("Fetch failed");
    let name = doc.select('meta[property="og:novel:book_name"]').attr("content") || "";
    if (!name) name = doc.select("h1").first().text().trim();
    if (!name) name = (doc.select('meta[property="og:title"]').attr("content") || "").split("_")[0].split("-")[0].trim();
    name = name.replace(/^[\d.]+万字\s*/, "");
    let cover = doc.select('meta[property="og:image"]').attr("content") || "";
    if (cover) cover = absUrl(cover, url);
    if (!cover) {
        let fallback = "";
        doc.select("img").forEach(function (img) {
            let s = img.attr("data-src") || img.attr("src") || "";
            if (!s || s.indexOf("logo") !== -1 || s.indexOf("nocover") !== -1 || s.indexOf("loading") !== -1 || s.indexOf("icon") !== -1) return;
            if ((img.attr("alt") || "").trim() === name && !cover) cover = absUrl(s, url);
            else if (!fallback && (s.indexOf("cover") !== -1 || s.indexOf("book") !== -1 || s.indexOf("/img/") !== -1)) fallback = absUrl(s, url);
        });
        if (!cover) cover = fallback;
    }
    if (!cover) cover = coverFromTpl(url);
    let desc = doc.select('meta[property="og:description"]').attr("content") || "";
    if (!desc || desc.length < 20) {
        let dsels = ["#intro", ".intro", "#bookintro", ".bookintro", "#bookIntro", ".desc", ".description", ".jianjie", ".articlebody"];
        for (let i = 0; i < dsels.length; i++) {
            let el = doc.select(dsels[i]).first();
            if (el && el.text().trim().length > 20) { desc = el.html(); break; }
        }
    }
    let author = doc.select('meta[property="og:novel:author"]').attr("content") || "";
    if (!author) {
        let m = doc.select("body").text().match(/作者[:：]\s*([^\s。，,]{1,20})/);
        if (m) author = m[1];
    }
    let fanqieMeta = fanqieDetailMeta(doc);
    return Response.success({
        name: name, author: author, cover: cover, description: desc,
        detail: fanqieJoinDetail(author ? ("作者: " + author) : "", fanqieMeta), url: url,
        type: "novel", format: "novel", ongoing: fanqieMeta.ongoing === null ? true : fanqieMeta.ongoing, genres: fanqieMeta.genres
    });
}
