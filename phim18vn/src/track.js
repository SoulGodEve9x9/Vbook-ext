load('config.js');
function execute(data) {
    let response = fetch(data, { headers: { "Referer": BASE_URL + "/" } });
    if (!response.ok) return Response.error("HTTP " + response.status);
    let html = response.text();
    let m = html.match(/https?:\/\/[^"' ]+\.m3u8[^"' ]*/) || html.match(/https?:\/\/[^"' ]+\.mp4[^"' ]*/);
    if (!m) return Response.error("No stream in player page");
    return Response.success({ type: "native", data: m[0], host: BASE_URL, headers: { "Referer": BASE_URL + "/" } });
}
