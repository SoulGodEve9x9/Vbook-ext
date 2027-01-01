load('config.js');
function execute(query,page){
  query=query||""; page=parseInt(page)||1;
  if(query&&query.indexOf("/")!==0&&query.indexOf("http")!==0){
    var j=apiGet("/nodeApi/books/search?keyword="+encodeURIComponent(query)+"&page="+page);
    var list=j&&j.data&&j.data.list;
    if(list&&list.length){
      var items=[];
      for(var i=0;i<list.length;i++){
        var b=list[i];
        if(!b||!b.hash_book_id||!b.book_name)continue;
        items.push({name:cleanText(b.book_name),link:BASE+"/story/"+slugify(b.book_name)+"_"+b.hash_book_id,cover:abs(b.book_cover||""),description:cleanText(b.writer||""),host:BASE});
      }
      if(items.length)return Response.success(items,list.length>=20?String(page+1):"");
    }
  }
  var path="/genre/Romance_23";
  if(query.indexOf("/")==0)path=query;
  else if(query.indexOf("http")==0)path=query.replace(/^https?:\/\/[^\/?#]+/,"");
  var r=fetch(BASE+path,{headers:authHeaders()});
  var items2=r.ok?parseBooks(r.html()):[];
  if(!items2.length&&hasAuth()){
    r=fetch(BASE+path,{headers:authHeaders(true)});
    if(r.ok)items2=parseBooks(r.html());
  }
  if(!r.ok)return Response.error("HTTP "+r.status);
  if(query&&query.indexOf("/")!==0&&query.indexOf("http")!==0){
    var kw=query.toLowerCase();var f=[];
    for(var k=0;k<items2.length;k++)if(items2[k].name.toLowerCase().indexOf(kw)!==-1)f.push(items2[k]);
    if(f.length>0)items2=f;
  }
  return Response.success(items2,"");
}
