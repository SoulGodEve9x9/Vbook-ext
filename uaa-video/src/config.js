// UAA app API (reverse from Android APK v2.5.2, Flutter):
// - Login: POST {host}/console/app/login, form loginName + password -> model.token (JWT)
// - Auth header for content APIs: token: <JWT>
// - Video list/search: GET /video/app/video/search?keyword=&page=&size=&category=<name>
//   Items with vip=0 and price=0 carry a direct m3u8 in field "url".
// - Categories: GET /video/app/video/categories
// Chapter endpoints for novel/comic/audio return an anti-scrape error from
// outside the app, so this extension covers the free video catalogue only.
let API_HOSTS = [
    "https://api.t26sep1601.com",
    "https://api.t269yue1604.com",
    "https://api.25jan241318.online"
];
try { if (API_HOST) API_HOSTS[0] = String(API_HOST).replace(/\/+$/, ""); } catch (error) {}
let BASE_URL = "https://uaa.com";

function formEncode(obj) {
    let parts = [];
    for (let k in obj) parts.push(encodeURIComponent(k) + "=" + encodeURIComponent(obj[k]));
    return parts.join("&");
}
function login(host) {
    let email = "", password = "";
    try { email = EMAIL || ""; } catch (error) {}
    try { password = PASSWORD || ""; } catch (error) {}
    if (!email || !password) return null;
    let r = fetch(host + "/console/app/login", {
        method: "POST",
        headers: { "User-Agent": UserAgent.chrome(), "Content-Type": "application/x-www-form-urlencoded" },
        body: formEncode({ loginName: email, password: password })
    });
    if (!r.ok) return null;
    let json = r.json();
    if (json && json.result === "success" && json.model && json.model.token) return json.model.token;
    return null;
}
function getToken(host) {
    try {
        let cached = localStorage.getItem("uaa_token_" + host);
        if (cached) return cached;
    } catch (error) {}
    let token = login(host);
    if (token) {
        try { localStorage.setItem("uaa_token_" + host, token); } catch (error) {}
    }
    return token;
}
function apiGet(path) {
    for (let i = 0; i < API_HOSTS.length; i++) {
        let host = API_HOSTS[i];
        let token = getToken(host);
        if (!token) continue;
        let r = fetch(host + path, { headers: { "User-Agent": UserAgent.chrome(), "token": token } });
        if (!r.ok) continue;
        let json = r.json();
        if (json && json.result === "success") return json;
        // Token may have expired: clear cache and retry once on this host.
        try { localStorage.removeItem("uaa_token_" + host); } catch (error) {}
        token = login(host);
        if (!token) continue;
        try { localStorage.setItem("uaa_token_" + host, token); } catch (error) {}
        r = fetch(host + path, { headers: { "User-Agent": UserAgent.chrome(), "token": token } });
        if (r.ok) {
            json = r.json();
            if (json && json.result === "success") return json;
        }
    }
    return null;
}
function itemLink(item) {
    let q = "t=" + encodeURIComponent(item.title || "")
        + "&c=" + encodeURIComponent(item.coverUrl || item.cover || "")
        + "&s=" + encodeURIComponent(item.url || "")
        + "&a=" + encodeURIComponent(item.authors || item.author || "")
        + "&g=" + encodeURIComponent(item.categories || item.category || "")
        + "&d=" + encodeURIComponent(item.brief || "");
    return BASE_URL + "/video/" + item.id + "?" + q;
}
function parseQuery(url) {
    let out = {};
    let q = String(url || "").split("?")[1] || "";
    q.split("&").forEach(function (pair) {
        let idx = pair.indexOf("=");
        if (idx > 0) {
            try { out[pair.substring(0, idx)] = decodeURIComponent(pair.substring(idx + 1)); } catch (error) {}
        }
    });
    return out;
}
function mapItems(data) {
    let items = [];
    (data || []).forEach(function (item) {
        if (!item || !item.id || !item.url) return;
        if (item.vip && item.vip !== 0) return;
        if (item.price && item.price > 0) return;
        items.push({
            name: item.title || ("Video " + item.id),
            link: itemLink(item),
            cover: item.coverUrl || item.cover || "",
            description: item.categories || item.category || "",
            host: BASE_URL
        });
    });
    return items;
}
