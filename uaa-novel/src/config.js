// UAA novel: listing/detail/toc qua API app (reverse APK v2.5.2), nội dung
// chương qua web mirror vì endpoint chapter của app chống scrape ngoài app.
// - Login: POST {apiHost}/console/app/login, form loginName + password -> JWT
// - API auth header: token: <JWT>
// - Web chapter: GET {webHost}/novel/chapter?id=<chapterId> với Cookie token=<JWT>
//   (JWT của app dùng thẳng làm cookie web, server render full text trong
//   .reader-body; không cookie chỉ có đoạn đầu + marker ẩn nội dung)
let API_HOSTS = [
    "https://api.t269yue1604.com",
    "https://api.t26sep1601.com",
    "https://api.25jan241318.online",
    "https://api.t26091602.com"
];
try { if (API_HOST) API_HOSTS[0] = String(API_HOST).replace(/\/+$/, ""); } catch (error) {}
let WEB = "https://www.vip260801.com";
try { if (WEB_HOST) WEB = String(WEB_HOST).replace(/\/+$/, ""); } catch (error) {}
let BASE_URL = "https://uaa.com";
let LOGIN_ERROR = "Không gọi được API UAA. Kiểm tra email/mật khẩu trong cấu hình extension.";

function formEncode(obj) {
    let parts = [];
    for (let k in obj) parts.push(encodeURIComponent(k) + "=" + encodeURIComponent(obj[k]));
    return parts.join("&");
}
function credentials() {
    let email = "", password = "";
    try { email = EMAIL || ""; } catch (error) {}
    try { password = PASSWORD || ""; } catch (error) {}
    return { email: email, password: password };
}
function login(host) {
    let c = credentials();
    if (!c.email || !c.password) return null;
    let r = fetch(host + "/console/app/login", {
        method: "POST",
        headers: { "User-Agent": UserAgent.chrome(), "Content-Type": "application/x-www-form-urlencoded" },
        body: formEncode({ loginName: c.email, password: c.password })
    });
    if (!r.ok) return null;
    let json = r.json();
    if (json && json.result === "success" && json.model && json.model.token) return json.model.token;
    return null;
}
function getToken(host, force) {
    if (!force) {
        try {
            let cached = localStorage.getItem("uaa_token_" + host);
            if (cached) return cached;
        } catch (error) {}
    }
    let token = login(host);
    if (token) {
        try { localStorage.setItem("uaa_token_" + host, token); } catch (error) {}
    }
    return token;
}
// Trả {json, token, host} của host đầu tiên gọi thành công.
function apiGet(path) {
    for (let i = 0; i < API_HOSTS.length; i++) {
        let host = API_HOSTS[i];
        let token = getToken(host, false);
        if (!token) continue;
        let r = fetch(host + path, { headers: { "User-Agent": UserAgent.chrome(), "token": token } });
        let json = null;
        if (r.ok) { try { json = parseApiJson(r.text()); } catch (error) {} }
        if (json && json.result === "success") return { json: json, token: token, host: host };
        // Token hết hạn hoặc host lỗi: login lại một lần rồi thử tiếp.
        try { localStorage.removeItem("uaa_token_" + host); } catch (error) {}
        token = getToken(host, true);
        if (!token) continue;
        r = fetch(host + path, { headers: { "User-Agent": UserAgent.chrome(), "token": token } });
        if (r.ok) {
            try { json = parseApiJson(r.text()); } catch (error) { json = null; }
            if (json && json.result === "success") return { json: json, token: token, host: host };
        }
    }
    return null;
}
// Token dùng cho cookie web: login ở bất kỳ API host nào còn sống.
function anyToken(force) {
    for (let i = 0; i < API_HOSTS.length; i++) {
        let token = getToken(API_HOSTS[i], force);
        if (token) return token;
    }
    return null;
}
// ID snowflake > 2^53: JSON.parse làm tròn số, phải ép id thành chuỗi trước.
function parseApiJson(text) {
    return JSON.parse(String(text).replace(/"(id|novelId|parentId)":(\d{15,})/g, '"$1":"$2"'));
}
function novelIdOf(url) {
    let m = String(url || "").match(/[?&]id=(\d+)/);
    return m ? m[1] : "";
}
function mapNovels(data) {
    let items = [];
    (data || []).forEach(function (item) {
        if (!item || !(item.id || item.novelId)) return;
        let id = item.id || item.novelId;
        items.push({
            name: item.title || ("Truyện " + id),
            link: BASE_URL + "/novel/intro?id=" + id,
            cover: item.coverUrl || "",
            description: item.authors || item.author || "",
            host: BASE_URL
        });
    });
    return items;
}
