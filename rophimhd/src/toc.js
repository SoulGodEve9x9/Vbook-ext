load('config.js');
function execute(url) {
    let m = String(url).match(/\/phim\/([^\/\?#]+)/);
    let slug = m ? m[1] : "";
    let response = fetch("https://phimapi.com/phim/" + slug, { headers: { "User-Agent": UserAgent.chrome() } });
    if (!response.ok) return Response.error("HTTP " + response.status);
    let episodes = response.json().episodes || [];
    let items = [];
    let seen = {};
    for (let s = 0; s < episodes.length; s++) {
        let data = episodes[s].server_data || [];
        for (let i = 0; i < data.length; i++) {
            let key = data[i].slug || data[i].name;
            if (seen[key]) continue;
            seen[key] = true;
            items.push({ name: data[i].name || key, url: BASE_URL + "/phim/" + slug + "#" + key });
        }
    }
    return Response.success(items);
}
