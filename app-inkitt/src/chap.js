load('config.js');
function findChapter(list,want){
  if(!list||!list.length)return null;
  for(var i=0;i<list.length;i++)if(list[i].chapter_number==want)return list[i];
  return null;
}
function hasText(c){return c&&c.text&&cleanText(c.text.replace(/<[^>]+>/g,"")).length>=50;}
function execute(url){
  var m=(url||"").match(/stories\/(\d+)\/chapters\/(\d+)/);
  if(!m)return Response.error("Link chương Inkitt không hợp lệ");
  var want=parseInt(m[2],10);
  var j=apiGet("/2/stories/"+m[1]+"/chapters?include_text=true");
  var c=findChapter(j,want);
  if(!c)return Response.error("Không tìm thấy chương Inkitt này");
  if(hasText(c))return Response.success(c.text,c.name||"");
  // Token cache/dán tay có thể đã hết hạn mà API vẫn trả 200 kiểu guest:
  // nếu có email/mật khẩu thì login lại một lần rồi thử lại.
  if(cfgText("EMAIL")&&cfgText("PASSWORD")){
    try{localStorage.removeItem("inkitt_secret_token");}catch(e){}
    AUTH_BROKEN=false;
    if(loginInkitt()){
      var j2=apiGet("/2/stories/"+m[1]+"/chapters?include_text=true");
      var c2=findChapter(j2,want);
      if(hasText(c2))return Response.success(c2.text,c2.name||"");
      c=c2||c;
    }
  }
  if(AUTH_BROKEN)return Response.error("Token Inkitt trong cấu hình đã hết hạn hoặc sai. Dán secret_token mới hoặc điền email/mật khẩu tài khoản của bạn.");
  if(hasAuth())return Response.error("Chương này chưa mở cho tài khoản Inkitt của bạn (guest chỉ đọc preview vài chương đầu). Kiểm tra quyền đọc/gói của tài khoản trên web/app Inkitt.");
  return Response.error("Chương này cần tài khoản Inkitt. Điền email/mật khẩu hoặc secret_token của tài khoản chính chủ trong cấu hình extension (guest chỉ đọc preview chương đầu).");
}
