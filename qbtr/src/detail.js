load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let doc = fetchDoc(url);
    if (!doc) return Response.error("Fetch failed");
    let name = doc.select("h1").first().text().trim().replace(/^[\d.]+万字\s*/, "");
    let cover = "";
    let sels = ["#fmimg img", ".cover img", "#bookimg img", ".bookimg img", ".pic img", ".image img", ".img_span img", ".item-left img", "img[alt]"];
    for (let i = 0; i < sels.length && !cover; i++) {
        let img = doc.select(sels[i]).first();
        if (img && img.attr("src") && img.attr("src").indexOf("logo") === -1) cover = absUrl(img.attr("src"), url);
    }
    if (!cover) { let mm = url.match(/\/bookinfo\/(\d+)\/(\d+)\.html/); if (mm) cover = BASE_URL + "/files/article/image/" + mm[1] + "/" + mm[2] + "/" + mm[2] + "s.jpg"; }
    if (!cover) { let mm2 = url.match(/\/Book\/(\d+)/); if (mm2) cover = BASE_URL + "/images/id/" + mm2[1] + ".jpg"; }
    if (!cover || /nocover/i.test(cover)) cover = absUrl(doc.select("meta[property='og:image']").attr("content") || "", url) || cover;
    let desc = "";
    let dsels = [".book_info", ".infos", "#intro", ".intro", "#bookintro", ".bookintro", "#bookIntro", ".desc", ".description", ".jianjie"];
    for (let i = 0; i < dsels.length && !desc; i++) {
        let el = doc.select(dsels[i]).first();
        if (el && el.text().trim().length > 20) desc = el.html();
    }
    let bodyText = doc.select("body").text();
    let author = "";
    let m = bodyText.match(/\u4f5c\u8005[:\uff1a]\s*([^\s\u3002\uff0c,]{1,20})/);
    if (m) author = m[1];
    let fanqieMeta = fanqieDetailMeta(doc);
    return Response.success({
        name: name, author: author, cover: cover, description: desc,
        detail: fanqieJoinDetail(author ? ("\u4f5c\u8005: " + author) : "", fanqieMeta), url: url,
        type: "novel", format: "novel", ongoing: fanqieMeta.ongoing === null ? true : fanqieMeta.ongoing, genres: fanqieMeta.genres
    });
}
