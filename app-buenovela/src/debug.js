load('config.js');
function execute(){
  var lines=[];
  lines.push("Email trong cấu hình: "+(cfgText("EMAIL")?"đã điền":"chưa điền"));
  lines.push("Mật khẩu trong cấu hình: "+(cfgText("PASSWORD")?"đã điền":"chưa điền"));
  lines.push("Cookie TOKEN dán tay: "+(cfgText("COOKIE")?"đã điền":"chưa điền"));
  lines.push("Token đã lưu từ lần login trước: "+(storedCookie()?"có":"không"));
  if(!hasAuth()){
    lines.push("Trạng thái: guest (chỉ chương free). Điền email/mật khẩu hoặc Cookie TOKEN để đọc chương đã mua.");
    lines.forEach(function(l){Log.log(l);});
    return Response.success(lines.join("\n"));
  }
  var j=apiPost("/hwyc/user/info",{});
  if(j&&j.status===0&&j.data){
    lines.push("Đăng nhập Buenovela: OK (user/info status 0, có id: "+(j.data.id?"có":"không")+")");
    lines.push("Trường dữ liệu tài khoản: "+Object.keys(j.data).join(", "));
  }else{
    lines.push("Đăng nhập Buenovela: CHƯA OK (user/info status "+(j?j.status:"không gọi được")+") — kiểm tra email/mật khẩu hoặc dán lại Cookie TOKEN mới từ trang đăng nhập web.");
  }
  lines.forEach(function(l){Log.log(l);});
  return Response.success(lines.join("\n"));
}
