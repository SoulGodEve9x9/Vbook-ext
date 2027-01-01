load('config.js');
function execute(query,page){
  query=query||""; page=parseInt(page)||1;
  var path;
  if(query.indexOf("/")==0)path=query;
  else if(query.indexOf("http")==0)path=query.replace(/^https?:\/\/[^\/?#]+/,"");
  else path="/search?kw="+encodeURIComponent(query);
  var r=fetch(BASE+encodeURI(path),{headers:authHeaders()});
  var items=r.ok?parseBooks(r.html()):[];
  if(!items.length&&hasAuth()){
    // Cookie hết hạn có thể làm trang listing rỗng: thử lại guest.
    r=fetch(BASE+encodeURI(path),{headers:authHeaders(true)});
    if(r.ok)items=parseBooks(r.html());
  }
  if(!r.ok)return Response.error("HTTP "+r.status);
  return Response.success(items,"");
}
