function execute(url) {
    var response = fetch(url);
    if (response.ok) {
        var html = response.text();
        var parts = [];
        var re = /[A-Za-z_$][\w$]*\.[A-Za-z_$][\w$]*\('([A-Za-z0-9+/=]{20,})'\)/g;
        var m;
        while ((m = re.exec(html)) !== null) parts.push(b64decodeUtf8(m[1]));
        if (parts.length > 0) return Response.success(parts.join(""));
        var doc = response.html();
        return Response.success(doc.select("#content").html());
    }
    return null;
}
function b64decodeUtf8(s) {
    var chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    var bytes = [];
    var buffer = 0, bits = 0;
    for (var i = 0; i < s.length; i++) {
        var c = s.charAt(i);
        if (c === "=") break;
        var v = chars.indexOf(c);
        if (v < 0) continue;
        buffer = (buffer << 6) | v;
        bits += 6;
        if (bits >= 8) { bits -= 8; bytes.push((buffer >> bits) & 0xff); }
    }
    var out = "";
    for (var j = 0; j < bytes.length;) {
        var b = bytes[j];
        if (b < 0x80) { out += String.fromCharCode(b); j += 1; }
        else if (b >= 0xc0 && b < 0xe0) { out += String.fromCharCode(((b & 0x1f) << 6) | (bytes[j+1] & 0x3f)); j += 2; }
        else if (b >= 0xe0 && b < 0xf0) { out += String.fromCharCode(((b & 0x0f) << 12) | ((bytes[j+1] & 0x3f) << 6) | (bytes[j+2] & 0x3f)); j += 3; }
        else {
            var cp = ((b & 0x07) << 18) | ((bytes[j+1] & 0x3f) << 12) | ((bytes[j+2] & 0x3f) << 6) | (bytes[j+3] & 0x3f);
            cp -= 0x10000;
            out += String.fromCharCode(0xd800 + (cp >> 10), 0xdc00 + (cp & 0x3ff));
            j += 4;
        }
    }
    return out;
}
