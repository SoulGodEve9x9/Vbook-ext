load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let images = parseChapImages(response.html(), url);
    if (images.length === 0) return Response.error("No chapter images found");
    if (IMAGE_REFERRER === "origin" || IMAGE_REFERRER === "none") {
        let policy = IMAGE_REFERRER === "origin" ? "origin" : "no-referrer";
        let out = [];
        for (let i = 0; i < images.length; i++) out.push({ link: images[i], referrerpolicy: policy });
        return Response.success(out);
    }
    return Response.success(images);
}
