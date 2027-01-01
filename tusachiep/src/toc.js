load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let html = response.text();
    let slug = url.replace(/\/+$/, "").split("/").pop();
    let items = [];
    let re = /\\"number\\":(\d+),\\"title\\":\\"(.*?)\\",\\"price\\":\d+,\\"locked\\":(true|false)/g;
    let m;
    while ((m = re.exec(html)) !== null) {
        let locked = m[3] === "true";
        items.push({ name: "Chương " + m[1] + ": " + m[2], url: BASE_URL + "/doc/" + slug + "/" + m[1], description: locked ? "VIP" : "", lock: locked, pay: locked });
    }
    if (items.length > 0) return Response.success(items);
    let doc = Html.parse(html);
    return Response.success(parseToc(doc, url));
}
