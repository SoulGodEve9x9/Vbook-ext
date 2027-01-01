load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let m = url.match(/\/book2\/(\d+)/);
    if (!m) return Response.error("Bad detail url");
    let doc = fetchDoc(url);
    if (!doc) return Response.error("Fetch failed");
    let title = cleanText(doc.title());
    let name = title;
    let tm = title.match(/《([^》]+)》/);
    if (tm) name = tm[1];
    let author = doc.select("meta[name=author]").attr("content") || "";
    author = author.split(",")[0].trim();
    let desc = doc.select("meta[name=description]").attr("content") || "";
    let fanqieMeta = fanqieDetailMeta(doc);
    return Response.success({
        name: name, author: author, cover: coverOf(m[1]), description: desc,
        detail: fanqieJoinDetail(author ? ("作者: " + author) : "", fanqieMeta), url: BASE_URL + "/book2/" + m[1],
        type: "novel", format: "novel", ongoing: fanqieMeta.ongoing === null ? true : fanqieMeta.ongoing, genres: fanqieMeta.genres
    });
}
