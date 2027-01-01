
load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let response = fetchDoc(url);
    if (!response) return Response.error("HTTP error");
    let images = [], seen = {};
    response.html().select("#content article img, #content img, article img").forEach(function (img) {
        let src = img.attr("data-src") || img.attr("src");
        if (!src || seen[src]) return;
        seen[src] = 1;
        images.push({ link: absUrl(src), referrerpolicy: "no-referrer" });
    });
    if (!images.length) return Response.error("No images");
    return Response.success(images);
}
