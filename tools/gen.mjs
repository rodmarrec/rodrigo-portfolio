// Builds public/cvdata.js from the map's own stop data, so the CV, case files and map never drift apart.
import fs from 'node:fs';
const src=fs.readFileSync('/home/claude/cv/career-map/index.html','utf8');
const grab=(start,end)=>{const i=src.indexOf(start);const j=src.indexOf(end,i);return src.slice(i+start.length,j)};
const THREADS=eval(grab('const THREADS=',';\nconst N='));
const N=eval(grab('const N=',';\nconst NEXT'));
const META={
 uh:{type:'Education',org:'University of Houston',start:'2008-08',end:'2014-05',tools:[],metric:'BArch'},
 arch:{type:'Role',org:'dsk architects · Patrick Berrios Designs',start:'2014-07',end:'2018-07',tools:['Revit','Illustrator','InDesign'],metric:'27+ custom homes'},
 wework:{type:'Role',org:'WeWork',start:'2018-07',end:'2020-06',tools:['Airtable'],metric:'$100M across 8 builds'},
 bootcamp:{type:'Education',org:'General Assembly',start:'2020-09',end:'2020-11',tools:['JavaScript','SQL'],metric:'500+ hours'},
 netflix:{type:'Role',org:'Netflix',start:'2021-01',end:'2022-07',tools:['Airtable','Miro'],metric:'Onboarding 12 hrs → 1 hr',case:'netflix'},
 people:{type:'Role',org:'People Inc.',start:'2022-08',end:'2024-11',tools:['Airtable','JavaScript','APIs'],metric:'60% less manual work',case:'people'},
 apple:{type:'Role',org:'Apple',start:'2024-12',end:'2026-04',tools:['Airtable','JavaScript','Miro','Claude'],metric:'50% more adoption',case:'apple'},
 now:{type:'Role',org:'Spark',start:'2026-05',end:'2026-12',tools:['Airtable','Claude','MCP','JavaScript'],metric:'140-rule validation in under 45 days'},
 pub:{type:'Creative',org:'IJIA+SD, Vol. V',start:'2018-10',end:'2018-10',tools:[],metric:'Published essay'},
 art:{type:'Creative',org:'Walt Disney Family Museum',start:'2020-06',end:'2021-04',tools:['Illustrator'],metric:'2 exhibitions'},
 hero:{type:'Side build',org:'Personal',start:'2025-06',end:'2025-06',tools:['Airtable','Vercel','Claude']},
 specimen:{type:'Side build',org:'Personal',start:'2026-04',end:'2026-04',tools:['Airtable','Claude'],metric:'493 story paths'},
 registry:{type:'Side build',org:'Personal',start:'2026-05',end:'2026-05',tools:['Airtable','Custom elements'],metric:'4 versions'},
 pw:{type:'Side build',org:'Personal',start:'2026-10',end:'2026-10',tools:['Supabase','Vercel','Claude'],metric:'12 managers using it'},
 etsy:{type:'Creative',org:'Etsy shop',start:'2026-11',end:'2026-11',tools:['Illustrator']},
 agent:{type:'Side build',org:'Personal',start:'2026-11',end:'2026-11',tools:['Claude','MCP']},
 books:{type:'Side build',org:'Personal',start:'2026-12',end:'2026-12',tools:['Airtable','Vercel','Claude']},
 site:{type:'Side build',org:'Personal',start:'2026-12',end:'2026-12',tools:['Claude','Rough.js','Vercel'],case:'map'},
 capsule:{type:'Side build',org:'Personal',start:'2026-12',end:'2026-12',tools:['Claude','Vercel','Procreate']},
};
const parse=story=>{const parts=String(story||'').split('\n\n');const summary=parts.shift()||'';const body=[];
  parts.join('\n').split('\n').forEach(l=>{l=l.trim();if(!l)return;if(l.startsWith('• '))body.push({b:l.slice(2)});else body.push({h:l})});return {summary,body}};
const records=N.filter(n=>META[n.id]).map(n=>{const m=META[n.id],p=parse(n.story);
  return {id:n.id,name:n.id==='arch'?'Architectural Designer':n.name,title:n.role,when:n.when,loc:n.loc||'',skills:n.t||[],links:(n.links||[]).map(l=>({label:l[0],url:l[1],note:l[2]||''})),stats:n.stats||[],...m,...p}});
records.push(
 {id:'cert-builder',name:'Airtable Builder',type:'Certification',org:'Airtable',title:'Certification (since expired)',when:'May 2024',start:'2024-05',end:'2024-05',skills:['air'],tools:['Airtable'],summary:'',body:[],links:[],stats:[]},
 {id:'cert-admin',name:'Airtable Admin',type:'Certification',org:'Airtable',title:'Certification',when:'Nov 2024',start:'2024-11',end:'2024-11',skills:['air','sys'],tools:['Airtable'],summary:'',body:[],links:[],stats:[]},
 {id:'cert-ai',name:'Airtable AI-First Foundations',type:'Certification',org:'Airtable',title:'Certification',when:'Feb 2026',start:'2026-02',end:'2026-02',skills:['air','ai'],tools:['Airtable'],summary:'',body:[],links:[],stats:[]});
const data={threads:THREADS.map(t=>({id:t.id,name:t.name,c:t.c})),records};
fs.writeFileSync('/home/claude/rodrigo-portfolio/public/cvdata.js','// Generated from the career map stops. Do not edit by hand.\nwindow.CVDATA='+JSON.stringify(data)+';\n');
console.log(records.length,'records');
