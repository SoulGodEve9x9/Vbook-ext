
var BASE="https://www.inkitt.com"; var API="https://harry.inkitt.com";
function cleanText(t){return (t||"").replace(/\s+/g," ").replace(/^\s+|\s+$/g,"");}
function escHtml(t){return (t||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");}
function apiGet(path){var res=apiGetFull(path);return res.ok?res.json:null;}
function storyId(url){var m=(url||"").match(/stories\/(\d+)/);if(m)return m[1];m=(url||"").match(/\/(\d+)(?:\/|$)/);return m?m[1]:"";}
function toItem(b){if(!b||!b.id||!b.title)return null;var cover=b.small_cover_url||(b.cover&&b.cover.url)||(b.vertical_cover&&(b.vertical_cover.iphone||b.vertical_cover.ipad))||"";return{name:cleanText(b.title),link:BASE+"/stories/"+b.id,cover:cover,description:cleanText((b.user&&b.user.name)||"")};}
function genreItems(shortname){var j=apiGet("/4/genres/"+shortname);var items=[];if(j&&j.stories){for(var i=0;i<j.stories.length;i++){var it=toItem(j.stories[i]);if(it)items.push(it);}}return items;}

// --- Đăng nhập tài khoản chính chủ Inkitt (cơ chế app thật, reverse từ RN
// bundle APK com.inkitt.android.hermione 2.11.12, guest verify 2027-01-01):
// - Login email: POST https://harry.inkitt.com/2/current_user/login_or_signup
//   JSON {session_params:{email,password}, visit_id} -> profile có
//   secret_token. LƯU Ý tên endpoint: email chưa có tài khoản có thể được
//   tạo tài khoản mới theo cơ chế app — chỉ điền email tài khoản có sẵn.
// - Auth header mọi API: Authorization: Token token=<secret_token>
//   (+ locale/app-version/os như app). 401 = token hết hạn.
// - Guest chỉ có text vài chương preview (has_free_access), chương sau
//   text rỗng; có tài khoản hợp lệ server mới trả text chương đã mở.
function cfgText(name) {
    try {
        if (name === "EMAIL") return EMAIL || "";
        if (name === "PASSWORD") return PASSWORD || "";
        if (name === "TOKEN") return TOKEN || "";
    } catch (e) {}
    return "";
}
function storedToken() {
    try { return localStorage.getItem("inkitt_secret_token") || ""; } catch (e) { return ""; }
}
function loginInkitt() {
    var email = cfgText("EMAIL"), password = cfgText("PASSWORD");
    if (!email || !password) return "";
    var r = fetch(API + "/2/current_user/login_or_signup", {
        method: "POST",
        headers: { "User-Agent": "Inkitt/2.11.12 Android", "Accept": "application/json", "Content-Type": "application/json; charset=utf-8", "locale": "en", "app-version": "2.11.12", "os": "Android" },
        body: JSON.stringify({ session_params: { email: email, password: password } })
    });
    if (!r.ok) return "";
    var j = null;
    try { j = r.json(); } catch (e) { return ""; }
    var profile = (j && j.response) ? j.response : j;
    var token = profile && profile.secret_token;
    if (!token) return "";
    try { localStorage.setItem("inkitt_secret_token", token, true); } catch (e) {}
    return token;
}
function authToken(forceLogin) {
    var pasted = cleanText(cfgText("TOKEN"));
    if (pasted && !forceLogin) return pasted;
    if (!forceLogin) {
        var cached = storedToken();
        if (cached) return cached;
    }
    var fresh = loginInkitt();
    return fresh || pasted || storedToken();
}
function hasAuth() {
    return !!(cfgText("TOKEN") || (cfgText("EMAIL") && cfgText("PASSWORD")) || storedToken());
}
var AUTH_BROKEN = false;
function apiHeaders(guestOnly) {
    var h = { "User-Agent": "Inkitt/2.11.12 Android", "Accept": "application/json", "locale": "en", "app-version": "2.11.12", "os": "Android" };
    if (!guestOnly && !AUTH_BROKEN) {
        var t = authToken(false);
        if (t) h["Authorization"] = "Token token=" + t;
    }
    return h;
}
function apiGetFull(path) {
    var retried = false, guestRetry = false;
    while (true) {
        var r = fetch(API + path, { headers: apiHeaders(guestRetry) });
        var j = null;
        if (r.ok) { try { j = r.json(); } catch (e) {} }
        if (r.status === 401 && hasAuth() && !guestRetry) {
            if (!retried && cfgText("EMAIL") && cfgText("PASSWORD")) {
                retried = true;
                try { localStorage.removeItem("inkitt_secret_token"); } catch (e) {}
                if (loginInkitt()) continue;
            }
            AUTH_BROKEN = true;
            guestRetry = true;
            continue;
        }
        return { status: r.status, ok: r.ok, json: j };
    }
}
