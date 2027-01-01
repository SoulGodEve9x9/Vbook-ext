load('config.js');
function execute(url) {
    let m = String(url).match(/\/phim\/([^\/\?#]+)#([^#]+)/);
    if (!m) return Response.error("Bad episode url");
    let slug = m[1];
    let epKey = m[2];
    let response = fetch("https://phimapi.com/phim/" + slug, { headers: { "User-Agent": UserAgent.chrome() } });
    if (!response.ok) return Response.error("HTTP " + response.status);
    let episodes = response.json().episodes || [];
    let servers = [];
    for (let s = 0; s < episodes.length; s++) {
        let data = episodes[s].server_data || [];
        for (let i = 0; i < data.length; i++) {
            if ((data[i].slug || data[i].name) === epKey) {
                let stream = data[i].link_m3u8 || data[i].link_embed || "";
                if (stream) servers.push({ title: episodes[s].server_name || ("Server " + (s + 1)), data: stream });
            }
        }
    }
    if (servers.length === 0) return Response.error("Episode not found: " + epKey);
    return Response.success(servers);
}
