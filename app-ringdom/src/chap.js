load('config.js');
function chapterResult(url){
  var r=authFetch(abs(url)); if(!r.ok)return {error:"HTTP "+r.status};
  var html=r.text();
  var title=cleanText(Html.parse(html).select("title").text()).replace(/-.*Ringdom.*$/,"");
  var m=html.match(/[A-Za-z0-9+\/]{500,}={0,2}/);
  if(!m)return {locked:true};
  var content=b64decodeUtf8(m[0]);
  var textLen=cleanText(content.replace(/<[^>]+>/g,"")).length;
  // Chương vip guest chỉ trả đoạn preview ngắn; chương đã mua trả full text.
  var path=(url||"").replace(/^https?:\/\/[^\/]+/,"");
  var vip=false;
  var doc=Html.parse(html);
  doc.select("li.vip a[href]").forEach(function(a){if((a.attr("href")||"")===path)vip=true;});
  if(textLen<200)return {locked:true};
  if(vip&&textLen<1500)return {locked:true};
  return {content:content,title:title};
}
function execute(url){
  var res=chapterResult(url);
  if(res.locked&&authEmail()&&authPassword()&&!authCookie()){
    if(forceRelogin())res=chapterResult(url);
  }
  if(res.error)return Response.error(res.error);
  if(res.locked){
    if(!hasAuth())return Response.error("Chương khoá coin/VIP trên Ringdom: hãy đăng nhập tài khoản chính chủ trong cấu hình extension (email/mật khẩu hoặc Cookie u/s) và mua/mở khoá chương trên Ringdom trước.");
    return Response.error("Chương khoá coin/VIP trên Ringdom: tài khoản đã đăng nhập nhưng chưa mua/mở khoá chương này (hoặc phiên hết hạn). Hãy mua bằng coin trên Ringdom, hoặc kiểm tra lại đăng nhập bằng action debug.");
  }
  return Response.success(res.content,res.title);
}
