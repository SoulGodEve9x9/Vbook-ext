load('config.js');
function execute(data) {
    data = String(data || "");
    let m = data.match(/\/([^\/:]+):([0-9a-f]{40})/);
    if (!m) return Response.error("Link không hợp lệ");
    let uri = "lbry://" + decodeURIComponent(m[1]) + "#" + m[2];
    let res = rpc("get", { uri: uri, save_file: false });
    if (res && res.streaming_url) {
        return Response.success({ type: "native", data: res.streaming_url, host: BASE_URL,
            headers: { "User-Agent": UserAgent.chrome(), "Referer": BASE_URL + "/" } });
    }
    return Response.error(hasAuth()
        ? "Không lấy được stream: video có thể khoá membership/trả phí chưa mua, hoặc auth_token/cookie hết hạn"
        : "Không lấy được stream: video có thể yêu cầu tài khoản/membership, dán auth_token/cookie Odysee của bạn trong cấu hình");
}
