load('config.js');
function execute(data) {
    let response = fetch(BASE_URL + "/api/watch/resolve", {
        method: "POST",
        headers: { "User-Agent": UserAgent.chrome(), "Content-Type": "application/json", "Referer": BASE_URL + "/" },
        body: JSON.stringify({ t: String(data) })
    });
    if (!response.ok) return Response.error("Resolve HTTP " + response.status);
    let json = response.json();
    let url = (json.data && json.data.url) || json.url || "";
    if (!url) return Response.error("Resolve returned no url");
    if (url.charAt(0) === "/") {
        let watch = fetch(BASE_URL + url, { headers: { "User-Agent": UserAgent.chrome(), "Referer": BASE_URL + "/" } });
        if (watch.ok) {
            let html = watch.text();
            let mm = html.match(/https?:(?:\\?\/){2}[^"'\\s<>]+?\.(?:m3u8|mp4)(?:[?#][^"'\\s<>]*)?/i);
            if (mm) url = mm[0].replace(/\\/g, "");
            else {
                let im = html.match(/<iframe[^>]+src=["']([^"']+)/i);
                if (im) url = im[1].replace(/&amp;/g, "&");
            }
        }
    }
    if (/\.(m3u8|mp4)(\?|$)/i.test(url)) {
        return Response.success({ type: "native", data: url, host: BASE_URL, headers: { "User-Agent": UserAgent.chrome(), "Referer": BASE_URL + "/" } });
    }
    return Response.success({ type: "auto", data: url, host: BASE_URL });
}
