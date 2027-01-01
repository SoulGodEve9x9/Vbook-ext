load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let name = "Xem video";
    let m = url.match(/\/([^\/:]+):([0-9a-f]{40})/);
    if (m) {
        let uri = "lbry://" + decodeURIComponent(m[1]) + "#" + m[2];
        let res = rpc("resolve", { urls: [uri] });
        let it = res ? res[uri] : null;
        let note = it ? feeNote(it.value) : "";
        if (note) name = "Xem video (" + note + (hasAuth() ? "" : " - chưa cấu hình auth_token/cookie") + ")";
    }
    return Response.success([{ name: name, url: String(url) }]);
}
