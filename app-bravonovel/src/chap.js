load('config.js');
function execute(url){
  var r=authFetch(abs(url)); if(!r.ok)return Response.error("HTTP "+r.status);
  var doc=r.html();
  var title=cleanText(doc.select("title").text());
  // Chương khoá: server chỉ trả vài dòng preview + .locked-container
  // (chương free/mở khoá thì container này có class hidden).
  var lockedBox=false;
  doc.select(".locked-container").forEach(function(el){
    if((el.attr("class")||"").indexOf("hidden")===-1)lockedBox=true;
  });
  if(lockedBox){
    if(!hasAuth())return Response.error("Chương khoá coin/Pearls trên BravoNovel: hãy đăng nhập tài khoản chính chủ (Google/Facebook/Line ở bravonovel.com), dán Cookie vào cấu hình extension và mua/mở khoá chương trước.");
    return Response.error("Chương khoá coin/Pearls trên BravoNovel: tài khoản chưa mua/mở khoá chương này hoặc Cookie đã hết hạn. Hãy mua bằng Pearls trên BravoNovel, hoặc dán lại Cookie mới.");
  }
  var html=doc.select(".article-content").html();
  var content="";
  if(html){
    var text=html.replace(/<br\s*\/?>/gi,"\n").replace(/<\/p>/gi,"\n").replace(/<[^>]+>/g,"");
    var lines=text.split("\n"); var parts=[];
    for(var i=0;i<lines.length;i++){var t=cleanText(lines[i]); if(t)parts.push("<p>"+escHtml(t)+"</p>");}
    content=parts.join("");
  }
  if(cleanText(content.replace(/<[^>]+>/g,"")).length<500)return Response.error("Chương BravoNovel trống hoặc khoá coin/Pearls — đăng nhập tài khoản chính chủ và mua/mở khoá chương trước.");
  return Response.success(content,title);
}
