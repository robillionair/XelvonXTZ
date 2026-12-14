import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import vm from 'node:vm';
for(const path of ['index.html','about/index.html','about.html','anansi/index.html'])test(path+' exposes all destinations and valid scripts',()=>{
 const html=read('public/'+path,'utf8');
 const block=html.match(/<aside class="studio-index".*?<\/aside>/s)[0];
 for(const link of JSON.parse(read('tests/destinations.json')))assert.ok(block.includes('href="'+link+'"'));
 for(const [,js] of html.matchAll(/<script(?![^>]*type=)[^>]*>([\s\S]*?)<\/script>/g))new vm.Script(js);
});
test('the studio keeps native cursors and the scroll-controlled footer',()=>{
 const home=read('public/index.html','utf8');
 assert.doesNotMatch(home,/gold-cursor|initGoldCursorFollower|cursor:\s*url/);
 assert.match(home,/video.currentTime = targetTime/);
 assert.match(home,/monolith-cracks-video/);
});
