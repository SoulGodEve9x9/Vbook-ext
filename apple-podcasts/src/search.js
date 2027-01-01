load('config.js');
function execute(query,page){query=query||"podcast";let n=parseInt(page)||1;
 let d=fetchJson(API+"/search?term="+encodeURIComponent(query)+"&media=podcast&limit=50&country=US");
 if(!d)return Response.error("Không tải được Apple Podcasts");
 let items=showItems(d.results||[]);let per=20;
 return Response.success(items.slice((n-1)*per,n*per),items.length>n*per?String(n+1):"");}
