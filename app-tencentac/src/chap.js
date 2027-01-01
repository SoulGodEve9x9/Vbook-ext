load('config.js');
// Client decode for free chapters: plain response = scrambled base64 line + nonce script line.
// Nonce tokens mark junk segments spliced into the base64; removing them yields JSON with picture[].
function b64decode(input) {
    let chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    let out = ""; let buf = 0; let bits = 0;
    for (let i = 0; i < input.length; i++) {
        let c = input.charAt(i);
        if (c === "=") break;
        let v = chars.indexOf(c);
        if (v < 0) continue;
        buf = (buf << 6) | v; bits += 6;
        if (bits >= 8) { bits -= 8; out += String.fromCharCode((buf >> bits) & 255); }
    }
    return out;
}
function execute(url) {
    url = normalizeUrl(url);
    let m = url.match(/\/chapter\/index\/id\/(\d+)\/cid\/(\d+)/);
    if (!m) return Response.error("Bad chapter url");
    let api = BASE_URL + "/chapter/index/id/" + m[1] + "/cid/" + m[2] + "?style=plain";
    let response = authFetch(api, { "Referer": url, "X-Requested-With": "XMLHttpRequest" });
    if (!response.ok) return Response.error("HTTP " + response.status);
    let lines = response.text().replace(/^\s+|\s+$/g, "").split("\n");
    if (lines.length < 2) return Response.error(lockedError("Chương trả phí Tencent Dongman"));
    let win = {};
    try { new Function("window", lines[1])(win); } catch (e) { return Response.error("Decode failed"); }
    let nonce = win.nonce || "";
    let raw = lines[0].split("");
    let toks = nonce.match(/\d+[a-zA-Z]+/g) || [];
    for (let i = toks.length; i--;) {
        let a = 255 & parseInt(toks[i]);
        let n = toks[i].replace(/\d+/g, "");
        raw.splice(a, n.length);
    }
    let data = null;
    try { data = JSON.parse(b64decode(raw.join(""))); } catch (e) { return Response.error("Decode failed"); }
    // Chương trả phí chưa có quyền: canRead=false, picture chỉ là ảnh preview.
    if (data && data.chapter && data.chapter.canRead === false)
        return Response.error(lockedError("Chương trả phí Tencent Dongman"));
    let pics = (data && data.picture) || [];
    let images = [];
    for (let i = 0; i < pics.length; i++) if (pics[i].url) images.push(pics[i].url);
    if (!images.length) return Response.error(lockedError("Chương trả phí Tencent Dongman"));
    return Response.success(images);
}
