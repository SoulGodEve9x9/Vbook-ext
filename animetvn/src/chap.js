load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let response = fetch(url, { headers: { "User-Agent": UserAgent.chrome() } });
    if (!response.ok) return Response.error("HTTP " + response.status);
    let html = response.text();
    let servers = [];
    let re = /\\u0022name\\u0022:\\u0022([^\\]+)\\u0022,\\u0022token\\u0022:\\u0022([^\\]+)\\u0022/g;
    let m;
    while ((m = re.exec(html)) !== null) {
        servers.push({ title: m[1], data: JSON.stringify({ ep: url, token: m[2] }) });
    }
    if (servers.length === 0) return Response.error("No server token on episode page");
    return Response.success(servers);
}
