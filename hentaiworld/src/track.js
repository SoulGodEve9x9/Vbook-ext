load('config.js');
function nativeResult(stream, ref) {
    return Response.success({ type: "native", data: stream, host: BASE_URL,
        headers: { "User-Agent": UserAgent.chrome(), "Referer": ref || (BASE_URL + "/") } });
}
function execute(data) {
    data = String(data || "");
    let response = fetch(data, { headers: { "User-Agent": UserAgent.chrome() } });
    if (!response.ok) return Response.error("HTTP " + response.status);
    let text = response.text();
    let embedEarly = text.match(/"embedUrl"\s*:\s*"([^"]+)"/) || text.match(/<iframe[^>]+src=["']([^"']*(?:nhplayer|embed_new)[^"']*)["']/i);
    if (embedEarly) {
        let eUrl = absUrl(embedEarly[1].replace(/\\\//g, "/"), data);
        return Response.success({ type: "webview", data: JSON.stringify({ data: eUrl, embed: eUrl }), host: BASE_URL });
    }
    let streams = findStreams(text);
    if (streams.length) return nativeResult(streams[0], data);
    let embed = "";
    let m = text.match(/"embedUrl"\s*:\s*"([^"]+)"/) || text.match(/<iframe[^>]+src=["']([^"']*(?:nhplayer|embed|player)[^"']*)["']/i);
    if (m) embed = absUrl(m[1].replace(/\\\//g, "/"), data);
    if (embed && /nhplayer\.com/.test(embed)) {
        let r2 = fetch(embed, { headers: { "User-Agent": UserAgent.chrome(), "Referer": data } });
        if (r2.ok) {
            let t2 = r2.text();
            let dm = t2.match(/data-id="[^"]*vid=([A-Za-z0-9+\/=]+)/);
            if (dm) {
                let decoded = b64decode(dm[1]);
                let stream = decoded.split("|")[0];
                if (/^https?:\/\//.test(stream)) return nativeResult(stream, embed);
            }
            let ss = findStreams(t2);
            if (ss.length) return nativeResult(ss[0], embed);
        }
    }
    if (embed) {
        let r3 = fetch(embed, { headers: { "User-Agent": UserAgent.chrome(), "Referer": data } });
        if (r3.ok) {
            let ss3 = findStreams(r3.text());
            if (ss3.length) return nativeResult(ss3[0], embed);
        }
        return Response.success({ type: "webview", data: JSON.stringify({ data: embed, embed: embed }), host: BASE_URL });
    }
    return Response.success({ type: "auto", data: data });
}
