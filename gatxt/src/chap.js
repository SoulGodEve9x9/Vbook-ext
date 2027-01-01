load('config.js');
function b64decode(str) {
    let chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    let out = ""; let buf = 0; let bits = 0;
    for (let i = 0; i < str.length; i++) {
        let c = str.charAt(i);
        if (c === "=") break;
        let v = chars.indexOf(c);
        if (v === -1) continue;
        buf = (buf << 6) | v; bits += 6;
        if (bits >= 8) { bits -= 8; out += String.fromCharCode((buf >> bits) & 255); }
    }
    return out;
}
function utf8decode(str) {
    let out = ""; let i = 0;
    while (i < str.length) {
        let c = str.charCodeAt(i++);
        if (c < 128) out += String.fromCharCode(c);
        else if (c > 191 && c < 224) { let c2 = str.charCodeAt(i++); out += String.fromCharCode(((c & 31) << 6) | (c2 & 63)); }
        else { let c2 = str.charCodeAt(i++); let c3 = str.charCodeAt(i++); out += String.fromCharCode(((c & 15) << 12) | ((c2 & 63) << 6) | (c3 & 63)); }
    }
    return out;
}
function execute(url) {
    url = normalizeUrl(url);
    let title = ""; let content = ""; let cur = url; let seen = {};
    for (let i = 0; i < 6; i++) {
        if (seen[cur]) break;
        seen[cur] = true;
        let response = fetch(cur);
        if (!response.ok) break;
        let html = response.text();
        if (!title) { let tm = html.match(/<h3>([^<]+)<\/h3>/); if (tm) title = tm[1].trim(); }
        let re = /writeln\([A-Za-z0-9_.]+\('([^']+)'\)\)/g; let match;
        while ((match = re.exec(html)) !== null) content += utf8decode(b64decode(match[1]));
        let next = "";
        let nm = html.match(/href="([^"]+_\d+\.html)">下一章</);
        if (nm) next = absUrl(nm[1], cur);
        if (!next || seen[next]) break;
        cur = next;
    }
    if (!content) return Response.error("No content");
    return Response.success(content, title);
}
