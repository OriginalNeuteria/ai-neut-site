/* Christmas on the tester pages: Royal Stewart ground is in christmas.css.
   This draws a Blue Ridge ridgeline, pine boughs with cones and berries, and a short snowfall.
   Shows from the Saturday after Thanksgiving through Jan 6, visitor's local date.
   Test override: ?christmas=1 (force on) or ?christmas=0 (force off). No flashing, no audio.
   The Snow button sits under the footer on narrow screens and in the corner on a wide screen. */
(function(){
  try{
    var q=/[?&]christmas=([01])/.exec(location.search), d=new Date(), y=d.getFullYear(), m=d.getMonth(), day=d.getDate();
    var first=new Date(y,10,1).getDay(), tg=1+((4-first+7)%7)+21;
    var on=q?q[1]==='1':((m===10&&day>tg+1)||m===11||(m===0&&day<=6));
    if(!on)return;
    function tree(x,y,h){
      return '<polygon points="'+x+','+(y-h)+' '+(x-h*.38)+','+(y-h*.42)+' '+(x+h*.38)+','+(y-h*.42)+'" fill="#2A5348"/>'+
        '<polygon points="'+x+','+(y-h*.62)+' '+(x-h*.5)+','+y+' '+(x+h*.5)+','+y+'" fill="#1B3A32"/>';
    }
    function ridges(){
      return '<svg class="xm-ridges" viewBox="0 0 1440 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">'+
        '<path fill="#A9BDB2" d="M0 150L180 96 340 128 520 70 700 118 880 48 1080 112 1260 72 1440 124V200H0Z"/>'+
        '<path fill="#6E8C80" d="M0 168L240 118 460 156 680 104 920 150 1140 112 1440 158V200H0Z"/>'+
        '<path fill="#3E5C54" d="M0 186L160 152 320 176 520 142 760 174 1000 148 1240 176 1440 154V200H0Z"/>'+
        tree(180,176,28)+tree(430,168,36)+tree(760,174,24)+tree(1040,166,34)+tree(1280,172,26)+
        '</svg>';
    }
    function cone(){
      var s='<path d="M16 0C26 16 28 42 16 58C4 42 6 16 16 0Z" fill="#5C3A28"/>', i, y, w;
      for(i=0;i<6;i++){
        y=12+i*7; w=5+Math.sin((i+0.5)/6*Math.PI)*7;
        s+='<path d="M'+(16-w).toFixed(1)+' '+y+' Q16 '+(y+5)+' '+(16+w).toFixed(1)+' '+y+'" fill="none" stroke="#E6C8A8" stroke-width="1.2"/>';
        s+='<path d="M'+(16-w*0.45).toFixed(1)+' '+(y+1)+' l'+(w*0.45).toFixed(1)+' 3.2 l'+(w*0.45).toFixed(1)+' -3.2" fill="#8A5638"/>';
      }
      return s;
    }
    function bough(side){
      var fans='', i, x, y;
      for(i=0;i<6;i++){
        x=28+i*28; y=92-i*11;
        fans+='<g transform="translate('+x+' '+y+') rotate('+(-18+i*3)+')"><path d="M0 0l-18-4M0 0l-16-12M0 0l-10-18M0 0l-2-18M0 0l8-16M0 0l16-8" fill="none" stroke="#1B4332" stroke-width="2.6" stroke-linecap="round"/></g>';
      }
      return '<svg class="xm-bough xm-'+side+'" viewBox="0 0 240 130" aria-hidden="true" focusable="false">'+
        '<path d="M4 108C80 100 140 70 230 28" fill="none" stroke="#6B4E32" stroke-width="3.5" stroke-linecap="round"/>'+
        fans+
        '<g transform="translate(126,34)">'+cone()+'</g>'+
        '<circle cx="52" cy="86" r="5" fill="#B5121B"/><circle cx="66" cy="76" r="4" fill="#9A1A22"/><circle cx="44" cy="74" r="3.4" fill="#B5121B"/>'+
        '<circle cx="70" cy="88" r="2.6" fill="#7A141C"/>'+
        '</svg>';
    }
    function snow(n){
      var h='',i;
      for(i=0;i<n;i++){
        var left=(8+i*(84/(n-1||1))), dur=14+(i*37%7), delay=(i*53%9)*1.1, sz=3+(i*29%4), sway=(i%2?1:-1)*(10+(i*13%12));
        h+='<b class="xm-flake" style="left:'+left.toFixed(1)+'%;--dur:'+dur+'s;--delay:'+delay.toFixed(1)+'s;--sz:'+sz+'px;--sway:'+sway+'px"><span></span></b>';
      }
      return '<div class="xm-snow">'+h+'</div>';
    }
    function build(){
      if(document.getElementById('xm-deco'))return;
      var small=window.matchMedia&&window.matchMedia('(max-width:560px)').matches;
      var quiet=false;try{quiet=localStorage.getItem('xm-snow')==='off';}catch(e){}
      var host=document.querySelector('.hero-t')||document.getElementById('join-landing');
      if(host){
        var scene=document.createElement('div');
        scene.className='xm-scene';scene.setAttribute('aria-hidden','true');
        scene.innerHTML=ridges()+bough('l')+bough('r');
        host.insertBefore(scene,host.firstChild);
      }
      var box=document.createElement('div');
      box.id='xm-deco';box.setAttribute('aria-hidden','true');
      box.innerHTML=snow(small?5:9);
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
      var btn=document.createElement('button');
      btn.type='button';btn.className='xm-toggle';
      function label(){btn.textContent=root.classList.contains('xm-still')?'Snow: off':'Snow: on';btn.setAttribute('aria-pressed',root.classList.contains('xm-still')?'true':'false');}
      btn.addEventListener('click',function(){var s=root.classList.toggle('xm-still');try{localStorage.setItem('xm-snow',s?'off':'on');}catch(e){}label();});
      label();document.body.appendChild(btn);
    }
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build);else build();
  }catch(e){}
})();
