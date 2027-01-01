load('config.js');
function execute(url){url=normalizeUrl(url);let response=fetch(url);
 if(!response.ok)return Response.error("HTTP "+response.status);
 let doc=response.html();
 let title=doc.select("h1").first().text()||doc.select("meta[property='og:title']").attr("content");
 let selectors=["article","[itemprop='articleBody']",".article-body",".article__body",".story-body",".detail-content",".singular-content",".fck_detail",".knc-content",".content-detail",".main-content"];
 let content="";
 for(let i=0;i<selectors.length;i++){let el=doc.select(selectors[i]).first();if(el.text().length>500){content=el.html();break;}}
 if(!content){let paras=[];doc.select("p").forEach(function(p){if(p.text().length>40)paras.push("<p>"+p.html()+"</p>");});content=paras.join("");}
 if(stripTags(content).length<200)return Response.error("Không lấy được nội dung bài viết");
 return Response.success({name:title,cover:absUrl(doc.select("meta[property='og:image']").attr("content")),
  source_name:"VnExpress International",time:doc.select("meta[property='article:published_time']").attr("content"),
  tags:doc.select("a[href*='/tag/']").map(function(a){return a.text();}),
  content:cleanHtml(content),content_format:"html"});}
