const test=require("node:test");
const assert=require("node:assert/strict");
const {createWebsiteVideoSource}=require("../lib/websiteVideo.cjs");

test("rejects unsafe, malformed, and credential-bearing URLs",()=>{
 for(const value of ["javascript:alert(1)","data:text/html,hello","file:///etc/passwd","//example.com/video.mp4","not a URL","https://user:password@example.com/video.mp4",""]){
  assert.equal(createWebsiteVideoSource(value),null,value);
 }
});

test("classifies browser-playable direct video formats",()=>{
 assert.deepEqual(createWebsiteVideoSource("https://media.example/video.mp4?token=abc"),{
  type:"website",adapter:"direct",url:"https://media.example/video.mp4?token=abc",mime:"video/mp4",hls:false
 });
 assert.equal(createWebsiteVideoSource("https://media.example/video.webm").mime,"video/webm");
 assert.equal(createWebsiteVideoSource("https://media.example/live.m3u8").hls,true);
});

test("keeps YouTube URLs on the official synchronized player adapter",()=>{
 assert.deepEqual(createWebsiteVideoSource("https://youtu.be/abcdefghijk", "abcdefghijk"),{
  type:"website",adapter:"youtube",id:"abcdefghijk",url:"https://youtu.be/abcdefghijk"
 });
 assert.equal(createWebsiteVideoSource("https://example.com/video", "invalid").adapter,"embed");
});

test("classifies other HTTP(S) pages as unsynchronized embeds",()=>{
 const source=createWebsiteVideoSource("https://yupflix.org/t/fd619d72d35f27ff3e86");
 assert.equal(source.adapter,"embed");
 assert.equal(source.url,"https://yupflix.org/t/fd619d72d35f27ff3e86");
});
