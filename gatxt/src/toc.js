load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let m = pathOf(url).match(/^\/(\d+)\/(\d+)\/$/);
    if (!m) return Response.error("Bad detail url");
    let chapters = []; let seen = {};
    for (let page = 1; page <= 30; page++) {
        let tocUrl = BASE_URL + "/" + m[1] + "/" + m[2] + "/" + page + "/";
        let response = fetch(tocUrl);
        if (!response.ok) break;
        let html = response.text();
        let re = /onclick="[A-Za-z]+\((\d+)\);">([^<]+)</g;
        let match; let found = 0;
        while ((match = re.exec(html)) !== null) {
            found++;
            if (!seen[match[1]]) {
                seen[match[1]] = true;
                chapters.push({ name: match[2].trim(), url: BASE_URL + "/" + m[1] + "/" + m[2] + "/" + match[1] + ".html", description: "", lock: false, pay: false });
            }
        }
        if (found === 0) break;
        if (html.indexOf("/" + m[1] + "/" + m[2] + "/" + (page + 1) + "/") === -1 && found < 50) break;
    }
    if (!chapters.length) return Response.error("No chapters");
    return Response.success(chapters);
}
