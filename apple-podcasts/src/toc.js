load('config.js');
function execute(url){let r=lookup(showId(url));if(!r||!r.feedUrl)return Response.error("Không có feed");
 let text=fetchText(r.feedUrl);if(!text)return Response.error("Không tải được feed");
 let eps=parseFeed(text,100);let tracks=[];
 for(let i=0;i<eps.length;i++)if(eps[i].audio)tracks.push({name:eps[i].name,url:eps[i].audio,description:eps[i].time});
 if(!tracks.length)return Response.error("Không có tập nào");
 return Response.success(tracks);}
