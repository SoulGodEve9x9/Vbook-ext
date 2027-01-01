load('config.js');
function execute(url) {
    let idx = 0;
    let m = String(url).match(/#mp3=(\d+)/);
    if (m) idx = parseInt(m[1]);
    let base = normalizeUrl(String(url).split("#")[0]);
    let links = [];

    
    if (AJAX_AUDIO) {
        let html = fetchText(base);
        if (!html) return Response.error("Không tải được trang");
        let m = html.match(/src="([^"]*admin-ajax\.php\?action=ntm_audio_js[^"]*)"/);
        if (m) {
            let js = fetchText(decodeEntities(m[1]));
            if (js) links = mp3Links(js);
        }
    } else {
        let data = fetchJson(BASE_URL + "/wp-json/wp/v2/posts?slug=" + encodeURIComponent(slugOf(base)) + "&_fields=content,title");
        if (data && data.length) links = mp3Links(data[0].content.rendered);
    }
    if (!links.length) return Response.error("Không tìm thấy audio");
        if (idx >= links.length) idx = 0;
    return Response.success([{ title: "Mặc định", data: links[idx] }]);
}
