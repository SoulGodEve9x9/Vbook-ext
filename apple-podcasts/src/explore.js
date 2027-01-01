load('config.js');
function execute(){let d=fetchJson(API+"/search?term=podcast&media=podcast&limit=20&country=US");
 if(!d)return Response.error("Không tải được Apple Podcasts");
 return Response.success([{id:"top",type:"grid",title:"Podcasts",items:showItems(d.results||[])},
  {id:"more",type:"grid",title:"Tất cả",script:"search.js",input:"history"}]);}
