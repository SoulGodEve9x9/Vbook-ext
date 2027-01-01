load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = response.html();
    let cover = doc.select("meta[property='og:image']").attr("content") || auditImgUrl(doc.select(".cover img, .book-cover img, .thumb img, .book img, img[itemprop=image]").first());
    let genres = [];
    
    let fanqieMeta = fanqieDetailMeta(doc);
    return Response.success({
        name: cleanText(doc.select("h1").first().text()) || cleanText(doc.select("meta[property='og:title']").attr("content")) || cleanText(doc.select("title").text()).replace(/免费在线阅读.*$/, "").replace(/[_\-|].*$/, ""),
        author: cleanText(doc.select(".p-novel__author a").text()),
        cover: absUrl(cover),
        description: doc.select(".p-novel__summary").html() || doc.select("meta[name='description']").attr("content") || doc.select("meta[property='og:description']").attr("content"),
        detail: fanqieJoinDetail("", fanqieMeta),
        url: url, type: "novel", format: "novel", ongoing: fanqieMeta.ongoing === null ? true : fanqieMeta.ongoing,
        genres: (genres && genres.length ? genres : fanqieMeta.genres)
    });
}
