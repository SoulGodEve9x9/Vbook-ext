var BASE="https://www.wuxiaworld.com";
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
function parseNovels(doc){
  var items=[];var seen={};
  doc.select("a[href]").forEach(function(a){
    var href=a.attr("href")||"";
    if(!/^\/novel\/[^\/]+$/.test(href))return;
    var link=abs(href);
    var name=cleanText(a.text()); var img=a.select("img").first();
    var cover=img.attr("src")||"";
    var alt=cleanText(img.attr("alt"));
    if(alt&&(!name||/^(ongoing|completed)$/i.test(name)))name=alt;
    if(!name||/^(ongoing|completed)$/i.test(name))return;
    if(seen[link]!==undefined){
      var old=items[seen[link]];
      if(name.length>old.name.length)old.name=name;
      if(!old.cover&&cover)old.cover=abs(cover);
      return;
    }
    seen[link]=items.length;
    items.push({name:name,link:link,cover:abs(cover),description:""});
  });
  return items;
}
function reactState(html){
  var i=html.indexOf("window.__REACT_QUERY_STATE__");
  if(i===-1)return null;
  var start=html.indexOf("{",i);
  var end=html.indexOf("window.__APP_CONTEXT__",start);
  if(end===-1)end=html.indexOf("</script>",start);
  var txt=html.slice(start,end).replace(/;\s*$/,"");
  try{return JSON.parse(txt);}catch(e){return null;}
}
function findNovel(state,slug){
  if(!state||!state.queries)return null;
  for(var i=0;i<state.queries.length;i++){
    var q=state.queries[i];
    if(q.state&&q.state.data&&q.state.data.item&&q.state.data.item.chapterInfo&&(!slug||q.state.data.item.slug===slug))return q.state.data.item;
    if(q.state&&q.state.data&&q.state.data.items){
      for(var k=0;k<q.state.data.items.length;k++){
        var it=q.state.data.items[k];
        if(it&&it.chapterInfo&&(!slug||it.slug===slug))return it;
      }
    }
  }
  return null;
}

// ---- Đăng nhập chính chủ (tuỳ chọn) ----
// Wuxiaworld web login tại /account/login: form POST Email/Password/
// RememberMe + __RequestVerificationToken (ASP.NET antiforgery, cookie
// WuxiaWorld.CsrfToken); phiên đăng nhập nằm ở cookie jar của app.
// Hoặc người dùng dán Cookie phiên của họ. Guest vẫn đọc chương free;
// chương karma/advance chỉ mở khi tài khoản đủ quyền (đã unlock/champion).
function authCookie() { try { return String(COOKIE || "").trim(); } catch (e) { return ""; } }
function authEmail() { try { return String(EMAIL || "").trim(); } catch (e) { return ""; } }
function authPassword() { try { return String(PASSWORD || ""); } catch (e) { return ""; } }
function hasAuth() { return !!(authCookie() || (authEmail() && authPassword())); }
function authHeaders() {
    var h = { "User-Agent": UserAgent.chrome(), "Referer": BASE + "/" };
    if (authCookie()) h["Cookie"] = authCookie();
    return h;
}
function authFetch(url) { return fetch(url, { headers: authHeaders() }); }
var _loginFailed = false;
function doLogin() {
    if (!authEmail() || !authPassword() || _loginFailed) return false;
    var page = fetch(BASE + "/account/login", { headers: { "User-Agent": UserAgent.chrome() } });
    if (!page.ok) { _loginFailed = true; return false; }
    var m = page.text().match(/name="__RequestVerificationToken"[^>]*value="([^"]+)"/);
    if (!m) { _loginFailed = true; return false; }
    var body = "Email=" + encodeURIComponent(authEmail())
        + "&Password=" + encodeURIComponent(authPassword())
        + "&RememberMe=true&__RequestVerificationToken=" + encodeURIComponent(m[1]);
    var r = fetch(BASE + "/account/login", {
        method: "POST",
        headers: { "User-Agent": UserAgent.chrome(), "Content-Type": "application/x-www-form-urlencoded", "Referer": BASE + "/account/login" },
        body: body
    });
    var ok = r.ok && (r.url || "").indexOf("/account/login") === -1;
    if (!ok && r.ok) ok = /log\s?out|sign\s?out/i.test(r.text());
    if (ok) { try { localStorage.setItem("wuxia_logged_in", "1", true); } catch (e) {} }
    else _loginFailed = true;
    return ok;
}
function ensureLogin() {
    if (authCookie() || !authEmail() || !authPassword()) return;
    var flag = "";
    try { flag = localStorage.getItem("wuxia_logged_in") || ""; } catch (e) {}
    if (!flag) doLogin();
}
function findChapter(state, slug) {
    var found = null;
    function walk(o) {
        if (found || !o || typeof o !== "object") return;
        if (o.slug === slug && o.paragraphs) { found = o; return; }
        for (var k in o) walk(o[k]);
    }
    walk(state);
    return found;
}
