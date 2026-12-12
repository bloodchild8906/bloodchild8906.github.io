
'use strict';
const form=document.querySelector('.book-search'),query=document.getElementById('guide-query'),results=document.querySelector('.book-results'),landing=document.querySelector('.book-landing'),manual=document.querySelector('.book-manual'),trail=document.querySelector('.book-breadcrumb'),pager=document.querySelector('.book-pagination'),topicMenu=document.querySelector('.book-topics');
const outline=document.querySelector('.book-outline');
const groups=[...manual.querySelectorAll('.doc-section')].map(node=>({node,id:node.id,title:node.querySelector('h2').textContent,cards:[]}));
const all=groups.flatMap(group=>group.cards=[...group.node.querySelectorAll('.doc-card')].map(node=>({
 node,group,id:node.id,title:node.querySelector('h3').textContent,
 refs:node.querySelector('.doc-codes').textContent.replace(/^Feature references: |^Guide: /,'').toLowerCase().trim().split(/\s+/),
 text:(group.title+' '+node.textContent).toLowerCase()
})));
for(const count of document.querySelectorAll('[data-topic-count]')){
 const size=groups.find(group=>group.id===count.dataset.topicCount)?.cards.length;
 if(size){count.textContent=size+(size===1?' guide':' guides');count.hidden=false;}
}
const byID=new Map(all.flatMap(card=>[...new Set([card.id,...card.refs])].map(id=>[id,card])));
const link=(title,hash)=>{const a=document.createElement('a');a.textContent=title;a.href='#'+hash;return a};
const small=text=>{const s=document.createElement('small');s.textContent=text;return s};
function list(selector,title){
 const header=document.createElement('h2');header.textContent=title;results.replaceChildren(header);
 if(!selector.length){const p=document.createElement('p');p.textContent='No matching guides. Try a shorter term, a feature ID, or a topic such as cards or export.';results.append(p);return;}
 const ul=document.createElement('ul');ul.className='book-list';
 for(const card of selector){const li=document.createElement('li'),a=link(card.title,card.id);a.append(small(card.group.title+' · '+card.refs.map(s=>s.toUpperCase()).join(' ')));li.append(a);ul.append(li);}
 results.append(ul);
}
function render(move=false){
 const hash=location.hash.slice(1).toLowerCase(), value=query.value.trim().toLowerCase(), words=value.split(/\s+/).filter(Boolean), guide=byID.get(hash), group=groups.find(g=>g.id===hash);
 const showGuide=!words.length&&Boolean(guide), showTopic=!words.length&&!guide&&Boolean(group);
 landing.hidden=Boolean(words.length||showGuide||showTopic);
 manual.hidden=!showGuide;
 trail.hidden=!showGuide;
 results.hidden=!words.length&&!showTopic;
 pager.hidden=!showGuide;
 for(const g of groups){g.node.hidden=!showGuide||g!==guide.group;for(const c of g.cards)c.node.hidden=!showGuide||c!==guide;}
 for(const a of topicMenu.querySelectorAll('nav a')){if(a.hash==='#'+(guide?.group.id||group?.id))a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');}
 if(words.length){const found=all.filter(c=>words.every(w=>c.text.includes(w)));list(found,found.length+' '+(found.length===1?'guide':'guides')+' found');}
 else if(showTopic)list(group.cards,group.title);
 if(outline){
  const headings=showGuide?[...guide.node.querySelectorAll('h4')]:[];
  outline.hidden=!headings.length;
  const title=document.createElement('strong');title.textContent='On this page';
  outline.replaceChildren(title);
  for(const [i,h] of headings.entries()){
   if(!h.id)h.id=guide.id+'-section-'+(i+1);
   const jump=link(h.textContent,h.id);
   jump.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault(); h.tabIndex=-1; h.focus({preventScroll:true}); h.scrollIntoView({block:'start'});
   });
   outline.append(jump);
  }
 }
 if(showGuide){const a=trail.querySelector('[data-guide-topic]');a.href='#'+guide.group.id;a.textContent=guide.group.title;
  pager.replaceChildren();const i=all.indexOf(guide);
  if(i>0)pager.append(link('← '+all[i-1].title,all[i-1].id));if(i<all.length-1)pager.append(link(all[i+1].title+' →',all[i+1].id));
 }
 if(move&&!words.length){const heading=showGuide?guide.node.querySelector('h3'):showTopic?results.querySelector('h2'):landing.querySelector('h1');heading.setAttribute('tabindex','-1');heading.focus({preventScroll:true});window.scrollTo(0,0);}
}
form.hidden=false;form.addEventListener('submit',e=>{e.preventDefault();if(query.value.trim())results.querySelector('a')?.click()});form.addEventListener('reset',e=>{e.preventDefault();query.value='';render();query.focus()});query.addEventListener('input',()=>render());
window.addEventListener('hashchange',()=>{query.value='';render(true);if(matchMedia('(max-width:760px)').matches)topicMenu.open=false});
results.addEventListener('click',e=>{const a=e.target.closest('a');if(a?.hash===location.hash){query.value='';render(true)}});
document.addEventListener('keydown',e=>{if(e.key==='/'&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.target.matches('input,textarea,select,[contenteditable]')){e.preventDefault();query.focus();}else if(e.key==='Escape'&&(document.activeElement===query||results.contains(document.activeElement))&&query.value){query.value='';render();query.focus();}});
if(matchMedia('(max-width:760px)').matches)topicMenu.open=false;

document.addEventListener('keydown',e=>{
 if(e.key!=='ArrowDown'&&e.key!=='ArrowUp'||results.hidden||e.ctrlKey||e.metaKey||e.altKey)return;
 const choices=[...results.querySelectorAll('a')],i=choices.indexOf(e.target);
 if(!choices.length||i<0&&e.target!==query)return;
 if(e.target===query&&e.key==='ArrowUp')return;
 e.preventDefault();
 if(i===0&&e.key==='ArrowUp')query.focus();
 else choices[Math.min(choices.length-1,i+(e.key==='ArrowDown'?1:-1))].focus();
});
const media=matchMedia('(max-width:760px)');
media.addEventListener('change',()=>{topicMenu.open=!media.matches});
render(false);
