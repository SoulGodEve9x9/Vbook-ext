load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let m = url.match(/\/book\/(\d+)/);
    if (!m) return Response.error("Bad detail url");
    let doc = fetchDoc(BASE_URL + "/book/" + m[1] + "/");
    if (!doc) return Response.error("Fetch failed");
    let name = doc.select("meta[property=\"og:novel:book_name\"]").attr("content") || doc.select("meta[property=\"og:title\"]").attr("content") || "";
    if (!name) name = cleanText(doc.title()).split("(")[0].split("_")[0].trim();
    let author = doc.select("meta[property=\"og:novel:author\"]").attr("content") || "";
    let desc = doc.select("meta[property=\"og:description\"]").attr("content") || "";
    let cover = doc.select("meta[property=\"og:image\"]").attr("content") || coverOf(m[1]);
    if (cover.indexOf("//") === 0) cover = "https:" + cover;
    let fanqieMeta = fanqieDetailMeta(doc);
    return Response.success({
        name: name, author: author, cover: cover, description: desc,
        detail: fanqieJoinDetail(author ? ("作者: " + author) : "", fanqieMeta), url: BASE_URL + "/book/" + m[1] + "/",
        type: "novel", format: "novel", ongoing: fanqieMeta.ongoing === null ? true : fanqieMeta.ongoing, genres: fanqieMeta.genres
    });
}
