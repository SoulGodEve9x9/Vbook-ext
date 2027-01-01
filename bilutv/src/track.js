load('config.js');
function execute(data) {
    let info = JSON.parse(data);
    let page = fetch(info.ep, { headers: { "User-Agent": UserAgent.chrome() } });
    if (!page.ok) return Response.error("HTTP " + page.status);
    let html = page.text();
    let cm = html.match(/"csrf":"([^"]+)"/) || html.match(/name="_TOKEN" value="([^"]+)"/);
    let csrf = cm ? cm[1] : "";
    let response = fetch(BASE_URL + "/video-source", {
        method: "POST",
        headers: { "User-Agent": UserAgent.chrome(), "Referer": info.ep, "X-Requested-With": "XMLHttpRequest", "Accept": "application/json", "X-CSRF-TOKEN": csrf },
        body: { _TOKEN: csrf, id: String(info.id), format: "json" }
    });
    if (!response.ok) return Response.error("Resolver HTTP " + response.status);
    let json = response.json();
    let file = json.file || json.url || "";
    if (!file) return Response.error("Resolver returned no file");
    return Response.success({
        type: "native", data: file, host: BASE_URL,
        headers: { "User-Agent": UserAgent.chrome(), "Referer": BASE_URL + "/" }
    });
}
