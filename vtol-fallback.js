(function(){
  const stage=document.getElementById('vtol3dStage');
  if(!stage)return;
  const loading=document.getElementById('modelLoading');
  function createFallback(reason){
    if(stage.dataset.ready==='true'||stage.querySelector('.css-vtol-fallback'))return;
    const root=document.createElement('div');root.className='css-vtol-fallback';
    root.innerHTML='<div class="fallback-ground"></div>'+[1,2,3,4,5].map(id=>`<div class="css-aircraft" data-css-uav="${id}"><div class="aircraft-shadow"></div><div class="x8-wing"><i></i></div><div class="aircraft-body"></div><div class="motor-boom left"></div><div class="motor-boom right"></div><span class="css-rotor r1"></span><span class="css-rotor r2"></span><span class="css-rotor r3"></span><span class="css-rotor r4"></span><span class="puller"></span><b>UAV-0${id}</b></div>`).join('');
    stage.appendChild(root);if(loading){loading.textContent='已启用兼容三维模型 · '+reason;setTimeout(()=>loading.style.display='none',2500)}
    const timer=setInterval(()=>{if(stage.dataset.ready==='true'){root.remove();clearInterval(timer);return}const state=window.wingOps3DState?.();if(!state)return;root.style.display=state.view==='3d'?'block':'none';root.querySelectorAll('.css-aircraft').forEach((el,i)=>{const d=state.drones[i];if(!d)return;const x=8+d.x*.84,y=72-d.alt*.22+(d.y-50)*.18;el.style.left=x+'%';el.style.top=clamp(y,10,82)+'%';el.style.transform=`translate(-50%,-50%) rotateX(58deg) rotateZ(${d.heading}deg) scale(${.72+Math.min(d.alt,120)/500})`;el.classList.toggle('fw',d.vehicleMode==='FW');el.classList.toggle('offline',!d.online)})},100)
  }
  function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
  window.addEventListener('error',e=>{if(String(e.filename||'').includes('vtol3d')||String(e.message||'').includes('WebGL'))createFallback('WebGL/模型加载受限')});
  window.addEventListener('unhandledrejection',()=>createFallback('精细网格解析失败'));
  setTimeout(()=>{if(stage.dataset.ready!=='true')createFallback(stage.dataset.renderer==='webgl'?'官方网格加载超时':'当前浏览器未启用 WebGL')},4500);
})();
