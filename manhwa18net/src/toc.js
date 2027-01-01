load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let props = propsOf(response.html());
    if (!props || !props.chapters) return Response.error("No chapters");
    let slug = url.replace(/\/+$/, "").split("/").pop();
    let items = [];
    let chs = props.chapters.slice();
    chs.sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
    for (let i = 0; i < chs.length; i++) {
        items.push({ name: chs[i].name, url: BASE_URL + "/manga/" + slug + "/" + chs[i].slug, description: "", lock: false, pay: false });
    }
    return Response.success(items);
}
