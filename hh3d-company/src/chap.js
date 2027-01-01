load('config.js');
function addServer(servers, seen, title, data) {
    if (!data) return;
    data = absUrl(String(data).replace(/&amp;/g, "&"));
    if (!data || seen[data]) return;
    if (/youtube\.com|youtu\.be|facebook\.com|google\.com|doubleclick|ads\./i.test(data)) return;
    if (data.indexOf("${") >= 0 || data.indexOf("{link}") >= 0) return; // unrendered JS template in page
    seen[data] = true;
    title = cleanText(title) || ("Server " + (servers.length + 1));
    servers.push({ title: title, data: data });
}
function execute(url) {
    url = normalizeUrl(url);
    let response = fetch(url, { headers: { "User-Agent": UserAgent.chrome() } });
    if (!response.ok) return Response.error("HTTP " + response.status);
    let html = response.text();
    let doc = response.html();
    let servers = [];
    let seen = {};
    doc.select("[data-link]").forEach(function (el) {
        addServer(servers, seen, el.text() || el.attr("data-type"), el.attr("data-link"));
    });
    doc.select("[data-video]").forEach(function (el) {
        let v = el.attr("data-video");
        if (v && v.indexOf("<") === -1) addServer(servers, seen, el.text(), v);
    });
    doc.select("iframe[src]").forEach(function (el) {
        addServer(servers, seen, "Embed", el.attr("src"));
    });
    // some sites comment out the player iframe; extract from raw html too
    let ire = /<iframe[^>]+src=["']([^"']+)/gi;
    let im;
    while ((im = ire.exec(html)) !== null) {
        addServer(servers, seen, "Embed", im[1]);
        if (servers.length >= 8) break;
    }
    // all_sources / embedded m3u8 belonging to this episode page
    let re = /https?:(?:\\?\/){2}[^"'\\\s<>]+?\.(?:m3u8|mp4)(?:[?#][^"'\\\s<>]*)?/gi;
    let m;
    while ((m = re.exec(html)) !== null) {
        addServer(servers, seen, "HLS", m[0].replace(/\\\//g, "/"));
        if (servers.length >= 8) break;
    }
    if (servers.length === 0) servers.push({ title: "Server 1", data: url });
    return Response.success(servers);
}
