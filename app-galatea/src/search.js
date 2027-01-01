load('config.js');
function execute(query,page){
  query=query||""; page=parseInt(page)||1;
  var path;
  if(query.indexOf("/")==0)path=query;
  else if(query.indexOf("http")==0)path=query.replace(/^https?:\/\/[^\/?#]+/,"");
  else path="/en/search?q="+encodeURIComponent(query);
  var r=authFetch(BASE+path); if(!r.ok)return Response.error("HTTP "+r.status);
  var items=parseStories(r.html());
  if(items.length<5){var r2=authFetch(BASE+"/en/browse/billionaire-romance-256"); if(r2.ok)items=parseStories(r2.html());}
  return Response.success(items,"");
}