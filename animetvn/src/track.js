load('config.js');
function execute(data) {
    let info = JSON.parse(data);
    let page = fetch(info.ep, { headers: { "User-Agent": UserAgent.chrome() } });
    if (!page.ok) return Response.error("HTTP " + page.status);
    let cm = page.text().match(/csrf-token" content="([^"]+)"/);
    let csrf = cm ? cm[1] : "";
    let response = fetch(BASE_URL + "/xem-phim/nguon", {
        method: "POST",
        headers: { "User-Agent": UserAgent.chrome(), "Content-Type": "application/json", "Accept": "application/json", "X-CSRF-TOKEN": csrf, "Referer": info.ep },
        body: JSON.stringify({ token: info.token })
    });
    if (!response.ok) return Response.error("Resolve HTTP " + response.status);
    let json = response.json();
    let url = json.url || "";
    if (!url) return Response.error("Resolve returned no url");
    if (/\.(m3u8|mp4)(\?|$)/i.test(url)) {
        return Response.success({ type: "native", data: url, host: BASE_URL, headers: { "User-Agent": UserAgent.chrome(), "Referer": BASE_URL + "/" } });
    }
    return Response.success({ type: "auto", data: url, host: BASE_URL });
}
