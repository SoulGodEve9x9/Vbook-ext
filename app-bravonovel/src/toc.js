load('config.js');
function execute(url){
  var r=authFetch(abs(url)); if(!r.ok)return Response.error("HTTP "+r.status);
  var doc=r.html(); var chapters=[];var seen={};
  // .chapter-item chứa icon bi-lock cho chương khoá coin (theo quyền tài khoản).
  doc.select(".chapter-item").forEach(function(item){
    var a=item.select("a[href]").first(); var href=a.attr("href")||"";
    var m=href.match(/\/chapter-(\d+)(?:-[a-z0-9-]+)?-(\d+)$/);
    if(!m||seen[m[1]])return; seen[m[1]]=1;
    var locked=item.select("svg.bi-lock").size()>0||(item.html()||"").indexOf("bi-lock")!==-1;
    var name=cleanText(a.text()); if(!name||name==="Read now"||name.length>80)name="Chapter "+m[1];
    chapters.push({name:name,url:abs(href),
      description:locked?(hasAuth()?"Khoá coin/Pearls (đọc nếu tài khoản đã mua)":"Khoá coin/Pearls — đăng nhập + mua để đọc"):"Free",
      lock:locked,pay:locked,num:parseInt(m[1])});
  });
  if(chapters.length===0){
    doc.select("a[href]").forEach(function(a){
      var href=a.attr("href")||"";
      var m=href.match(/\/chapter-(\d+)(?:-[a-z0-9-]+)?-(\d+)$/);
      if(!m||seen[m[1]])return; seen[m[1]]=1;
      var name=cleanText(a.text()); if(!name||name==="Read now"||name.length>80)name="Chapter "+m[1];
      chapters.push({name:name,url:abs(href),description:"",lock:false,pay:false,num:parseInt(m[1])});
    });
  }
  chapters.sort(function(x,y){return x.num-y.num;});
  for(var i=0;i<chapters.length;i++)delete chapters[i].num;
  if(chapters.length===0)return Response.error("Không tìm thấy mục lục BravoNovel");
  return Response.success(chapters);
}
