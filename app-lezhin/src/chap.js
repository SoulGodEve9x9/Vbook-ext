load('config.js');
function signedSuffix(contentId, episodeId, purchased, guestOnly) {
    let sr = fetch(API + "/v2/cloudfront/signed-url/generate?contentId=" + contentId + "&episodeId=" + episodeId + "&firstCheckType=F&q=40&purchased=" + purchased, { headers: headers(guestOnly) });
    if (!sr.ok) return null;
    let sj = null;
    try { sj = sr.json(); } catch (error) { return null; }
    if (!sj || sj.code !== 0 || !sj.data) return null;
    let d = sj.data;
    return ".webp?purchased=" + purchased + "&q=40&Policy=" + d["Policy"] + "&Signature=" + d["Signature"] + "&Key-Pair-Id=" + d["Key-Pair-Id"];
}
function execute(url) {
    let r = fetch(url, { headers: pageHeaders() });
    if (!r.ok) return Response.error("HTTP " + r.status);
    let text = unescapeRsc(r.text());
    let shuffled = text.indexOf('"imageShuffle":true') >= 0;
    let skm = text.match(/"shuffleKey":(\d+)/);
    let shuffleKey = skm ? skm[1] : "";
    let paths = [], seen = {};
    let re = /"path":"(\/comics\/\d+\/episodes\/\d+\/contents\/scrolls\/\d+)"/g, m;
    let contentId = "", episodeId = "";
    while ((m = re.exec(text)) !== null) {
        if (seen[m[1]]) continue;
        seen[m[1]] = 1;
        paths.push(m[1]);
        let ids = m[1].match(/\/comics\/(\d+)\/episodes\/(\d+)\//);
        if (ids) { contentId = ids[1]; episodeId = ids[2]; }
    }
    if (paths.length === 0) {
        return Response.error(hasAuth()
            ? "Không thấy ảnh tập này: tài khoản Lezhin của bạn có thể chưa mua tập (mua trên web/app trước, extension không tự trừ coin), hoặc phiên đăng nhập đã hết hạn."
            : "Không thấy ảnh tập free (tập này khoá coin — điền email/mật khẩu, Cookie hoặc accessToken của tài khoản đã mua trong cấu hình).");
    }
    let suffix = signedSuffix(contentId, episodeId, "false", false);
    if (!suffix && hasAuth()) suffix = signedSuffix(contentId, episodeId, "true", false);
    if (!suffix && hasAuth()) suffix = signedSuffix(contentId, episodeId, "false", true);
    if (!suffix) {
        return Response.error(hasAuth()
            ? "Server Lezhin không cấp chữ ký ảnh cho tài khoản này (tập chưa mua hoặc phiên hết hạn — kiểm tra cấu hình đăng nhập)."
            : "Tập khoá coin: server không cấp chữ ký ảnh cho guest. Đăng nhập tài khoản đã mua trong cấu hình extension.");
    }
    let images = paths.map(function (p) {
        let link = "https://rcdn.lezhin.com/v2" + p + suffix;
        if (shuffled && shuffleKey) return { link: link + "&sk=" + shuffleKey, script: "image.js" };
        return link;
    });
    return Response.success(images);
}
