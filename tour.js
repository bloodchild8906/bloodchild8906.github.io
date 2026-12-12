'use strict';
const tour=document.querySelector('#studio');
const links=[...tour.querySelectorAll('.section-nav a')];
const panels=links.map(a=>document.getElementById(a.hash.slice(1)));
function choose(n){
 panels.forEach((p,i)=>{
  p.hidden=i!==n;
  if(i===n)links[i].setAttribute('aria-current','location');
  else links[i].removeAttribute('aria-current');
 });
}
function sync(scroll){
 const n=links.findIndex(a=>a.hash===location.hash);
 if(n<0)return;
 choose(n);
 if(scroll)tour.scrollIntoView();
}
choose(0);sync(true);
window.addEventListener('hashchange',()=>sync(true));
links.forEach((a,i)=>a.addEventListener('click',e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 e.preventDefault();choose(i);
 if(a.hash!==location.hash)history.pushState(null,'',a.hash);
}));

const showcase=document.querySelector('.hero-showcase');
if(showcase){
 const switcher=showcase.querySelector('.showcase-controls');
 const buttons=[...switcher.querySelectorAll('button')];
 for(const button of buttons)button.addEventListener('click',()=>{
  for(const option of buttons){
   const active=option===button;
   option.setAttribute('aria-pressed',String(active));
   document.getElementById(option.getAttribute('aria-controls')).hidden=!active;
  }
 });
 switcher.hidden=false;
}
