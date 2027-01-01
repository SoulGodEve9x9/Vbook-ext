load('config.js');
function execute(query,page){
  query=query||""; page=parseInt(page)||1;
  var path;
  if(query.indexOf("/")==0) path=query;
  else if(query.indexOf("http")==0) path=query.replace(/^https?:\/\/[^\/?#]+/,"");
  else path="/all-genres/17-romance.html";
  var r=authFetch(BASE+path); if(!r.ok)return Response.error("HTTP "+r.status);
  var html=r.text(); var items=parseGenre(html);
  if(items.length<5) items=parseRanking(Html.parse(html));
  return Response.success(items,"");
}