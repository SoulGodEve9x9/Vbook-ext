
load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let response = fetchDoc(url);
    if (!response) return Response.error("HTTP error");
    let html = response.text().replace(/\\"/g, '"');
    let byIndex = {}, order = [];
    let re = /\{"sourceID":"[^"]*","sourceName":"[^"]*","url":"(https:[^"]+)","sortIndex":(\d+)\}/g, m;
    while ((m = re.exec(html)) !== null) {
        let idx = parseInt(m[2]);
        if (byIndex[idx]) continue;
        byIndex[idx] = m[1].replace(/\\\//g, "/");
        order.push(idx);
    }
    order.sort(function (a, b) { return a - b; });
    let images = order.map(function (i) { return byIndex[i]; });
    if (!images.length) return Response.error("No images");
    return Response.success(images);
}
