load('config.js');
function execute(url){
  var id=storyId(url); if(!id)return Response.error("Bad Inkitt story url");
  var j=apiGet("/2/stories/"+id); if(!j||!j.response)return Response.error("Inkitt detail empty");
  var n=j.response; var genres=[];
  if(n.genres){for(var i=0;i<n.genres.length;i++){var g=n.genres[i];genres.push({title:g.name||g.title||"",input:"genre:"+(g.shortname||""),script:"search.js"});}}
  return Response.success({name:cleanText(n.title||""),author:(n.user&&n.user.name)||"",cover:(n.cover&&n.cover.url)||"",description:n.blurb||n.teaser||"",detail:"Số chương: "+(n.chapters_count||"")+" | "+(n.story_status||"")+"<br>"+(hasAuth()?"Đã gắn tài khoản Inkitt: chương đã mở cho tài khoản sẽ có nội dung đầy đủ.":"Guest: chỉ preview vài chương đầu. Điền email/mật khẩu hoặc secret_token trong cấu hình để đọc chương đã mở."),url:BASE+"/stories/"+id,type:"novel",format:"novel",ongoing:n.story_status!="complete",genres:genres});
}