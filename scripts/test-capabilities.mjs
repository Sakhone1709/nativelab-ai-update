import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
for(const locale of ['en','lo','th','zh-CN','vi']){
 const catalog=JSON.parse(fs.readFileSync(`messages/${locale}.json`,'utf8'));
 const copy=catalog.CapabilitiesExperience;
 assert.equal(copy.deliverables.length,6);assert.equal(copy.outputs.length,3);
 for(const value of Object.values(copy))assert(typeof value==='string'?value.trim().length>0:Array.isArray(value));
 const html=fs.readFileSync(`.next/server/app/${locale}/capabilities.html`,'utf8');
 assert.equal((html.match(/class="cap-moved-service /g)||[]).length,6);
 const home=fs.readFileSync(`.next/server/app/${locale}.html`,'utf8');
 assert.equal((home.match(/id="why-native-ai"/g)||[]).length,1);
 assert(home.indexOf('id="why-native-ai"')<home.indexOf('id="sectors"'));
 assert(!home.includes('id="capabilities"'));
 assert(!html.includes('class="cap-deliverable"'));
 assert.equal((html.match(/class="cap-step"/g)||[]).length,3);
 assert(html.includes('href="#core-services"'));assert(html.includes('id="core-services"'));
 assert(!html.includes('intelligence-scene'));assert(!html.includes('MISSING_MESSAGE'));
 assert(!html.includes('opacity:0'));assert(!html.includes('visibility:hidden'));
}
// Exercise the actual enhancement with a reduced-motion environment.
const source=fs.readFileSync('src/components/capabilities-motion.tsx','utf8');
let effect,animations=0,observations=0;const elements=[{style:{setProperty(){}}}];
const properties={};const root={querySelectorAll:()=>elements,querySelector:()=>null,style:{setProperty:(k,v)=>properties[k]=v}};
const sandbox={exports:{},require:name=>name==='react'?{useEffect:fn=>effect=fn}:name==='framer-motion'?{useAnimate:()=>[{current:root},()=>{animations++;return {stop(){}}}]}:{jsx:()=>null},matchMedia:()=>({matches:true,addEventListener(){},removeEventListener(){}}),addEventListener(){},removeEventListener(){},document:{hidden:false,addEventListener(){},removeEventListener(){}},cancelAnimationFrame(){},IntersectionObserver:class{constructor(){observations++}},requestAnimationFrame(){throw new Error('Reduced motion must not schedule scroll animation');}};
vm.runInNewContext(ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2020}}).outputText,sandbox);
sandbox.exports.CapabilitiesMotion({children:null});const cleanup=effect();
assert.equal(animations,0);assert.equal(observations,0);assert.equal(elements[0].style.opacity,'1');assert.equal(elements[0].style.transform,'none');assert.equal(properties['--cap-line-progress'],'1');cleanup();
console.log('PASS: 5 localized static routes, 6 services, 3 delivery steps, working services anchor, visible server content without JS, reduced-motion static content/no animated observer.');
