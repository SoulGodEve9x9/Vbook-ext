load('config.js');
function execute(query,page){query=query||"/all";let n=parseInt(page)||1;let list=episodes();
 if(query.charAt(0)!=="/"){let q=query.toLowerCase();let f=[];
  for(let i=0;i<list.length;i++)if((list[i].name+" "+list[i].description).toLowerCase().indexOf(q)!==-1)f.push(list[i]);list=f;}
 let items=episodeItems(list);let per=20;
 return Response.success(items.slice((n-1)*per,n*per),items.length>n*per?String(n+1):"");}
