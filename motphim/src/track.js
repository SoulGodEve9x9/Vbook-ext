load('config.js');
function execute(data) {
    data = String(data || "");
    // player.phimapi.com / motphim player embed carries the real m3u8 in ?url=
    let um = data.match(/[?&]url=([^&]+)/);
    if (um && /player|api\/v1\/player/.test(data)) {
        let inner = decodeURIComponent(um[1]);
        if (/\.(m3u8|mp4)(\?|$)/i.test(inner)) {
            // KKPhim CDN playlists 404 from some networks while the site
            // player page itself loads: verify, else hand back the player
            // as a webview instead of a dead native stream.
            let check = fetch(inner, { headers: { "User-Agent": UserAgent.chrome(), "Referer": BASE_URL + "/" } });
            if (!check.ok) {
                return Response.success({
                    type: "webview",
                    data: JSON.stringify({ data: data, embed: data }),
                    host: BASE_URL,
                    headers: { "User-Agent": UserAgent.chrome(), "Referer": BASE_URL + "/" }
                });
            }
            data = inner;
        }
    }
    if (/\.(m3u8|mp4)(\?|#|$)/i.test(data)) {
        return Response.success({
            type: "native", data: data, host: BASE_URL,
            headers: { "User-Agent": UserAgent.chrome(), "Referer": BASE_URL + "/" }
        });
    }
    return Response.success({ type: "auto", data: data, host: BASE_URL });
}
