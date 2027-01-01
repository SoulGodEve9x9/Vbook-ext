load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = response.html();
    let cover = doc.select("meta[property='og:image']").attr("content") || doc.select(".book img").attr("src") || doc.select(".book img").attr("data-src");
    let genres = [];
    doc.select(".info a").forEach(function (el) { let href = el.attr("href"); if (href && new RegExp("/genres/").test(href)) genres.push({ title: cleanText(el.text()), input: absUrl(href), script: "search.js" }); });
    let fanqieMeta = fanqieDetailMeta(doc);
    return Response.success({
        name: cleanText(doc.select("h1").first().text()) || cleanText(doc.select("meta[property='og:title']").attr("content")) || cleanText(doc.select("title").text()).replace(/免费在线阅读.*$/, "").replace(/[_\-|].*$/, ""),
        author: cleanText(doc.select(".info a[href*=\"author\"]").text()),
        cover: absUrl(cover),
        description: doc.select(".desc-text").html() || doc.select("meta[name='description']").attr("content") || doc.select("meta[property='og:description']").attr("content"),
        detail: fanqieJoinDetail("", fanqieMeta),
        url: url, type: "novel", format: "novel", ongoing: fanqieMeta.ongoing === null ? true : fanqieMeta.ongoing,
        genres: (genres && genres.length ? genres : fanqieMeta.genres)
    });
}
