load('config.js');
function execute(url) {
    url = normalizeUrl(url.split("#")[0]);
    let links = [];
    if (AJAX_AUDIO) {
        let html = fetchText(url);
        if (!html) return Response.error("Không tải được trang");
        let m = html.match(/src="([^"]*admin-ajax\.php\?action=ntm_audio_js[^"]*)"/);
        if (m) {
            let r = fetch(decodeEntities(m[1]), { headers: { "Referer": url } });
            let js = r.ok ? r.text() : null;
            if (js) links = mp3Links(js);
        }
    } else {
        let data = fetchJson(BASE_URL + "/wp-json/wp/v2/posts?slug=" + encodeURIComponent(slugOf(url)) + "&_fields=content,title");
        if (data && data.length) links = mp3Links(data[0].content.rendered);
    }
    if (!links.length) return Response.error("Không tìm thấy audio");
    let tracks = [];
    for (let i = 0; i < links.length; i++) {
        tracks.push({ name: "Phần " + (i + 1), url: url.split("#")[0] + "#mp3=" + i });
    }
    return Response.success(tracks);
}
