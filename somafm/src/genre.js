load('config.js');
function execute(){let list=channels();let seen={};let out=[{title:"Tất cả",input:"/all",script:"search.js"}];
 for(let i=0;i<list.length;i++){let g=list[i].genre;if(g&&!seen[g]){seen[g]=1;out.push({title:g,input:"genre:"+g,script:"search.js"});}}
 return Response.success(out);}
