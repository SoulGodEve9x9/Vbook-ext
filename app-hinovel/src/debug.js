load('config.js');
function execute(){
  var lines=[];
  lines.push("Cookie/access_token trong cấu hình: "+(hasAuth()?"đã điền":"chưa điền"));
  if(!hasAuth()){
    lines.push("Trạng thái: guest (chỉ chương free). Đăng nhập Google/Facebook ở trang support_url (hinovel.com) rồi dán cookie access_token vào cấu hình.");
    lines.forEach(function(l){Log.log(l);});
    return Response.success(lines.join("\n"));
  }
  var j=apiGet("/nodeApi/user/info");
  if(j&&j.code===0&&j.data){
    lines.push("Đăng nhập Hinovel: OK (user/info code 0)");
    lines.push("Trường dữ liệu tài khoản: "+Object.keys(j.data).join(", "));
  }else{
    lines.push("Đăng nhập Hinovel: CHƯA OK (user/info code "+(j?j.code:"không gọi được")+") — cookie access_token có thể đã hết hạn (web giữ 7 ngày), đăng nhập lại rồi dán cookie mới.");
  }
  lines.forEach(function(l){Log.log(l);});
  return Response.success(lines.join("\n"));
}
