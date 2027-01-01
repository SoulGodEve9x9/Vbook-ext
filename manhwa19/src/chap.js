load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = response.html();
    let images = parseChapImages(doc, url);
    // paginated reader (e.g. ?page=2..N): follow same-chapter page links
    let pages = {};
    doc.select("a[href]").forEach(function (a) {
        let href = absUrl(a.attr("href"), url);
        if (href.indexOf(url.split("?")[0]) === 0) {
            let m = href.match(/[?&]page=(\d+)/);
            if (m && parseInt(m[1]) > 1 && parseInt(m[1]) <= 30) pages[href] = 1;
        }
    });
    let pageUrls = [];
    for (let k in pages) pageUrls.push(k);
    pageUrls.sort(function (x, y) { let mx = x.match(/[?&]page=(\d+)/); let my = y.match(/[?&]page=(\d+)/); return (mx ? parseInt(mx[1]) : 0) - (my ? parseInt(my[1]) : 0); });
    for (let i = 0; i < pageUrls.length; i++) {
        let r2 = fetch(pageUrls[i]);
        if (!r2.ok) continue;
        let imgs2 = parseChapImages(r2.html(), pageUrls[i]);
        for (let j = 0; j < imgs2.length; j++) if (images.indexOf(imgs2[j]) === -1) images.push(imgs2[j]);
    }
    if (images.length === 0) return Response.error("No chapter images found");
    if (IMAGE_REFERRER === "origin" || IMAGE_REFERRER === "none") {
        let policy = IMAGE_REFERRER === "origin" ? "origin" : "no-referrer";
        let out = [];
        for (let i = 0; i < images.length; i++) out.push({ link: images[i], referrerpolicy: policy });
        return Response.success(out);
    }
    return Response.success(images);
}
