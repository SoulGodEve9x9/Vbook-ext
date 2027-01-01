load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let html = response.text();
    let servers = []; let seen = {};
    let re = /<iframe[^>]+src="([^"]*\/embed\/[^"]+)"/g; let m;
    while ((m = re.exec(html)) !== null) {
        let u = absUrl(m[1].replace(/&amp;/g, "&"));
        if (!seen[u]) { seen[u] = 1; servers.push({ title: "Server " + (servers.length + 1), data: u }); }
    }
    if (servers.length === 0) return Response.error("No player source on page");
    return Response.success(servers);
}
