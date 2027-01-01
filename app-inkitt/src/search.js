load('config.js');
function execute(query,page){
  query=query||""; page=parseInt(page)||1;
  var items=[];
  if(query.indexOf("genre:")==0){ items=genreItems(query.substring(6)); }
  else if(query.indexOf("/")>=0 && query.indexOf(" ")<0 && query.length<60){ items=genreItems(query.replace(/\//g,"")); }
  else{
    var j=apiGet("/5/search/title?q="+encodeURIComponent(query)+"&page="+page);
    if(j&&j.stories){for(var i=0;i<j.stories.length;i++){var it=toItem(j.stories[i]);if(it)items.push(it);}}
    if(items.length<5){var g=genreItems("romance");for(var k=0;k<g.length;k++)items.push(g[k]);}
  }
  if(items.length<5)return Response.error("Inkitt listing empty");
  return Response.success(items,"");
}