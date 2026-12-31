const $ = s => document.querySelector(s)
const lines = s => s.split(/[,\n]/).map(x=>x.trim()).filter(Boolean)
const team = [
 ['Creator','#528aff','Draft a headline','Enter a topic','Growing herbs indoors',s=>['A beginner’s guide to '+s,'Five things I learned about '+s,'How to get started with '+s].join('\n')],
 ['Researcher','#b6f943','Find frequent words','Paste notes to analyze','Solar panels convert sunlight into energy. Solar energy can power homes.',s=>{
   const counts=new Map()
   for(const w of s.toLowerCase().match(/\p{L}{3,}/gu)||[]) counts.set(w,(counts.get(w)||0)+1)
   return [...counts].sort((a,b)=>b[1]-a[1]).slice(0,10).map(([w,n])=>w+' × '+n).join('\n')||'No words of three or more letters found.'
 }],
 ['Grok','#8888bc','Calculate a total','Enter numbers separated by commas or new lines','12.50, 8, 4.99',s=>{
   const a=lines(s).map(Number), sum=a.reduce((x,y)=>x+y,0)
   if(!a.length||!Number.isFinite(sum)) throw Error('Enter valid numbers.')
   return 'Total: '+Number(sum.toPrecision(14))+'\nAverage: '+Number((sum/a.length).toPrecision(14))
 }],
 ['Planner','#ffcb35','Build a checklist','List tasks separated by commas or new lines','Book venue, Invite friends, Order snacks',s=>lines(s).map(x=>'☐  '+x).join('\n')],
 ['Helper','#ff62bc','Sort and remove duplicates','Enter a list separated by commas or new lines','Pear, Apple, Mango, Pear',s=>[...new Set(lines(s))].sort((a,b)=>a.localeCompare(b)).join('\n')],
 ['Nubo','#ffffff','Clean up text','Paste text with extra spaces or blank lines','  Small   steps   add up.\n\n\n Keep   going!',s=>s.replace(/[ \t]+/g,' ').replace(/ *\n+ */g,'\n')]
]
const shapes=[
 'M27 62 Q20 27 57 32 Q81 11 102 37 Q135 37 131 68 Q155 95 124 111 Q119 145 80 130 Q43 147 37 116 Q1 105 27 62',
 'M18 92 Q19 62 37 51 C25 14 71 10 71 42 L89 42 C89 9 135 14 123 51 Q145 73 141 99 C133 149 17 149 18 92',
 '', 'M22 100 L61 34 Q80 3 100 35 L139 104 Q158 142 81 133 Q-1 143 22 100',
 'M80 48 C43 0 -14 52 31 99 Q80 171 129 99 C174 52 117 0 80 48',
 'M28 70 Q14 38 51 35 Q70 5 94 29 Q139 19 135 66 Q164 98 128 114 Q113 150 79 131 Q42 151 32 118 Q-2 104 28 70'
]
function avatar(i,color){
 const ring='<ellipse cx="80" cy="82" rx="77" ry="21" transform="rotate(-14 80 82)" fill="none" stroke="white" stroke-width="6" style="filter:drop-shadow(0 0 4px #aaaaff)"/>'
 const black='url(#black'+i+')'
 const eyes=[56,104].map(x=>`<ellipse cx="${x}" cy="${i===1?40:78}" rx="${i===1?12:6}" ry="12" fill="${i===2?'white':black}" stroke="${i===1?'white':'none'}" stroke-width="3"/>`).join('')
 return `<svg viewBox="0 0 160 150" aria-hidden="true">
 <defs><radialGradient id="body${i}" cx=".4" cy=".19" r=".85"><stop stop-color="white"/><stop offset=".25" stop-color="${color}"/><stop offset=".69" stop-color="${color}"/><stop offset=".96" stop-color="${color}" stop-opacity=".38"/><stop offset="1" stop-color="${color}"/></radialGradient>
 <linearGradient id="black${i}" x2=".25" y2="1"><stop stop-color="#88899e"/><stop offset=".4" stop-color="#191928"/><stop offset="1" stop-color="#03030a"/></linearGradient>
 <clipPath id="front${i}"><rect y="82" width="160" height="60" transform="rotate(-14 80 82)"/></clipPath></defs>
 ${i===2?ring+'<circle cx="80" cy="82" r="58" fill="'+black+'" stroke="#cfceff" stroke-width="2"/>':`<path d="${shapes[i]}" fill="#090819"/><path d="${shapes[i]}" fill="url(#body${i})" stroke="${color}"/>`}
 ${i===0?`<g transform="rotate(-23 60 35)" fill="${black}"><circle cx="59" cy="12" r="7"/><ellipse cx="60" cy="32" rx="46" ry="19"/></g>`:''}
 ${[1,3].includes(i)?[55,105].map(x=>`<ellipse cx="${x}" cy="131" rx="17" ry="10" fill="${black}"/>`).join(''):''}
 <g class="eyes" style="${i===2?'filter:drop-shadow(0 0 6px #aaf)':''}">${eyes}</g>
 ${[3,4].includes(i)?`<g stroke="#11111b" stroke-width="4" fill="${i===4?black:'none'}"><circle cx="56" cy="78" r="19"/><circle cx="104" cy="78" r="19"/><path d="M75 77 Q80 72 85 77"/></g>`:''}
 ${i===2?'<g clip-path="url(#front2)">'+ring+'</g>':'<path d="M74 95 Q80 101 86 95" stroke="#161321" stroke-width="2.5" fill="none" stroke-linecap="round"/>'}
 </svg>`
}
let active=3, historyItems=[]
try{historyItems=JSON.parse(localStorage.orbTasks||'[]')}catch{}
const input=$('textarea'), drafts=team.map(()=>'')
const buttons=team.map(([name,color],i)=>{
 const b=document.createElement('button')
 b.style.setProperty('--color',color)
 b.style.setProperty('--delay',-i*.73+'s')
 b.innerHTML=avatar(i,color)+'<span>'+name+'</span>'
 b.onclick=()=>select(i)
 $('nav').append(b)
 return b
})
function select(i){
 drafts[active]=input.value
 active=i
 buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 $('#title').textContent=team[i][0]+' · '+team[i][2]
 input.placeholder=team[i][3]
 input.value=drafts[i]
 $('#status').textContent='● Ready'
 $('#result').hidden=true
}
select(active)
$('#example').onclick=()=>{input.value=team[active][4];input.focus()}
$('form').onsubmit=async e=>{
 e.preventDefault()
 const s=input.value.trim(), b=buttons[active], [name,,task,,,run]=team[active]
 let output
 try{output=s&&run(s);if(!output) throw Error('Add some text first.')}
 catch(err){$('#status').textContent=err.message;$('#result').hidden=true;return}
 const controls=[...document.querySelectorAll('nav button,form button,textarea')]
 controls.forEach(x=>x.disabled=true)
 b.classList.add('busy')
 $('#status').textContent='Working…'
 $('#result').hidden=true
 await new Promise(resolve=>setTimeout(resolve,750))
 controls.forEach(x=>x.disabled=false)
 b.classList.remove('busy')
 $('#status').textContent='✓ Complete'
 $('pre').textContent=output
 $('#copy').textContent='Copy result'
 $('#result').hidden=false
 historyItems.unshift({name,task,output})
 historyItems=historyItems.slice(0,30)
 try{localStorage.orbTasks=JSON.stringify(historyItems)}catch{$('#status').textContent='Done · Unsaved'}
}
$('#copy').onclick=async()=>{
 try{await navigator.clipboard.writeText($('pre').textContent);$('#copy').textContent='Copied'}
 catch{$('#copy').textContent='Select text to copy'}
}
function renderHistory(){
 $('#records').textContent=historyItems.length?'':'No completed tasks yet.'
 for(const item of historyItems){
  const a=document.createElement('article'),p=document.createElement('pre')
  a.textContent=item.name+' · '+item.task
  p.textContent=item.output
  a.append(p)
  $('#records').append(a)
 }
}
$('#historyBtn').onclick=()=>{renderHistory();$('dialog').showModal()}
$('#closeBtn').onclick=()=>$('dialog').close()
$('#clear').onclick=()=>{if(confirm('Delete all saved results?')){historyItems=[];renderHistory();localStorage.removeItem('orbTasks')}}
