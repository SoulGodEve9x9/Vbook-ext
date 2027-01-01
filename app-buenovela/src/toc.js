load('config.js');
function execute(url){
  var ids=idsOf(url), slug=bookSlugOf(url);
  // Đã đăng nhập: mục lục đầy đủ qua API (cả chương coin), đánh dấu lock/pay
  // theo unlock/charge. Guest giữ nguyên mục lục SSR như trước.
  if(hasAuth()&&ids.length&&slug){
    var chapters=[], page=1, pages=1;
    while(page<=pages&&page<=200){
      var j=apiPost("/hwyc/chapter/list/preview",{bookId:parseInt(ids[0],10),pageNo:page,pageSize:50});
      var d=j&&j.data;
      if(!d||!d.records||!d.records.length)break;
      pages=d.pages||page;
      for(var i=0;i<d.records.length;i++){
        var c=d.records[i];
        if(!c||!c.chapterResourceUrl)continue;
        var locked=!!(c.charge&&!c.unlock);
        chapters.push({
          name:c.chapterName||("Chương "+(chapters.length+1)),
          url:BASE+"/libro/"+slug+"/"+c.chapterResourceUrl,
          description:locked?"Khoá coin — mở trên web/app Buenovela trước (extension không tự trừ coin)":(c.charge?"Đã mở bằng tài khoản của bạn":"Free"),
          lock:locked,pay:!!c.charge
        });
      }
      page++;
      try{sleep(80);}catch(e){}
    }
    if(chapters.length&&!AUTH_BROKEN)return Response.success(chapters);
  }
  var r=fetch(abs(url),{headers:authHeaders()}); if(!r.ok)return Response.error("HTTP "+r.status);
  var html=r.text(); var list=[];var seen={};
  var re=/https:\/\/www\.buenovela\.com\/(?:libro|book)(\/[^"\\]+\/Cap[^"\\]+_\d+)/g; var m;
  while((m=re.exec(html))!==null){
    var link=BASE+"/libro"+m[1]; if(seen[link])continue; seen[link]=1;
    var nm=m[1].split("/").pop().replace(/_\d+$/,"").replace(/-/g," ");
    try{nm=decodeURIComponent(nm);}catch(e){}
    list.push({name:nm,url:link,description:"",lock:false,pay:false});
  }
  if(list.length===0)return Response.error("Không lấy được mục lục Buenovela");
  return Response.success(list);
}
