load('config.js');
function execute(url) {
    let m = String(url).match(/[?&]id=(\d+)/);
    let id = m ? m[1] : "";
    let response = fetch(BASE_URL + "/api/DramaList/Drama/" + id + "?isq=false", { headers: { "User-Agent": UserAgent.chrome(), "Referer": BASE_URL + "/" } });
    if (!response.ok) return Response.error("HTTP " + response.status);
    let json = response.json();
    let eps = json.episodes || [];
    eps.sort(function (a, b) { return a.number - b.number; });
    let items = [];
    for (let i = 0; i < eps.length; i++) {
        if (!eps[i].number) continue;
        items.push({ name: "Episode " + eps[i].number, url: BASE_URL + "/Drama/" + encodeURIComponent(json.title || "drama") + "/Episode-" + eps[i].number + "?id=" + id + "&ep=" + eps[i].id });
    }
    return Response.success(items);
}
