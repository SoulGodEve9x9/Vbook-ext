load('config.js');
function execute(url) {
    let s = storyDetail(normalizeUrl(url));
    if (!s) return Response.error("Không tải được chi tiết");
    return Response.success({
        name: s.t, cover: s.img || s.thumb || "", description: s.summary || "",
        author: s.cat || "", url: BASE_URL + "/doc-truyen/" + s.slug,
        type: "audio", format: "audio", ongoing: false
    });
}
