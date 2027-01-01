load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let m = url.match(/novelid=(\d+)/);
    if (!m) return Response.error("Bad detail url");
    let response = fetch(url);
    if (!response.ok) return Response.error("Fetch failed");
    let html = response.html(CHARSET).html();
    let re = new RegExp('chapterid=(\\d+)"[^>]*>([^<]+)</a>[\\s\\S]{0,800}?<td>\\s*([^<]*)</td>', "g");
    let chapters = []; let seen = {}; let match;
    while ((match = re.exec(html)) !== null) {
        if (seen[match[1]]) continue;
        seen[match[1]] = true;
        let name = match[2].trim();
        let sub = match[3].trim();
        if (sub) name = name + " " + sub;
        chapters.push({ name: name, url: BASE_URL + "/onebook.php?novelid=" + m[1] + "&chapterid=" + match[1], description: "", lock: false, pay: false });
    }
    if (!chapters.length) return Response.error("No chapters");
    return Response.success(chapters);
}
