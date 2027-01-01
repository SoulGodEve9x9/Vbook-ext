load('config.js');
function execute(query, page) {
    query = query || "";
    page = page || "1";
    let url;
    if (query === "animate") url = BASE_URL + "/api/DramaList/Animate?ispc=true";
    else if (query === "last" || query === "" || query.indexOf("/") === 0) url = BASE_URL + "/api/DramaList/List?page=" + page + "&type=0&sub=0&country=0&status=0&order=2&pageSize=40";
    else url = BASE_URL + "/api/DramaList/Search?q=" + encodeURIComponent(query);
    let response = fetch(url, { headers: { "User-Agent": UserAgent.chrome(), "Referer": BASE_URL + "/" } });
    if (!response.ok) return Response.error("HTTP " + response.status);
    let json = response.json();
    let list = json.data || json;
    let items = [];
    for (let i = 0; i < list.length; i++) {
        items.push({
            name: list[i].title || "", cover: list[i].thumbnail || "",
            link: BASE_URL + "/Drama/" + encodeURIComponent(list[i].title || "drama") + "?id=" + list[i].id,
            description: [list[i].country || "", list[i].status || "", list[i].releaseDate ? String(list[i].releaseDate).substring(0, 4) : ""].filter(function (x) { return x; }).join(" · "), tag: list[i].episodesCount ? (list[i].episodesCount + " tập") : ""
        });
    }
    return Response.success(items, query === "last" ? String(parseInt(page) + 1) : "");
}
