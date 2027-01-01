load('config.js');
function execute(url){
  var r=authFetch(abs(url)); if(!r.ok)return Response.error("HTTP "+r.status);
  var doc=r.html(); var first="";
  doc.select("a[href]").forEach(function(a){var h=a.attr("href")||"";if(!first&&h.indexOf("/chapter/")===0)first=h;});
  if(!first)return Response.error("Không tìm thấy chương đầu Ringdom");
  var r2=authFetch(abs(first)); if(!r2.ok)return Response.error("HTTP "+r2.status);
  var doc2=r2.html(); var chapters=[];var seen={};
  // Mục lục đầy đủ nằm ở trang chương; li.vip = chương khoá coin.
  doc2.select("li").forEach(function(li){
    var a=li.select("a[href]").first(); var h=a.attr("href")||"";
    if(h.indexOf("/chapter/")!==0)return;
    var link=abs(h); if(seen[link])return;
    var name=cleanText(a.text()); if(!name||name==="Next"||name==="Previous"||name==="Prev")return;
    var vip=(li.attr("class")||"").indexOf("vip")!==-1;
    seen[link]=1;
    chapters.push({name:name,url:link,
      description:vip?(hasAuth()?"VIP/coin (đọc nếu tài khoản đã mua)":"Khoá coin/VIP — đăng nhập + mua để đọc"):"Free",
      lock:vip,pay:vip});
  });
  if(chapters.length===0)chapters.push({name:"Chapter 1",url:abs(first),description:"",lock:false,pay:false});
  return Response.success(chapters);
}
