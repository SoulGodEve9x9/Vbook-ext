load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let m = url.match(/\/([^\/:]+):([0-9a-f]{40})/);
    if (!m) return Response.error("Link không hợp lệ");
    let uri = "lbry://" + decodeURIComponent(m[1]) + "#" + m[2];
    let res = rpc("resolve", { urls: [uri] });
    let it = res ? res[uri] : null;
    if (!it || !it.value) return Response.error("Không lấy được thông tin video");
    let v = it.value;
    return Response.success({ name: v.title || m[1], author: it.signing_channel && it.signing_channel.value ? (it.signing_channel.value.title || "") : "",
        cover: v.thumbnail && v.thumbnail.url ? v.thumbnail.url : "", description: v.description || "",
        detail: (feeNote(v) || "Video free") + (hasAuth() ? " · đã cấu hình auth_token/cookie" : " · guest (dán auth_token/cookie nếu video yêu cầu tài khoản)"),
        url: url, type: "video", format: "series", ongoing: false, genres: [] });
}
