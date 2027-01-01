var BASE="https://galatea.com";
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
function parseStories(doc){
  var items=[];var seen={};
  doc.select("a[href]").forEach(function(a){
    var href=a.attr("href")||"";
    if(!/^\/en\/story\/[^\/]+-\d+$/.test(href))return;
    var link=abs(href); if(seen[link])return;
    var name=cleanText(a.text()); var img=a.select("img").first();
    var cover=img.attr("src")||img.attr("data-src")||"";
    if(!name)name=cleanText(img.attr("alt"));
    if(!name)return; seen[link]=1;
    items.push({name:name,link:link,cover:abs(cover),description:""});
  });
  return items;
}

// ---- Đăng nhập chính chủ (tuỳ chọn) ----
// Galatea web login tại galatea.com/en/p/login (Firebase Auth: email/Google/Apple),
// server cấp cookie phiên cho galatea.com. Reader /en/countdown/<slug>/chapter/<n>
// bắt đăng nhập (guest bị chuyển về /en/p/login); trang truyện SSR chứa danh sách
// episodes + free_episodes_count.
// Người dùng tự đăng nhập ở trang hỗ trợ rồi dán Cookie phiên của họ vào
// cấu hình. Guest (để trống) vẫn đọc chương free như cũ; chương khoá chỉ
// mở khi tài khoản đã mua/mở khoá trên site. Không bypass chương chưa mua.
function authCookie() { try { return String(COOKIE || "").trim(); } catch (e) { return ""; } }
function hasAuth() { return !!authCookie(); }
function authHeaders() {
    var h = { "User-Agent": UserAgent.chrome(), "Referer": BASE + "/" };
    if (authCookie()) h["Cookie"] = authCookie();
    return h;
}
function authFetch(url) { return fetch(url, { headers: authHeaders() }); }

function parseEpisodes(html) {
    var freeCount = 1;
    var fm = html.match(/free_episodes_count\\?":(\d+)/);
    if (fm) freeCount = parseInt(fm[1]);
    var episodes = []; var seen = {};
    var re = /\\?"id\\?":(\d+),\\?"title\\?":\\?"((?:[^"\\]|\\.)*?)\\?",\\?"number\\?":(\d+)/g;
    var m;
    while ((m = re.exec(html)) !== null) {
        var num = parseInt(m[3]);
        if (seen[num]) continue; seen[num] = 1;
        var title = m[2];
        try { title = JSON.parse('"' + title.replace(/"/g, '\\"') + '"'); } catch (e) {}
        episodes.push({ id: m[1], title: cleanText(title), number: num });
    }
    episodes.sort(function (a, b) { return a.number - b.number; });
    return { freeCount: freeCount, episodes: episodes };
}
function storySlug(url) { return (url || "").replace(/\/+$/, "").split("/").pop(); }
