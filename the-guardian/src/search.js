load('config.js');
function execute(query,page){query=query||"";let n=parseInt(page)||1;let items;
 if(query.indexOf("http")===0||query===""){items=feedItems(query||HOME_FEED);}
 else{let all=feedItems(HOME_FEED);if(!all)return Response.error("Không tải được RSS");let q=query.toLowerCase();items=[];
  for(let i=0;i<all.length;i++)if((all[i].name+" "+all[i].description).toLowerCase().indexOf(q)!==-1)items.push(all[i]);}
 if(!items)return Response.error("Không tải được RSS");
 let per=20;return Response.success(items.slice((n-1)*per,n*per),items.length>n*per?String(n+1):"");}
