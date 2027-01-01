load('config.js');
function lockedError(coins){
  var msg="Chương này đang khoá coin trên Hinovel";
  if(coins)msg+=" (giá "+coins+" coin)";
  msg+=AUTH_BROKEN?". Cookie access_token trong cấu hình đã hết hạn hoặc sai — đăng nhập lại Google/Facebook ở trang support_url rồi dán cookie mới.":hasAuth()?". Tài khoản của bạn chưa mở chương này — hãy mở trên web/app Hinovel trước, extension không tự trừ coin.":". Đăng nhập Google/Facebook ở trang support_url rồi dán Cookie access_token của tài khoản đã mua chương trong cấu hình extension.";
  return Response.error(msg);
}
function execute(url){
  var r=fetch(abs(url),{headers:authHeaders()}); if(!r.ok)return Response.error("HTTP "+r.status);
  var html=r.text();
  var pp=pageProps(html);
  var ch=pp&&pp.chapter;
  if(ch){
    if(ch.content&&cleanText(ch.content.replace(/<[^>]+>/g,"")).length>=200)
      return Response.success(ch.content,ch.title||"");
    if(ch.content!==undefined&&ch.content!==null)return lockedError(ch.unlock_coins||"");
  }
  var doc=Html.parse(html);
  var title=cleanText(doc.select("title").text());
  var inner=doc.select(".chapter-content").html();
  var content="";
  if(inner){
    var text=inner.replace(/<br\s*\/?>/gi,"\n").replace(/<\/p>/gi,"\n").replace(/<[^>]+>/g,"");
    var lines=text.split("\n");var parts=[];
    for(var i=0;i<lines.length;i++){var t=cleanText(lines[i]);if(t)parts.push("<p>"+escHtml(t)+"</p>");}
    content=parts.join("");
  }
  if(cleanText(content.replace(/<[^>]+>/g,"")).length<500)return lockedError("");
  return Response.success(content,title);
}
