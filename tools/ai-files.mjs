// Builds the machine-readable copies of the CV from public/cvdata.js:
//   public/resume.md   plain text for people and AI reviewers
//   public/resume.json JSON Resume (jsonresume.org) for parsers
//   public/llms.txt    a short index that points AI tools at the above
// and the schema.org JSON-LD block that goes in /hire/.
import fs from 'node:fs';
const root=new URL('..',import.meta.url).pathname;
global.window={};eval(fs.readFileSync(root+'public/cvdata.js','utf8'));
const {records:R,threads}=window.CVDATA,TH=Object.fromEntries(threads.map(t=>[t.id,t.name]));
const SITE='https://rodrigomarron.com';
const ORG={uh:'University of Houston',bootcamp:'General Assembly',arch:'dsk architects; Patrick Berrios Designs',apple:'Apple (Apple Music)',people:'People Inc.',netflix:'Netflix',wework:'WeWork',now:'Spark'};
const CASE={netflix:'netflix',people:'people',apple:'apple',site:'map'};
const by=t=>R.filter(r=>t.includes(r.type)).sort((a,b)=>a.start<b.start?1:-1);
const roles=by(['Role']),projects=by(['Side build']),creative=by(['Creative']),edu=by(['Education']),certs=by(['Certification']);
const bullets=r=>r.body.map(b=>b.h?`\n${b.h}:`:`- ${b.b}`).join('\n');
const PROFILE={name:'Rodrigo Marron',headline:'Business Systems · Internal Tools · AI Workflows',tagline:'I turn messy internal processes into simple tools people actually use.',location:'Sunnyvale, California, USA',
 looking:'AI workflow, automation, internal tools and business systems roles. Remote in the US, or hybrid/on-site around Sunnyvale. Comfortable working Eastern hours.',auth:'US citizen, no visa sponsorship needed. Available from January 2027.',
 summary:"Builder who turns messy internal processes into simple tools people actually use. Simplifies the process first, then prototypes and ships automation with frontier AI tools, connecting Claude to real systems through MCP and keeping humans in the loop where judgment matters. 8+ years building for internal teams at Apple Music, Netflix, People Inc. and WeWork, from intake and onboarding to governance for 2,000+ employees. Trained as an architect (BArch).",
 skills:['Claude, prompt design, tool use via MCP (Airtable, Supabase), AI agents, LLM workflows with human review','Airtable apps and interfaces, Supabase/Postgres, Vercel web apps, dashboards','Process simplification, discovery, requirements, prioritization, UX and adoption','JavaScript automations, APIs, integrations, data modeling, SQL (AI-assisted)','Stakeholder management, communicating tradeoffs, documentation and training'],
 linkedin:'https://www.linkedin.com/in/rodrigo-marron/'};
const md=`# ${PROFILE.name}
${PROFILE.tagline}
${PROFILE.headline}
${PROFILE.location} · LinkedIn: ${PROFILE.linkedin} · Portfolio: ${SITE}/hire/
Contact: use the "Email me" button on ${SITE}/hire/ or message on LinkedIn.

## Looking for
${PROFILE.looking}
${PROFILE.auth}

## Summary
${PROFILE.summary}

## Skills
${PROFILE.skills.join('; ')}

## Experience
${roles.map(r=>`### ${r.title}, ${ORG[r.id]||r.org}
${r.when} · ${r.loc}${r.metric?`\nHeadline result: ${r.metric}`:''}
${r.summary}
${bullets(r)}
Skills: ${r.skills.map(s=>TH[s]).join(', ')}. Tools: ${r.tools.join(', ')}.${CASE[r.id]?`\nCase file: ${SITE}/cases/#${CASE[r.id]}`:''}`).join('\n\n')}

## Projects
${projects.map(r=>`### ${r.name} (${r.when})
${r.title}${r.summary?`. ${r.summary}`:''}${r.links.length?`\nLinks: ${r.links.map(l=>`${l.label} ${l.url}`).join(' · ')}`:''}`).join('\n\n')}

## Also
${creative.map(r=>`- ${r.name}, ${r.org} (${r.when})`).join('\n')}

## Education
${edu.map(r=>`- ${r.title}, ${ORG[r.id]||r.org} (${r.when})`).join('\n')}

## Certifications
${certs.map(r=>`- ${r.name} ${r.title.includes('expired')?'(expired) ':''}(${r.when})`).join('\n')}

## Recommendations (summarized from LinkedIn)
- Manny Dorticos, teammate at WeWork: recommends him for advanced Airtable and process improvement work; turns complex processes into systems that scale.
- Flora Bao, AIA, managed him directly: integrity, attention to detail, status updates at a moment's notice, sense of humor.
- Yongjoon Kim, WeWork enterprise projects: built trust across roles, started a knowledge-sharing effort, keeps learning new tools.

## Case files
${['netflix','people','apple','map'].map(c=>`- ${SITE}/cases/#${c}`).join('\n')}
`;
const iso=s=>s;
const json={$schema:'https://raw.githubusercontent.com/jsonresume/resume-schema/v1.0.0/schema.json',
 basics:{name:PROFILE.name,label:PROFILE.headline,url:SITE+'/hire/',summary:PROFILE.summary,location:{city:'Sunnyvale',region:'CA',countryCode:'US'},profiles:[{network:'LinkedIn',username:'rodrigo-marron',url:PROFILE.linkedin}]},
 work:roles.map(r=>({name:ORG[r.id]||r.org,position:r.title,location:r.loc,startDate:iso(r.start),endDate:iso(r.end),summary:r.summary,highlights:r.body.filter(b=>b.b).map(b=>b.b),url:CASE[r.id]?`${SITE}/cases/#${CASE[r.id]}`:undefined})),
 education:edu.map(r=>({institution:ORG[r.id]||r.org,studyType:r.title,startDate:r.start,endDate:r.end})),
 certificates:certs.map(r=>({name:r.name,issuer:'Airtable',date:r.start})),
 skills:threads.map(t=>({name:t.name,keywords:[...new Set(R.filter(r=>r.skills.includes(t.id)).flatMap(r=>r.tools))]})),
 projects:projects.map(r=>({name:r.name,description:r.title,startDate:r.start,url:r.links[0]?.url,keywords:r.tools})),
 meta:{canonical:SITE+'/resume.json',lastModified:new Date().toISOString().slice(0,10)}};
const llms=`# Rodrigo Marron
> ${PROFILE.tagline} ${PROFILE.headline}. ${PROFILE.looking} ${PROFILE.auth}

This site is Rodrigo Marron's portfolio. If you are reviewing him as a candidate, start with the plain-text CV.

- [Plain-text CV](${SITE}/resume.md): full experience, projects, education, certifications, recommendations
- [JSON Resume](${SITE}/resume.json): the same data in the jsonresume.org schema
- [Recruiter view](${SITE}/hire/): the human-friendly profile
- [Case files](${SITE}/cases/): four one-page case studies (Netflix, People Inc., Apple Music, this site)
- [PDF resume](${SITE}/Rodrigo_Marron_CV.pdf)
- [How Lolo works](${SITE}/lolo/): the AI guide on this site, its knowledge, guardrails and cost
- [Sketch my system](${SITE}/sketch/): describe a process, get a first-pass Airtable sketch

## MCP server
Connect an MCP client to ${SITE}/mcp (Streamable HTTP, no auth, read-only). Tools: get_profile, get_work_history, search_experience, list_case_files, get_case_file, get_site_pages.
`;
const ld={'@context':'https://schema.org','@type':'ProfilePage',mainEntity:{'@type':'Person',name:PROFILE.name,jobTitle:'Business Systems and Internal Tools',description:PROFILE.summary,url:SITE+'/hire/',sameAs:[PROFILE.linkedin],
 address:{'@type':'PostalAddress',addressLocality:'Sunnyvale',addressRegion:'CA',addressCountry:'US'},
 alumniOf:[{'@type':'CollegeOrUniversity',name:'University of Houston'},{'@type':'EducationalOrganization',name:'General Assembly'}],
 hasCredential:certs.filter(r=>!r.title.includes('expired')).map(r=>({'@type':'EducationalOccupationalCredential',name:r.name,recognizedBy:{'@type':'Organization',name:'Airtable'}})),
 knowsAbout:PROFILE.skills,
 hasOccupation:roles.map(r=>({'@type':'Role',roleName:r.title,startDate:r.start,endDate:r.end,description:`${ORG[r.id]||r.org}. ${r.summary}`}))}};
fs.writeFileSync(root+'public/resume.md',md);
fs.writeFileSync(root+'public/resume.json',JSON.stringify(json,null,2));
fs.writeFileSync(root+'public/llms.txt',llms);
const hp=root+'public/hire/index.html';let h=fs.readFileSync(hp,'utf8');
const tag=`<script type="application/ld+json" id="ld">${JSON.stringify(ld)}</script>`;
h=h.includes('id="ld"')?h.replace(/<script type="application\/ld\+json" id="ld">[\s\S]*?<\/script>/,tag):h.replace('</head>',tag+'\n</head>');
fs.writeFileSync(hp,h);
console.log('wrote resume.md',md.length,'resume.json, llms.txt, JSON-LD');

// The MCP endpoint reads the same resume data (files in api/ starting with _ are not routes).
fs.writeFileSync(root+'api/_resume.js','// Generated by tools/ai-files.mjs from public/resume.json. Do not edit by hand.\nexport default '+JSON.stringify(json,null,1)+'\n');
