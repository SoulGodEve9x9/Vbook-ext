load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let m = url.match(/\/live\/([0-9a-f]{32})/);
    let name = "Xem live";
    if (m) {
        let c = apiGet("/service/v2/channels/" + m[1] + "/live-detail");
        let note = lockNote(c);
        if (note) name = "Xem live (" + note + (hasAuth() ? "" : " - chưa cấu hình cookie") + ")";
    }
    return Response.success([{ name: name, url: String(url) }]);
}
