load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let html = response.text().replace(/\\\//g, "/").replace(/&amp;/g, "&");
    let servers = []; let seen = {};
    let re = /"contentUrl"\s*:\s*"([^"]+\.m3u8[^"]*)"/g; let m;
    while ((m = re.exec(html)) !== null) {
        let u = absUrl(m[1]);
        if (!seen[u]) { seen[u] = 1; servers.push({ title: "Server " + (servers.length + 1), data: u }); }
    }
    if (servers.length === 0) {
        let re2 = /https?:\/\/[^"' ]+\.m3u8[^"' ]*/g;
        while ((m = re2.exec(html)) !== null) {
            if (!seen[m[0]]) { seen[m[0]] = 1; servers.push({ title: "Server " + (servers.length + 1), data: m[0] }); }
        }
    }
    if (servers.length === 0) return Response.error("No player source on page");
    return Response.success(servers);
}
