let BASE_URL="https://www.channelnewsasia.com";
try{if(DOMAIN)BASE_URL=DOMAIN.replace(/\/+$/,"");}catch(error){}
let HOME_FEED="https://www.channelnewsasia.com/api/v1/rss-outbound-feed?_format=xml&category=6311";
let GENRES=[{"title": "World", "input": "https://www.channelnewsasia.com/api/v1/rss-outbound-feed?_format=xml&category=6311"}, {"title": "Latest", "input": "https://www.channelnewsasia.com/api/v1/rss-outbound-feed?_format=xml&category=10416"}];
function feedItems(u){let t=fetchText(u);return t?parseFeed(t,0):null;}

function decodeEntities(s){if(!s)return "";return String(s).replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,"$1").replace(/&amp;/g,"&").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&#0?39;|&apos;/g,"'").replace(/&nbsp;/g," ").replace(/&#(\d+);/g,function(m,n){return String.fromCharCode(parseInt(n));});}
function stripTags(s){return decodeEntities(String(s||"").replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,"$1").replace(/<[^>]+>/g," ")).replace(/\s+/g," ").trim();}
function absUrl(u){if(!u)return "";u=decodeEntities(String(u).trim());if(u.indexOf("//")===0)return "https:"+u;if(u.charAt(0)==="/")return BASE_URL+u;return u;}
function cleanHtml(h){return String(h||"").replace(/<script[\s\S]*?<\/script>/gi,"").replace(/<style[\s\S]*?<\/style>/gi,"").replace(/<iframe[\s\S]*?<\/iframe>/gi,"");}
function fetchText(url){let r=fetch(url);if(!r.ok)return null;return r.text();}
function fetchJson(url){let r=fetch(url);if(!r.ok)return null;try{return r.json();}catch(e){return null;}}
function normalizeUrl(url){if(!url)return BASE_URL;if(url.indexOf("//")===0)url="https:"+url;if(url.charAt(0)==="/")return BASE_URL+url;return url.replace(/^https?:\/\/(?:www\.)?[^\/\?#]+/i,BASE_URL);}
function tagVal(xml,name){let m=xml.match(new RegExp("<"+name+"(?:\\s[^>]*)?>([\\s\\S]*?)</"+name+">","i"));return m?decodeEntities(m[1].trim()):"";}
function parseFeed(text,limit){
 let items=[];let parts=String(text||"").split(/<(?:item|entry)[\s>]/i);
 for(let i=1;i<parts.length;i++){
  if(limit&&items.length>=limit)break;
  let chunk=parts[i].split(/<\/(?:item|entry)>/i)[0];
  let title=stripTags(tagVal(chunk,"title"));let link=stripTags(tagVal(chunk,"link"));
  if(link.indexOf("http")!==0){let lm=chunk.match(/<link[^>]+href=["']([^"']+)["']/i);link=lm?decodeEntities(lm[1]):"";}
  let enc=chunk.match(/<enclosure[^>]+url=["']([^"']+)["']/i);
  let img=chunk.match(/<(?:media:content|media:thumbnail|itunes:image)[^>]+(?:url|href)=["']([^"']+)["']/i)||chunk.match(/<img[^>]+src=["']([^"']+)["']/i);
  let desc=tagVal(chunk,"description")||tagVal(chunk,"summary");
  if(!title||(link.indexOf("http")!==0&&!enc))continue;
  items.push({name:title,link:link,cover:img?absUrl(img[1]):"",description:stripTags(desc).substring(0,300),
   time:tagVal(chunk,"pubDate")||tagVal(chunk,"published"),audio:enc?decodeEntities(enc[1]):""});
 }
 return items;
}
