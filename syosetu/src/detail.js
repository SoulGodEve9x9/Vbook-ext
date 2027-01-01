load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = response.html();
    let cover = doc.select("meta[property='og:image']").attr("content") || doc.select("").attr("src") || doc.select("").attr("data-src");
    let genres = [];
    
    let fanqieMeta = fanqieDetailMeta(doc);
    return Response.success({
        name: cleanText(doc.select("h1").text()) || cleanText(doc.select("title").text()),
        author: cleanText(doc.select(".p-novel__author a").text()),
        cover: absUrl(cover),
        description: doc.select(".p-novel__summary").html() || doc.select("meta[name='description']").attr("content") || doc.select("meta[property='og:description']").attr("content"),
        detail: fanqieJoinDetail("", fanqieMeta),
        url: url, type: "novel", format: "novel", ongoing: fanqieMeta.ongoing === null ? true : fanqieMeta.ongoing,
        genres: (genres && genres.length ? genres : fanqieMeta.genres)
    });
}
