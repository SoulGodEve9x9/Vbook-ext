load('config.js');
let API = "https://phimapi.com";
function mapItems(items) {
    let out = [];
    for (let i = 0; i < items.length; i++) {
        let it = items[i];
        let cover = it.poster_url || it.thumb_url || "";
        if (cover && cover.indexOf("http") !== 0) cover = "https://phimimg.com/" + cover.replace(/^\//, "");
        out.push({
            name: it.name || it.origin_name || "", cover: cover,
            link: BASE_URL + "/phim/" + it.slug,
            description: [(it.origin_name || ""), it.year ? "(" + it.year + ")" : "", it.episode_current || "", it.lang || "", it.quality || ""].filter(function (x) { return x; }).join(" · "),
            tag: it.episode_current || it.quality || ""
        });
    }
    return out;
}
function execute(query, page) {
    query = query || "";
    page = page || "1";
    let url;
    if (query.indexOf("the-loai/") === 0 || query.indexOf("danh-sach/") === 0 || query.indexOf("quoc-gia/") === 0) {
        url = API + "/v1/api/" + query + "?page=" + page + "&limit=24";
    } else if (query.indexOf("/") === 0 || query.indexOf("http") === 0) {
        url = API + "/v1/api/danh-sach/phim-moi?page=" + page + "&limit=24";
    } else if (query === "") {
        url = API + "/v1/api/danh-sach/phim-moi?page=" + page + "&limit=24";
    } else {
        url = API + "/v1/api/tim-kiem?keyword=" + encodeURIComponent(query) + "&page=" + page + "&limit=24";
    }
    let response = fetch(url, { headers: { "User-Agent": UserAgent.chrome() } });
    if (!response.ok) return Response.error("HTTP " + response.status);
    let json = response.json();
    let items = (json.data && json.data.items) ? json.data.items : [];
    return Response.success(mapItems(items), items.length >= 5 ? String(parseInt(page) + 1) : "");
}
