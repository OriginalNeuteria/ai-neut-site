/* Christmas: evergreen corner sprigs with gold baubles, a small wreath, and a short, quiet snowfall.
   Shows from the Saturday after Thanksgiving (4th Thursday of November + 2 days) through Jan 6, visitor's local date.
   Test override: ?christmas=1 (force on) or ?christmas=0 (force off). Purely decorative, no flashing, no audio.
   A footer-corner button pauses the snow and remembers the choice on that device. */
(function(){
  try{
    var q=/[?&]christmas=([01])/.exec(location.search), d=new Date(), y=d.getFullYear(), m=d.getMonth(), day=d.getDate();
    var first=new Date(y,10,1).getDay(), tg=1+((4-first+7)%7)+21; /* 4th Thursday of November */
    var on=q?q[1]==='1':((m===10&&day>tg+1)||m===11||(m===0&&day<=6));
    if(!on)return;
    var G=['#31594A','#3D6B58','#264A3C'], GOLD='#B18A4A', BERRY='#8E3B46';
    function sprig(flip){
      var n='',i;
      for(i=0;i<9;i++){var x=14+i*11,yy=50-i*3.2,l=20-i*1.3;n+='M'+x+' '+yy+'l'+(l*.55).toFixed(1)+' '+(-l).toFixed(1)+'M'+x+' '+yy+'l'+(l*.4).toFixed(1)+' '+(l*.95).toFixed(1);}
      return '<svg viewBox="0 0 130 80" aria-hidden="true" focusable="false"'+(flip?' style="transform:scaleX(-1)"':'')+'>'+
        '<path d="M4 52Q60 52 122 20" stroke="#6B5A3C" stroke-width="3" fill="none" stroke-linecap="round"/>'+
        '<path d="'+n+'" stroke="'+G[0]+'" stroke-width="5" fill="none" stroke-linecap="round"/>'+
        '<path d="M30 56l10 10M58 50l12 11M86 38l12 10" stroke="'+G[2]+'" stroke-width="4" fill="none" stroke-linecap="round"/></svg>';
    }
    function bauble(c){return '<svg viewBox="0 0 40 52" aria-hidden="true" focusable="false"><path d="M20 2v8" stroke="#8a7440" stroke-width="1.6" stroke-linecap="round"/><rect x="15" y="9" width="10" height="6" rx="1.5" fill="#9C7A3C"/><circle cx="20" cy="31" r="16" fill="'+c+'"/><path d="M9 27Q13 17 24 17" stroke="rgba(255,255,255,.5)" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>';}
    var wreath='<svg class="xm-wreath-svg" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><circle cx="32" cy="32" r="22" fill="none" stroke="'+G[2]+'" stroke-width="12"/><circle cx="32" cy="32" r="22" fill="none" stroke="'+G[0]+'" stroke-width="8" stroke-dasharray="3 3"/><circle cx="32" cy="32" r="22" fill="none" stroke="'+G[1]+'" stroke-width="3" stroke-dasharray="2 5"/><circle cx="14" cy="28" r="2.6" fill="'+BERRY+'"/><circle cx="46" cy="20" r="2.6" fill="'+BERRY+'"/><circle cx="38" cy="50" r="2.6" fill="'+BERRY+'"/><circle cx="20" cy="46" r="2.6" fill="'+BERRY+'"/><path d="M32 54l-6 8M32 54l6 8" stroke="'+GOLD+'" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="53" r="3" fill="'+GOLD+'"/></svg>';
    function corner(side){
      var b=side==='l'?[[52,GOLD],[92,BERRY]]:[[56,BERRY],[94,GOLD]], h='',i;
      for(i=0;i<b.length;i++)h+='<i style="--x:'+b[i][0]+'px">'+bauble(b[i][1])+'</i>';
      return '<div class="xm-corner xm-'+side+'"><span class="xm-sprig">'+sprig(side==='r')+'</span>'+h+'</div>';
    }
    function snow(n){
      var h='',i;
      for(i=0;i<n;i++){
        var left=(5+i*(90/(n-1||1)))+(i%2?2:-2), dur=14+(i*37%7), delay=(i*53%9)*1.1, sz=3+(i*29%4), sway=(i%2?1:-1)*(14+(i*17%18));
        h+='<b class="xm-flake" style="left:'+left.toFixed(1)+'%;--dur:'+dur+'s;--delay:'+delay.toFixed(1)+'s;--sz:'+sz+'px;--sway:'+sway+'px"><span></span></b>';
      }
      return '<div class="xm-snow">'+h+'</div>';
    }
    function build(){
      if(document.getElementById('xm-deco'))return;
      var small=window.matchMedia&&window.matchMedia('(max-width:560px)').matches;
      var quiet=false;try{quiet=localStorage.getItem('xm-snow')==='off';}catch(e){}
      var box=document.createElement('div');
      box.id='xm-deco';box.setAttribute('aria-hidden','true');
      box.innerHTML=corner('l')+corner('r')+snow(small?5:9);
      document.body.appendChild(box);
      var nav=document.querySelector('nav');
      function place(){
        var top=0;
        if(nav){var b=nav.getBoundingClientRect();top=b.bottom+(window.pageYOffset||document.documentElement.scrollTop||0);}
        box.style.top=Math.round(top)+'px';
      }
      place();
      window.addEventListener('resize',place,{passive:true});
      window.addEventListener('load',place);
      if(window.ResizeObserver){try{new ResizeObserver(place).observe(document.body);}catch(e){}}
      var root=document.documentElement;
      root.classList.add('christmas');
      if(quiet)root.classList.add('xm-still');
      /* Pause control (WCAG 2.2.2): small, keyboard-reachable, remembered. */
      var btn=document.createElement('button');
      btn.type='button';btn.className='xm-toggle';
      function label(){btn.textContent=root.classList.contains('xm-still')?'Snow: off':'Snow: on';btn.setAttribute('aria-pressed',root.classList.contains('xm-still')?'true':'false');}
      btn.addEventListener('click',function(){var s=root.classList.toggle('xm-still');try{localStorage.setItem('xm-snow',s?'off':'on');}catch(e){}label();});
      label();document.body.appendChild(btn);
    }
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build);else build();
  }catch(e){}
})();
