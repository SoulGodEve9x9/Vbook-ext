load('config.js');
function execute(url) {
    url = normalizeUrl(url.split("#")[0]);
    let r = fetch(url);
    if (!r.ok) return Response.error("HTTP " + r.status);
    let doc = r.html();
    return Response.success({
        name: stripTags(doc.select("meta[property='og:title']").attr("content")).replace(/^Nghe Truyện Ma\s+/i, ""),
        cover: doc.select("meta[property='og:image']").attr("content"),
        description: doc.select("meta[name='description']").attr("content"),
        url: url, type: "audio", format: "album", ongoing: false
    });
}
