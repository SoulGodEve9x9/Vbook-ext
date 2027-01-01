load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let response = fetch(url, { headers: { "User-Agent": UserAgent.chrome() } });
    if (!response.ok) return Response.error("HTTP " + response.status);
    let html = response.text();
    let servers = [];
    let seen = {};
    let re = /"sources":\[([^\]]*)\]/;
    let m = html.match(re);
    let scope = m ? m[1] : html;
    let re2 = /"id":(\d+),"name":"([^"]*)"/g;
    let mm;
    while ((mm = re2.exec(scope)) !== null) {
        if (seen[mm[1]]) continue;
        seen[mm[1]] = true;
        servers.push({ title: mm[2] || ("Server " + (servers.length + 1)), data: JSON.stringify({ ep: url, id: mm[1] }) });
    }
    if (servers.length === 0) {
        let g = html.match(/"sourceId":(\d+)/);
        if (g) servers.push({ title: "Vietsub", data: JSON.stringify({ ep: url, id: g[1] }) });
    }
    if (servers.length === 0) return Response.error("No source on episode page");
    return Response.success(servers);
}
