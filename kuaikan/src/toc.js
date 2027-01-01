load('config.js');
function kkSplitArgs(s) {
    let out = [], cur = "", depth = 0, inStr = false, esc = false;
    for (let i = 0; i < s.length; i++) {
        let ch = s.charAt(i);
        if (inStr) { cur += ch; if (esc) esc = false; else if (ch === "\\") esc = true; else if (ch === '"') inStr = false; continue; }
        if (ch === '"') { inStr = true; cur += ch; continue; }
        if (ch === "[" || ch === "{" || ch === "(") depth++;
        if (ch === "]" || ch === "}" || ch === ")") depth--;
        if (ch === "," && depth === 0) { out.push(cur); cur = ""; continue; }
        cur += ch;
    }
    if (cur) out.push(cur);
    return out;
}
function kkVal(token, vars) {
    token = token.replace(/^\s+|\s+$/g, "");
    if (vars.hasOwnProperty(token)) return vars[token];
    if (token.charAt(0) === '"') { try { return JSON.parse(token); } catch (e) { return token; } }
    if (token === "true") return true;
    if (token === "false") return false;
    if (token === "null") return null;
    let n = parseFloat(token);
    return isNaN(n) ? token : n;
}
function execute(url) {
    url = normalizeUrl(url);
    let response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let html = response.text();
    let pm = html.match(/window\.__NUXT__=\(function\(([^)]*)\)\{/);
    let ci = html.indexOf("comics:[{id:");
    if (pm && ci !== -1) {
        let params = pm[1].split(",");
        let tail = html.substring(html.lastIndexOf("}}(") + 3);
        tail = tail.replace(/\)\);\s*<\/script>[\s\S]*$/, "").replace(/\)\);?\s*$/, "");
        let args = kkSplitArgs(tail);
        let vars = {};
        for (let i = 0; i < params.length && i < args.length; i++) {
            let raw = args[i].replace(/^\s+|\s+$/g, "");
            if (raw.charAt(0) === '"') { try { vars[params[i]] = JSON.parse(raw); } catch (e) { vars[params[i]] = raw; } }
            else if (raw === "true") vars[params[i]] = true;
            else if (raw === "false") vars[params[i]] = false;
            else if (raw === "null") vars[params[i]] = null;
            else { let n = parseFloat(raw); vars[params[i]] = isNaN(n) ? raw : n; }
        }
        let seg = html.substring(ci, ci + 400000);
        let end = seg.indexOf("],comic_body_count");
        if (end === -1) end = seg.indexOf("],tags:");
        if (end !== -1) seg = seg.substring(0, end);
        let items = [];
        let re = /\{id:([^,}]+),title:("[^"]*"|[^,}]+),cover_image_url:[^,}]+,is_pay_comic:([^,}]+),need_vip:[^,}]+,locked:([^,}]+)/g;
        let m;
        while ((m = re.exec(seg)) !== null) {
            let id = kkVal(m[1], vars);
            let title = kkVal(m[2], vars);
            if (!id) continue;
            items.push({ name: String(title || ("Chapter " + id)), url: BASE_URL + "/web/comic/" + id, description: "", lock: !!kkVal(m[4], vars), pay: !!kkVal(m[3], vars) });
        }
        if (items.length > 0) return Response.success(items);
    }
    return Response.success(parseToc(response.html(), url));
}
