'use strict';
const modal=document.querySelector('#film'), button=document.querySelector('.film-button');
if(modal && button){
 const vid=modal.querySelector('video'), fallback=modal.querySelector('.film-fallback');
 button.addEventListener('click',()=>{modal.showModal();vid.play().catch(()=>{});});
 modal.addEventListener('close',()=>{vid.pause();button.focus();});
 modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();}});
 vid.addEventListener('error',()=>{fallback.hidden=false;},true);
}