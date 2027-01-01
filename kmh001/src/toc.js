
load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let response = fetchDoc(url);
    if (!response) return Response.error("HTTP error");
    let html = response.text().replace(/\\"/g, '"');
    let chapters = [], seen = {};
    let re = /\{"_id":"([0-9a-f]{24})","title":"([^"]*)","subtitle":"([^"]*)"/g, m;
    while ((m = re.exec(html)) !== null) {
        if (seen[m[1]]) continue;
        seen[m[1]] = 1;
        chapters.push({ name: cleanText(m[3] || m[2]), url: BASE_URL + "/chapter/" + m[1], host: BASE_URL, lock: false, pay: false });
    }
    if (!chapters.length) return Response.error("No chapters");
    return Response.success(chapters);
}
