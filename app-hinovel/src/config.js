var BASE="https://www.hinovel.com";
function cleanText(t){return (t||"").replace(/\s+/g," ").replace(/^\s+|\s+$/g,"");}
function escHtml(t){return (t||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");}
function b64decodeUtf8(s){
  var chars="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  s=(s||"").replace(/[^A-Za-z0-9+\/]/g,"");
  var bytes=[],i,v;
  for(i=0;i<s.length;i+=4){
    v=(chars.indexOf(s.charAt(i))<<18)|(chars.indexOf(s.charAt(i+1))<<12)|((i+2<s.length?chars.indexOf(s.charAt(i+2)):0)<<6)|(i+3<s.length?chars.indexOf(s.charAt(i+3)):0);
    bytes.push((v>>16)&255); if(i+2<s.length)bytes.push((v>>8)&255); if(i+3<s.length)bytes.push(v&255);
  }
  var out="";
  for(i=0;i<bytes.length;){
    var b=bytes[i];
    if(b<128){out+=String.fromCharCode(b);i++;}
    else if(b>=194&&b<224&&i+1<bytes.length){out+=String.fromCharCode(((b&31)<<6)|(bytes[i+1]&63));i+=2;}
    else if(b>=224&&b<240&&i+2<bytes.length){out+=String.fromCharCode(((b&15)<<12)|((bytes[i+1]&63)<<6)|(bytes[i+2]&63));i+=3;}
    else if(b>=240&&i+3<bytes.length){var cp=((b&7)<<18)|((bytes[i+1]&63)<<12)|((bytes[i+2]&63)<<6)|(bytes[i+3]&63);cp-=65536;out+=String.fromCharCode(55296+(cp>>10))+String.fromCharCode(56320+(cp&1023));i+=4;}
    else i++;
  }
  return out;
}
function nextData(html){
  var m=html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
  if(!m)return null;
  try{return JSON.parse(m[1]);}catch(e){return null;}
}

function abs(u){if(!u)return "";if(u.indexOf("//")===0)return "https:"+u;if(u.indexOf("http")===0)return u;if(u.charAt(0)==="/")return BASE+u;return BASE+"/"+u;}
function parseBooks(doc){
  var items=[];var seen={};
  doc.select("a[href]").forEach(function(a){
    var href=a.attr("href")||"";
    if(!/^\/story\/[^\/]+_[a-z0-9]+$/.test(href))return;
    var link=abs(href); if(seen[link])return;
    var name=cleanText(a.text()); var img=a.select("img").first();
    var cover=img.attr("src")||img.attr("data-src")||"";
    if(!name)name=cleanText(img.attr("alt"));
    if(!name||name.length<3)return; if(name.length>90)name=href.split("/")[2].replace(/_[a-z0-9]+$/,"").replace(/-/g," "); seen[link]=1;
    items.push({name:name,link:link,cover:abs(cover),description:""});
  });
  return items;
}

// --- Đăng nhập tài khoản chính chủ Hinovel (cơ chế web thật, reverse từ
// chunk 650 + trang chương của hinovel.com, kiểm chứng guest 2027-01-01):
// - Web chỉ đăng nhập Google/Facebook: POST /nodeApi/user/authorizedLogin
//   {account_type:1|2, id_token} -> data.access_token, web lưu cookie
//   access_token=<token> (7 ngày) và gửi header authorization: <token>
//   kèm client-flag: WEB, lang: en cho /nodeApi/*.
// - Không có login email/mật khẩu nên extension nhận Cookie/access_token
//   người dùng tự dán sau khi đăng nhập ở trang support_url.
// - Mục lục đầy đủ: GET /nodeApi/chapters/list?book_id=<id số> (unlocked
//   0=free, khác 0=khoá/chưa mở). Nội dung chương SSR __NEXT_DATA__
//   chapter.content; chương khoá content rỗng + unlock_coins.
// - Extension KHÔNG gọi /nodeApi/chapters/unlock, không tự trừ coin.
function cfgCookie() {
    try { return COOKIE || ""; } catch (e) { return ""; }
}
function authToken() {
    var s = cleanText(cfgCookie());
    if (!s) return "";
    if (s.toLowerCase().indexOf("cookie:") === 0) s = cleanText(s.substring(7));
    var m = s.match(/access_token=([^;]+)/);
    if (m) return m[1];
    if (s.indexOf(";") >= 0 || s.indexOf("=") >= 0) return "";
    return s;
}
function hasAuth() { return !!authToken(); }
var AUTH_BROKEN = false;
function authHeaders(guestOnly) {
    var h = { "User-Agent": UserAgent.chrome(), "lang": "en", "client-flag": "WEB" };
    var t = authToken();
    if (t && !guestOnly && !AUTH_BROKEN) {
        h["Cookie"] = "access_token=" + t;
        h["authorization"] = t;
    }
    return h;
}
function apiGet(path) {
    var guestRetry = false;
    while (true) {
        var r = fetch(BASE + path, { headers: authHeaders(guestRetry) });
        if (!r.ok) return null;
        var j = null;
        try { j = r.json(); } catch (e) { return null; }
        // code 4001 = Login required: token sai/hết hạn -> thử lại guest.
        if (j && j.code === 4001 && hasAuth() && !guestRetry) {
            AUTH_BROKEN = true;
            guestRetry = true;
            continue;
        }
        return j;
    }
}
function pageProps(html) {
    var nd = nextData(html);
    if (nd && nd.props && nd.props.pageProps) return nd.props.pageProps;
    return null;
}
function slugify(t) {
    return cleanText(t).replace(/[^A-Za-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "Chapter";
}
function storySlugOf(url) {
    var m = String(url || "").match(/\/story\/([^\/]+)/);
    return m ? m[1] : "";
}
