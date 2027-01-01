load('config.js');
function execute(url){
  ensureLogin();
  var slug=(url||"").replace(/\/+$/,"").split("/").pop();
  var r=authFetch(abs(url)); if(!r.ok)return Response.error("HTTP "+r.status);
  var novel=findNovel(reactState(r.text()),slug);
  if(!novel||!novel.chapterInfo)return Response.error("Không tìm thấy thông tin chương Wuxiaworld");
  var info=novel.chapterInfo;
  var first=info.firstChapter; var count=info.chapterCount?info.chapterCount.value:0;
  if(!first||!first.slug||!count)return Response.error("Mục lục Wuxiaworld trống");
  // chapterCount = chương thường; counts.total gồm cả advance (champion).
  // Guest giữ nguyên chương thường; đã đăng nhập mới hiện thêm advance.
  var total=count;
  if(hasAuth()&&info.chapterGroups){
    for(var g=0;g<info.chapterGroups.length;g++){
      var c=info.chapterGroups[g].counts;
      if(c&&c.total&&c.total>total)total=c.total;
    }
  }
  var prefix=first.slug.replace(/\d+$/,"");
  var chapters=[];
  for(var i=1;i<=total;i++){
    var advance=i>count;
    chapters.push({name:"Chapter "+i,url:BASE+"/novel/"+slug+"/"+prefix+i,
      description:advance?"Advance/karma — đọc nếu tài khoản đã mở (champion/unlock)":"",
      lock:advance,pay:advance});
  }
  return Response.success(chapters);
}
