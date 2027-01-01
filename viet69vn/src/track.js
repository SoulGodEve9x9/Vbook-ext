load('config.js');
function execute(data) {
    let response = fetch(data, { headers: { "Referer": BASE_URL + "/" } });
    if (!response.ok) return Response.error("HTTP " + response.status);
    let html = response.text().replace(/\\\//g, "/");
    let m = html.match(/m3u8_file_url\s*=\s*'([^']+)'/) || html.match(/https?:\/\/[^"' ]+\.m3u8[^"' ]*/) || html.match(/\/[^"' ]+\.m3u8[^"' ]*/);
    if (!m) return Response.error("No stream in player page");
    let stream = m[1] || m[0];
    if (stream.indexOf("http") !== 0) {
        let origin = data.match(/^https?:\/\/[^/]+/);
        stream = (origin ? origin[0] : BASE_URL) + (stream.charAt(0) === "/" ? stream : "/" + stream);
    }
    return Response.success({ type: "native", data: stream, host: BASE_URL, headers: { "Referer": data } });
}
