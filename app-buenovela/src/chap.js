load('config.js');
function toParagraphs(text){
  var lines=String(text||"").replace(/\r/g,"").split("\n"), parts=[];
  for(var i=0;i<lines.length;i++){var t=cleanText(lines[i]); if(t)parts.push("<p>"+escHtml(t)+"</p>");}
  return parts.join("");
}
function lockedError(price){
  var msg="Chương này đang khoá coin trên Buenovela";
  if(price)msg+=" (giá "+price+" coin)";
  msg+=AUTH_BROKEN?". Cookie/token Buenovela trong cấu hình đã hết hạn hoặc sai — đăng nhập lại ở trang support_url rồi dán cookie mới, hoặc điền email/mật khẩu.":hasAuth()?". Tài khoản của bạn chưa mở chương này — hãy mở trên web/app Buenovela trước, extension không tự trừ coin.":". Điền email/mật khẩu hoặc Cookie TOKEN của tài khoản đã mua chương trong cấu hình extension.";
  return Response.error(msg);
}
function execute(url){
  var ids=idsOf(url);
  if(ids.length>=2){
    var j=apiPost("/hwyc/chapter/detail",{bookId:parseInt(ids[0],10),chapterId:parseInt(ids[1],10)});
    var d=j&&j.data;
    if(d){
      if(d.content&&cleanText(d.content).length>=200)
        return Response.success(toParagraphs(d.content),d.chapterName||"");
      if(d.previewContent||d.price)return lockedError(d.price||"");
    }
    if(j&&j.status===6)return Response.error("Phiên Buenovela hết hạn. Kiểm tra email/mật khẩu hoặc Cookie TOKEN trong cấu hình extension.");
  }
  var r=fetch(encodeURI(abs(url)),{headers:authHeaders()}); if(!r.ok)return Response.error("HTTP "+r.status);
  var doc=r.html();
  var title=cleanText(doc.select("title").text()).split(" Novela")[0];
  var html=doc.select(".read-content").html();
  var content="";
  if(html){
    var text=html.replace(/<br\s*\/?>/gi,"\n").replace(/<\/p>/gi,"\n").replace(/<[^>]+>/g,"");
    content=toParagraphs(text);
  }
  if(cleanText(content.replace(/<[^>]+>/g,"")).length<200)return lockedError("");
  return Response.success(content,title);
}
