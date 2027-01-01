load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = response.html();
    let cover = doc.select("meta[property='og:image']").attr("content") || auditImgUrl(doc.select(".cover img, .book-cover img, .thumb img, .book img, img[itemprop=image]").first());
    let genres = [];
    doc.select("a").forEach(function (el) { let href = el.attr("href"); if (href && new RegExp("/list/[^/]+/$").test(href)) genres.push({ title: cleanText(el.text()), input: absUrl(href), script: "search.js" }); });
    let fanqieMeta = fanqieDetailMeta(doc);
    return Response.success({
        name: cleanText(doc.select("h1").first().text()) || cleanText(doc.select("meta[property='og:title']").attr("content")) || cleanText(doc.select("title").text()).replace(/免费在线阅读.*$/, "").replace(/[_\-|].*$/, ""),
        author: cleanText(doc.select("").text()),
        cover: absUrl(cover),
        description: doc.select("").html() || doc.select("meta[name='description']").attr("content") || doc.select("meta[property='og:description']").attr("content"),
        detail: fanqieJoinDetail("", fanqieMeta),
        url: url, type: "novel", format: "novel", ongoing: fanqieMeta.ongoing === null ? true : fanqieMeta.ongoing,
        genres: (genres && genres.length ? genres : fanqieMeta.genres)
    });
}
