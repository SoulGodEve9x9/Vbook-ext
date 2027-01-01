load('config.js');
function execute(url){let c=findChannel(channelId(url));if(!c)return Response.error("Không tải được kênh");
 let pls="";for(let i=0;i<c.playlists.length;i++)if(c.playlists[i].format==="mp3"){pls=c.playlists[i].url;break;}
 return Response.success([{name:c.title+" (live)",url:pls||url}]);}
