load('config.js');
function execute(url){let c=findChannel(channelId(url));if(!c)return Response.error("Không tải được kênh");
 return Response.success({name:c.title,author:c.dj||"",cover:c.xlimage||c.largeimage||"",
  description:c.description||"",url:BASE_URL+"/"+c.id+"/",type:"audio",format:"album",ongoing:true,
  genres:c.genre?[{title:c.genre,input:"genre:"+c.genre,script:"search.js"}]:[]});}
