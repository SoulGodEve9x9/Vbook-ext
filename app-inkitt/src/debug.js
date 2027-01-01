load('config.js');
function execute(){
  var lines=[];
  lines.push("Email trong cấu hình: "+(cfgText("EMAIL")?"đã điền":"chưa điền"));
  lines.push("Mật khẩu trong cấu hình: "+(cfgText("PASSWORD")?"đã điền":"chưa điền"));
  lines.push("secret_token dán tay: "+(cfgText("TOKEN")?"đã điền":"chưa điền"));
  lines.push("Token đã lưu từ lần login trước: "+(storedToken()?"có":"không"));
  if(!hasAuth()){
    lines.push("Trạng thái: guest (chỉ preview vài chương đầu). Điền email/mật khẩu tài khoản có sẵn hoặc secret_token để đọc chương đã mở.");
    lines.forEach(function(l){Log.log(l);});
    return Response.success(lines.join("\n"));
  }
  var res=apiGetFull("/5/current_user?with_following=true");
  var profile=res.json&&res.json.response?res.json.response:res.json;
  if(res.ok&&profile&&(profile.id||profile.email||profile.name)){
    lines.push("Đăng nhập Inkitt: OK (current_user HTTP "+res.status+")");
    lines.push("Trường dữ liệu tài khoản: "+Object.keys(profile).join(", "));
  }else{
    lines.push("Đăng nhập Inkitt: CHƯA OK (current_user HTTP "+res.status+") — kiểm tra email/mật khẩu (chỉ dùng tài khoản có sẵn) hoặc dán secret_token mới.");
  }
  lines.forEach(function(l){Log.log(l);});
  return Response.success(lines.join("\n"));
}
