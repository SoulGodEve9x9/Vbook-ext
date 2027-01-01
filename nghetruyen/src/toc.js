load('config.js');
function execute(url) {
    let s = storyDetail(normalizeUrl(url));
    if (!s) return Response.error("Không tải được chi tiết");
    return Response.success([{ name: s.t, url: BASE_URL + "/doc-truyen/" + s.slug }]);
}
