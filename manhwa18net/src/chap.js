load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let props = propsOf(response.html());
    if (!props || !props.chapterImages) return Response.error("No chapter images");
    let out = [];
    for (let i = 0; i < props.chapterImages.length; i++) {
        let im = props.chapterImages[i];
        let src = typeof im === "string" ? im : im.src;
        if (src) out.push(src);
    }
    if (out.length === 0) return Response.error("No chapter images");
    return Response.success(out);
}
