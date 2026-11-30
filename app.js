'use strict';
(() => {
  const wheel = document.getElementById('wheel');
  const stage = document.getElementById('wheel-stage');
  const spinButton = document.getElementById('spin-button');
  const hubButton = document.getElementById('hub-button');
  const spinLabel = document.getElementById('spin-label');
  const resultValue = document.getElementById('result-value');
  const resultMessage = document.getElementById('result-message');
  const resultTicket = document.getElementById('result-ticket');
  const progress = document.getElementById('progress-fill');
  const soundButton = document.getElementById('sound-button');
  const soundLabel = document.getElementById('sound-label');
  const soundIcon = document.getElementById('sound-icon');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const prizes = ['0.10', '0.25', '0.50', '1', '2', '5', '10', 'REPLAY'];
  const fills = ['rose','dark','cream','dark','sage','dark','lime','dark'];
  const ns = 'http://www.w3.org/2000/svg';
  const svg = (tag, attrs) => {const e=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,v));return e;};
  const defs=svg('defs',{});
  [['dark','#252b25','#131a13'],['rose','#c8a9b5','#a58b9b'],['cream','#e7e1d3','#babdaf'],['sage','#73866c','#425840'],['lime','#ddff8a','#aaca58']].forEach(([id,a,b])=>{
    const g=svg('linearGradient',{id:'sector-'+id,x1:'0',y1:'0',x2:'1',y2:'1'});g.append(svg('stop',{offset:'0','stop-color':a}),svg('stop',{offset:'1','stop-color':b}));defs.appendChild(g);
  });
  const rim=svg('linearGradient',{id:'rim',x1:'0',y1:'0',x2:'1',y2:'1'});
  [['0','#e3e8d2'],['.2','#5a6852'],['.5','#c1ccae'],['.8','#485242'],['1','#c4ceb0']].forEach(([offset,color])=>rim.appendChild(svg('stop',{offset,'stop-color':color})));defs.appendChild(rim);wheel.appendChild(defs);
  wheel.appendChild(svg('circle',{cx:'320',cy:'320',r:'320',fill:'#141b11'}));
  const point=(radius,degrees)=>[320+radius*Math.sin(degrees*Math.PI/180),320-radius*Math.cos(degrees*Math.PI/180)];
  prizes.forEach((value,i)=>{
    const a=point(304,i*45),b=point(304,(i+1)*45),light=['rose','cream','lime'].includes(fills[i]),ink=light?'#23301e':'#dce4d0';
    wheel.appendChild(svg('path',{d:`M320 320L${a.join(' ')}A304 304 0 0 1 ${b.join(' ')}Z`,fill:`url(#sector-${fills[i]})`,stroke:'#b4c39f33','stroke-width':'1.4'}));
    const g=svg('g',{transform:`rotate(${i*45+22.5} 320 320)`});
    g.appendChild(svg('path',{d:'M314 49h22l-5 5h-22zM309 58h22l5 5h-22zM314 67h22l-5 5h-22z',fill:ink,opacity:'.6'}));
    const amount=svg('text',{x:'320',y:value==='REPLAY'?'132':'139','text-anchor':'middle',fill:ink,'font-family':'Anton,Impact,sans-serif','font-size':value==='REPLAY'?'31':'48','letter-spacing':'.8'});amount.textContent=value;g.appendChild(amount);
    const label=svg('text',{x:'320',y:'168','text-anchor':'middle',fill:ink,'font-family':'Manrope,Arial,sans-serif','font-size':value==='REPLAY'?'11':'13','font-weight':'700','letter-spacing':'2'});label.textContent=value==='REPLAY'?'ЕЩЁ РАЗ':'SOL';g.appendChild(label);
    wheel.appendChild(g);
  });
  [307,300,315].forEach((radius,i)=>wheel.appendChild(svg('circle',{cx:'320',cy:'320',r:radius,fill:'none',stroke:i===0?'url(#rim)':'#c3d0ae', 'stroke-width':i===0?'4':'1','stroke-opacity':i===0?'1':'.2'})));
  for(let i=0;i<32;i++){const [x,y]=point(312,i*11.25);const [x2,y2]=point(i%4===0?317:315,i*11.25);wheel.appendChild(svg('path',{d:`M${x} ${y}L${x2} ${y2}`,stroke:'#e0ebc8','stroke-width':i%4===0?'2':'1','stroke-opacity':i%4===0?'.9':'.3'}));}
  let rotation=-22.5, busy=false, winner=0, fallback, raf, start=0, round=0, lastSector=-1, sound=false, audio, celebration;
  wheel.style.transform=`rotate(${rotation}deg)`;
  const audioContext=()=>{try{if(!audio){const Audio=window.AudioContext||window.webkitAudioContext;if(Audio)audio=new Audio();}if(audio?.state==='suspended')audio.resume().catch(()=>{});return audio;}catch{return null;}};
  function tick(final=false){
    if(!sound)return;const ctx=audioContext();if(!ctx)return;
    try{const o=ctx.createOscillator(),g=ctx.createGain(),now=ctx.currentTime;o.type=final?'sine':'triangle';o.frequency.setValueAtTime(final?660:900,now);o.frequency.exponentialRampToValueAtTime(final?990:160,now+(final ? 0.16 : 0.025));g.gain.setValueAtTime(final ? 0.055 : 0.023,now);g.gain.exponentialRampToValueAtTime(.0001,now+(final ? 0.28 : 0.035));o.connect(g);g.connect(ctx.destination);o.start(now);o.stop(now+(final ? 0.3 : 0.04));}catch{/* Audio is optional. */}
  }
  soundButton.addEventListener('click',()=>{sound=!sound;soundButton.setAttribute('aria-pressed',String(sound));soundButton.setAttribute('aria-label',sound?'Выключить звук':'Включить звук');soundLabel.textContent=sound?'ЗВУК ВКЛ.':'ЗВУК ВЫКЛ.';soundIcon.setAttribute('href',sound?'#audio-on':'#audio-off');if(sound){audioContext();tick();}});
  function updateFrame(now){
    if(!busy)return;progress.style.transform=`scaleX(${Math.min((now-start)/6200,1)})`;
    if(sound&&!motion.matches){const transform=getComputedStyle(wheel).transform;if(transform.startsWith('matrix')){const m=transform.slice(transform.indexOf('(')+1,-1).split(',').map(Number);const angle=(Math.atan2(m[1],m[0])*180/Math.PI+360)%360,sector=Math.floor(angle/45);if(lastSector!==sector){lastSector=sector;tick();}}}
    raf=requestAnimationFrame(updateFrame);
  }
  function completeSpin(){
    if(!busy)return;busy=false;clearTimeout(fallback);cancelAnimationFrame(raf);progress.style.transform='scaleX(1)';stage.classList.remove('spinning');stage.classList.add('celebrating');spinButton.disabled=false;hubButton.disabled=false;spinLabel.textContent='Крутить ещё раз';round++;
    document.getElementById('session-count').textContent=String(round).padStart(2,'0');document.querySelector('.session-unit').textContent=round%10===1&&round%100!==11?'спин':round%10>=2&&round%10<=4&&(round%100<12||round%100>14)?'спина':'спинов';document.getElementById('round-number').textContent=`СПИН ${String(round).padStart(2,'0')}`;
    resultTicket.classList.remove('win');void resultTicket.offsetWidth;resultTicket.classList.add('win');
    resultValue.replaceChildren();if(winner===7){resultValue.textContent='REPLAY';resultMessage.textContent='Ещё один поворот? Колесо готово.';}else{resultValue.append(document.createTextNode(prizes[winner]));const unit=document.createElement('small');unit.textContent='SOL';resultValue.append(unit);resultMessage.textContent='Деморезультат. Токены не начисляются.';tick(true);}
    const history=document.getElementById('session-history');history.querySelector('.empty-history')?.remove();const chip=document.createElement('span');chip.className='history-chip';chip.textContent=prizes[winner];if(winner!==7){const small=document.createElement('small');small.textContent='SOL';chip.appendChild(small);}history.prepend(chip);while(history.children.length>5)history.lastElementChild.remove();
    clearTimeout(celebration);celebration=setTimeout(()=>stage.classList.remove('celebrating'),1600);
  }
  function spin(){
    if(busy)return;busy=true;spinButton.disabled=true;hubButton.disabled=true;spinLabel.textContent='Колесо вращается…';stage.classList.remove('celebrating');stage.classList.add('spinning');resultTicket.classList.remove('win');resultMessage.textContent='Лови ритм. Дождись остановки.';progress.style.transform='scaleX(0)';
    if(sound)audioContext();const bytes=new Uint32Array(1);crypto.getRandomValues(bytes);winner=bytes[0]%prizes.length;const target=(360-(winner*45+22.5))%360;const current=((rotation%360)+360)%360;rotation+=6*360+(target-current+360)%360;wheel.style.transform=`rotate(${rotation}deg)`;start=performance.now();lastSector=-1;raf=requestAnimationFrame(updateFrame);fallback=setTimeout(completeSpin,motion.matches?250:6400);
  }
  spinButton.addEventListener('click',spin);hubButton.addEventListener('click',spin);wheel.addEventListener('transitionend',event=>{if(event.propertyName==='transform')completeSpin();});
  document.addEventListener('keydown',event=>{if(event.key!=='Enter'||event.repeat)return;const tag=document.activeElement?.tagName;if(['BUTTON','A','INPUT','TEXTAREA','SELECT'].includes(tag))return;const r=stage.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight){event.preventDefault();spin();}});
  document.getElementById('year').textContent=new Date().getFullYear();
})();
