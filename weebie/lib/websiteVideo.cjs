const DIRECT_VIDEO_TYPES={
 ".mp4":"video/mp4",
 ".m4v":"video/mp4",
 ".webm":"video/webm",
 ".ogv":"video/ogg",
 ".ogg":"video/ogg",
 ".m3u8":"application/vnd.apple.mpegurl"
};

function createWebsiteVideoSource(value,youtubeId=null){
 if(typeof value!=="string"||!value.trim())return null;
 let parsed;
 try{parsed=new URL(value.trim())}catch{return null}
 if(!["http:","https:"].includes(parsed.protocol)||!parsed.hostname||parsed.username||parsed.password)return null;
 const url=parsed.href;
 if(typeof youtubeId==="string"&&/^[\w-]{11}$/.test(youtubeId))return {type:"website",adapter:"youtube",id:youtubeId,url};
 const extension=parsed.pathname.toLowerCase().match(/\.[a-z0-9]+$/)?.[0];
 const mime=DIRECT_VIDEO_TYPES[extension];
 return mime?{type:"website",adapter:"direct",url,mime,hls:extension===".m3u8"}:{type:"website",adapter:"embed",url};
}

module.exports={createWebsiteVideoSource};
