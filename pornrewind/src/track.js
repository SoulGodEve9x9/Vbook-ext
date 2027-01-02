load('config.js');

function execute(data) {
    data = String(data || "");
    var cookie = "", cm = data.match(/#vbook-cookie=([^#]+)$/);
    if (cm) { try { cookie = decodeURIComponent(cm[1]); } catch (e) {} data = data.replace(/#vbook-cookie=[^#]+$/, ""); }
    if (!/^https:\/\//i.test(data)) return Response.error("Stream " + SITE_NAME + " không hợp lệ");
    return Response.success({
        type: "native",
        data: data,
        host: CANONICAL_ORIGIN,
        mimeType: "video/mp4",
        headers: cookie ? {"User-Agent": UA, "Referer": CANONICAL_ORIGIN + "/", "Cookie": cookie} : {"User-Agent": UA, "Referer": CANONICAL_ORIGIN + "/"}
    });
}
