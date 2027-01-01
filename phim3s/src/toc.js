load('config.js');
function execute(url) {
    let m = String(url).replace(/[?#].*$/, "").replace(/\/+$/, "").match(/\/([^\/]+)$/);
    let slug = m ? m[1] : "";
    let response = fetch(BASE_URL + "/api/movie/" + slug + "/episodes", { headers: { "User-Agent": UserAgent.chrome(), "Referer": url } });
    if (!response.ok) return Response.error("HTTP " + response.status);
    let json = response.json();
    let items = [];
    let seen = {};
    let servers = json.servers || [];
    for (let s = 0; s < servers.length; s++) {
        let eps = servers[s].episodes || [];
        for (let i = 0; i < eps.length; i++) {
            let key = eps[i].ep_slug || eps[i].label;
            if (seen[key]) continue;
            seen[key] = true;
            items.push({ name: eps[i].label || ("Tập " + key), url: BASE_URL + "/phim/" + slug + "/#wt=" + encodeURIComponent(eps[i].watch_token || "") });
        }
    }
    return Response.success(items);
}
