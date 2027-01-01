load('config.js');
function execute(url){
  var slug=storySlugOf(url);
  // Đã đăng nhập: mục lục đầy đủ qua nodeApi (cả chương coin). Guest giữ
  // nguyên mục lục SSR như trước.
  if(hasAuth()&&slug){
    var r0=fetch(abs(url),{headers:authHeaders()});
    var pp=r0.ok?pageProps(r0.text()):null;
    var bookId=pp&&pp.bookDetail&&pp.bookDetail.book_id;
    if(bookId){
      var j=apiGet("/nodeApi/chapters/list?book_id="+bookId);
      var list=j&&j.data;
      if(list&&list.length&&!AUTH_BROKEN){
        var chapters=[];
        for(var i=0;i<list.length;i++){
          var c=list[i];
          if(!c||!c.chapter_id)continue;
          var locked=String(c.unlocked)!=="0";
          chapters.push({
            name:c.title||("Chapter "+(c.list_order||chapters.length+1)),
            url:BASE+"/story/"+slug+"/"+slugify(c.title||"Chapter")+"_"+c.chapter_id,
            description:locked?"Khoá coin — mở trên web/app Hinovel trước (extension không tự trừ coin)":"Free",
            lock:locked,pay:locked
          });
        }
        if(chapters.length)return Response.success(chapters);
      }
    }
  }
  var r=fetch(abs(url),{headers:authHeaders()}); if(!r.ok)return Response.error("HTTP "+r.status);
  var doc=r.html(); var chapters2=[];var seen={};
  doc.select("a[href]").forEach(function(a){
    var href=a.attr("href")||"";
    if(href.indexOf("/story/")!==0||href.split("/").length<4)return;
    var link=abs(href); if(seen[link])return; seen[link]=1;
    var name=cleanText(a.text())||href.split("/").pop().replace(/_\d+$/,"").replace(/-/g," ");
    chapters2.push({name:name,url:link,description:"",lock:false,pay:false});
  });
  if(chapters2.length===0)return Response.error("Không lấy được mục lục Hinovel");
  return Response.success(chapters2);
}
