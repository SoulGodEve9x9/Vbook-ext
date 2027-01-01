load('config.js');
function fetchChapter(bid,cid){
  var r=apiFetch("/novel/getChapter?bid="+bid+"&cid="+cid);
  if(!r.ok)return null;
  try{return r.json();}catch(e){return null;}
}
function execute(url){
  var m=(url||"").match(/\/story\/(\d+)\/([0-9]+)/);
  if(!m)return Response.error("URL chương Dreame không hợp lệ");
  var j=fetchChapter(m[1],m[2]);
  if(!j||!j.data)return Response.error("Không tải được chương Dreame");
  var d=j.data;
  var vip=(d.pay_info&&d.pay_info.vip)||String(d.is_free)==="0";
  if(vip&&!d.paySucc&&authEmail()&&authPassword()&&!authCookie()){
    // Phiên lưu có thể đã hết hạn: đăng nhập lại một lần rồi thử lại.
    if(forceRelogin()){var j2=fetchChapter(m[1],m[2]); if(j2&&j2.data){j=j2;d=j.data;vip=(d.pay_info&&d.pay_info.vip)||String(d.is_free)==="0";}}
  }
  if(vip&&!d.paySucc){
    if(!hasAuth()||!d.is_login)return Response.error("Chương khoá coin/VIP trên Dreame: hãy đăng nhập tài khoản chính chủ trong cấu hình extension (email/mật khẩu hoặc Cookie u/s) và mua/mở khoá chương trên Dreame trước.");
    return Response.error("Chương khoá coin/VIP trên Dreame: tài khoản đã đăng nhập nhưng chưa mua/mở khoá chương này. Hãy mua bằng coin trên Dreame rồi đọc lại.");
  }
  if(!d.content)return Response.error("Chương Dreame trống");
  var content=b64decodeUtf8(d.content);
  if(cleanText(content.replace(/<[^>]+>/g,"")).length<50)return Response.error("Chương Dreame trống hoặc khoá coin/VIP");
  return Response.success(content,d.title||"");
}
