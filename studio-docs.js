'use strict';
const form=document.querySelector('.doc-search'),input=form.querySelector('input'),status=document.getElementById('guide-status');
const sections=[...document.querySelectorAll('.doc-section')].map(region=>({region,cards:[...region.querySelectorAll('.doc-card')].map(node=>({node,text:node.textContent.toLowerCase()}))}));
function filter(){const terms=input.value.toLowerCase().trim().split(/\s+/).filter(Boolean);let count=0;for(const {region,cards} of sections){let matches=0;for(const {node,text} of cards){const show=terms.every(term=>text.includes(term));node.hidden=!show;if(show)matches++}region.hidden=!matches;count+=matches}status.textContent=count?count+' '+(count===1?'guide':'guides'):'No matching guides. Try a shorter term.'}
function followAnchor(){const id=location.hash.slice(1);if(!id)return;const item=document.getElementById(id);if(item&&(item.hidden||item.closest('[hidden]'))){input.value='';filter();item.scrollIntoView()}}
input.addEventListener('input',filter);form.addEventListener('submit',e=>e.preventDefault());form.addEventListener('reset',()=>requestAnimationFrame(filter));window.addEventListener('hashchange',followAnchor);
form.hidden=false;filter();
