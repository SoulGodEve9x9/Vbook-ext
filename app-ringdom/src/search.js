load('config.js');
function execute(query,page){
  query=query||""; page=parseInt(page)||1;
  var path;
  if(query.indexOf("/")==0)path=query;
  else if(query.indexOf("http")==0)path=query.replace(/^https?:\/\/[^\/?#]+/,"");
  else path="/search/rstack?kw="+encodeURIComponent(query);
  var r=authFetch(BASE+path); if(!r.ok)return Response.error("HTTP "+r.status);
  return Response.success(parseNovels(r.html()),"");
}