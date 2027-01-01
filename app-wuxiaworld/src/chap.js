load('config.js');
function execute(url){
  ensureLogin();
  var r=authFetch(abs(url)); if(!r.ok)return Response.error("HTTP "+r.status);
  var html=r.text();
  var slug=(url||"").replace(/\/+$/,"").split("/").pop();
  var chapter=findChapter(reactState(html),slug);
  var teaser=html.indexOf("(Teaser)")!==-1||(chapter&&chapter.isTeaser);
  var doc=Html.parse(html);
  doc.select("script, style, iframe, noscript, header, footer, nav").forEach(function(el){el.remove();});
  var title=cleanText(doc.select("h1").text())||cleanText(doc.select("title").text());
  var parts=[];
  doc.select("p").forEach(function(p){var t=cleanText(p.text());if(t.length>40)parts.push("<p>"+escHtml(t)+"</p>");});
  var content=parts.join("");
  var textLen=cleanText(content.replace(/<[^>]+>/g,"")).length;
  // Guest/chưa unlock chỉ nhận đoạn teaser ngắn của chương karma/advance.
  if(teaser&&textLen<2000){
    if(!hasAuth())return Response.error("Chương khoá karma/advance trên Wuxiaworld: hãy đăng nhập tài khoản chính chủ trong cấu hình extension (email/mật khẩu hoặc Cookie) và unlock chương bằng karma hoặc gói champion trước.");
    return Response.error("Chương khoá karma/advance trên Wuxiaworld: tài khoản đã đăng nhập nhưng chưa unlock chương này (hoặc phiên hết hạn). Hãy unlock bằng karma/champion trên Wuxiaworld, hoặc kiểm tra đăng nhập bằng action debug.");
  }
  if(textLen<500)return Response.error("Chương Wuxiaworld trống hoặc khoá karma/advance — đăng nhập tài khoản chính chủ và unlock chương trước.");
  return Response.success(content,title);
}
