load('config.js');
function execute(query,page){
  ensureLogin();
  query=query||""; page=parseInt(page)||1;
  var path;
  if(query.indexOf("/")==0)path=query;
  else if(query.indexOf("http")==0)path=query.replace(/^https?:\/\/[^\/?#]+/,"");
  else path="/novels";
  var r=authFetch(BASE+path); if(!r.ok)return Response.error("HTTP "+r.status);
  var items=parseNovels(r.html());
  if(query&&query.indexOf("/")!==0&&query.indexOf("http")!==0){
    var kw=query.toLowerCase(); var filtered=[];
    for(var i=0;i<items.length;i++)if(items[i].name.toLowerCase().indexOf(kw)!==-1)filtered.push(items[i]);
    if(filtered.length>0)items=filtered;
  }
  return Response.success(items,"");
}