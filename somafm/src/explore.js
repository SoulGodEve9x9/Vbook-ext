load('config.js');
function execute(){let list=channels();if(!list.length)return Response.error("Không tải được SomaFM");
 return Response.success([{id:"channels",type:"grid",title:"Kênh radio",items:channelItems(list).slice(0,20)},
  {id:"more",type:"grid",title:"Tất cả",script:"search.js",input:"/all"}]);}
