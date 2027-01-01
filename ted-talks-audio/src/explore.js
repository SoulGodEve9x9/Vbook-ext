load('config.js');
function execute(){let list=episodes();if(!list.length)return Response.error("Không tải được podcast");
 return Response.success([{id:"latest",type:"grid",title:"Tập mới nhất",items:episodeItems(list).slice(0,20)},
  {id:"more",type:"grid",title:"Tất cả",script:"search.js",input:"/all"}]);}
