load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let m = url.match(/\/book-detail\/(\d+)/);
    if (!m) return Response.error("Bad detail url");
    let doc = fetchDoc(BASE_URL + "/book-detail/" + m[1]);
    if (!doc) return Response.error("Fetch failed");
    let name = doc.select("meta[property=\"og:title\"]").attr("content") || cleanText(doc.title()).split("_")[0];
    let author = doc.select("meta[property=\"og:novel:author\"]").attr("content") || "";
    let desc = doc.select("meta[property=\"og:description\"]").attr("content") || "";
    let cover = doc.select("meta[property=\"og:image\"]").attr("content") || "";
    let fanqieMeta = fanqieDetailMeta(doc);
    return Response.success({
        name: name, author: author, cover: cover, description: desc,
        detail: fanqieJoinDetail(author ? ("作者: " + author) : "", fanqieMeta), url: BASE_URL + "/book-detail/" + m[1],
        type: "novel", format: "novel", ongoing: fanqieMeta.ongoing === null ? true : fanqieMeta.ongoing, genres: fanqieMeta.genres
    });
}
