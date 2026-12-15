/* HiepD5.com Architectural BGM (Default-Off User Toggle) + Sequential Hero Cinema Reel */
(function(){
  'use strict';
  var MUTE_KEY='hd5_bgm_muted_v1';
  var SESS_KEY='hd5_bgm_session_v1';
  var TRACKS=[
    {id:'01',src:'/home-v14/media/bgm-01-spatial-cinema.mp3',title:'Spatial Cinema · Cello & Piano'},
    {id:'02',src:'/home-v14/media/bgm-02-felt-piano.mp3',title:'Monograph · Felt Piano'}
  ];
  var TARGET_VOL=0.18, FADE_MS=1600;

  /* 1. Fallback drawer guard if hd5-motion.js is not loaded */
  var burger=document.getElementById('hdBurger'),drawer=document.getElementById('hdDrawer');
  if(burger&&drawer&&burger.getAttribute('data-drawer-bound')!=='1'){
    burger.setAttribute('data-drawer-bound','1');
    burger.addEventListener('click',function(){
      var op=drawer.classList.toggle('is-open');
      burger.setAttribute('aria-expanded',op?'true':'false');
    });
    drawer.querySelectorAll('a').forEach(function(a){
      a.addEventListener('click',function(){drawer.classList.remove('is-open');burger.setAttribute('aria-expanded','false');});
    });
  }

  /* 2. Hero BGM Controller (Off by default until explicit user toggle) */
  var btn=document.getElementById('hdBgmBtn');
  var audio=null,curIdx=0,isPlaying=false,fadeRaf=0,extPaused=false;

  function isMutedPref(){try{return localStorage.getItem(MUTE_KEY)==='1';}catch(e){return false;}}
  function setMutedPref(v){try{if(v){localStorage.setItem(MUTE_KEY,'1');}else{localStorage.removeItem(MUTE_KEY);}}catch(e){}}
  function readSess(){try{return JSON.parse(sessionStorage.getItem(SESS_KEY)||'{}');}catch(e){return {};}}
  function saveSess(){
    try{
      sessionStorage.setItem(SESS_KEY,JSON.stringify({
        track:curIdx,
        time:audio&&isFinite(audio.currentTime)?audio.currentTime:0,
        playing:isPlaying,
        ts:Date.now()
      }));
    }catch(e){}
  }

  function updateUI(){
    var tr=TRACKS[curIdx]||TRACKS[0];
    if(btn){
      btn.classList.toggle('is-playing',isPlaying);
      btn.setAttribute('aria-pressed',isPlaying?'true':'false');
      btn.setAttribute('title',(isPlaying?'Tạm dừng âm thanh: ':'Bật âm thanh nền: ')+tr.title);
    }
  }

  function cancelFade(){if(fadeRaf){cancelAnimationFrame(fadeRaf);fadeRaf=0;}}
  function fadeTo(target,ms,done){
    cancelFade();
    if(!audio){if(done)done();return;}
    var startVol=audio.volume,t0=performance.now();
    function step(now){
      var k=ms<=0?1:Math.min(1,(now-t0)/ms);
      audio.volume=Math.max(0,Math.min(1,startVol+(target-startVol)*k));
      if(k<1){fadeRaf=requestAnimationFrame(step);}
      else{fadeRaf=0;if(done)done();}
    }
    fadeRaf=requestAnimationFrame(step);
  }

  function ensureAudio(seekSec){
    if(!audio){
      audio=document.createElement('audio');
      audio.preload='none';
      audio.loop=true;
      audio.setAttribute('aria-hidden','true');
      audio.style.display='none';
      document.body.appendChild(audio);
      setInterval(function(){if(isPlaying)saveSess();},1500);
    }
    var targetSrc=TRACKS[curIdx].src;
    if(audio.getAttribute('data-src')!==targetSrc){
      audio.setAttribute('data-src',targetSrc);
      audio.src=targetSrc;
    }
    if(typeof seekSec==='number'&&seekSec>0&&isFinite(seekSec)){
      try{audio.currentTime=seekSec;}catch(e){
        audio.addEventListener('loadedmetadata',function(){
          try{audio.currentTime=Math.min(seekSec,Math.max(0,(audio.duration||60)-1));}catch(err){}
        },{once:true});
      }
    }
    return audio;
  }

  function startBgm(fromResumeSec,fadeMs){
    var el=ensureAudio(fromResumeSec);
    el.volume=0.0;
    var pr=el.play();
    if(pr&&pr.then){
      pr.then(function(){
        isPlaying=true;extPaused=false;
        updateUI();
        fadeTo(TARGET_VOL,typeof fadeMs==='number'?fadeMs:FADE_MS);
        saveSess();
      }).catch(function(){
        isPlaying=false;
        updateUI();
      });
    }
  }

  function stopBgm(byUserMute){
    if(byUserMute){setMutedPref(true);}
    if(!audio){isPlaying=false;updateUI();saveSess();return;}
    isPlaying=false;
    updateUI();
    fadeTo(0,280,function(){if(!isPlaying){try{audio.pause();}catch(e){}}saveSess();});
  }

  if(btn){
    var sess=readSess();
    if(typeof sess.track==='number'&&TRACKS[sess.track]){curIdx=sess.track;}
    updateUI();
    btn.addEventListener('click',function(){
      if(isPlaying){
        stopBgm(true);
      }else{
        setMutedPref(false);
        var s=readSess();
        startBgm(typeof s.time==='number'&&s.track===curIdx?s.time:0,800);
      }
    });
    document.addEventListener('click',function(e){
      if(e.target&&e.target.closest&&e.target.closest('.yt-lite,.reel-play-btn')){
        if(isPlaying){extPaused=true;stopBgm(false);}
      }
    },true);
    document.addEventListener('visibilitychange',function(){
      if(document.hidden){
        if(isPlaying){extPaused=true;stopBgm(false);}
      }else if(extPaused&&!isMutedPref()){
        extPaused=false;
        var s=readSess();
        startBgm(typeof s.time==='number'?s.time:0,900);
      }
    });
    window.addEventListener('pagehide',saveSess);
    if(!isMutedPref()&&sess.playing&&(typeof sess.ts==='number'&&(Date.now()-sess.ts)<180000)){
      window.addEventListener('load',function(){
        startBgm(sess.time||0,900);
      },{once:true});
    }
  }

  /* 3. Double-Buffered Single-Active-Decoder Sequential Video Showreel */
  var vidA=document.getElementById('heroVidA'),vidB=document.getElementById('heroVidB');
  if(!vidA){return;}
  var rm=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var conn=navigator.connection||navigator.mozConnection||navigator.webkitConnection;
  var slowNet=conn&&(conn.saveData||/^(slow-2g|2g|3g)$/.test(String(conn.effectiveType||'')));
  if(rm||slowNet){return;}

  var reel=[];
  try{reel=JSON.parse(vidA.getAttribute('data-reel')||'[]');}catch(e){reel=[];}
  if(!reel.length){
    var s0=vidA.getAttribute('data-src');
    if(s0)reel=[{id:'01',src:s0,label:'01'}];
  }
  if(!reel.length){return;}

  var chBar=document.getElementById('heroChapters'),chBtns=chBar?chBar.querySelectorAll('.chap-btn[data-idx],.chap-dash[data-idx]'):[],pauseBtn=document.getElementById('heroPauseBtn');
  var idx=0,activeEl=vidA,standbyEl=vidB||null,paused=false,preloadedNext=-1,advancing=false;

  function setChapUI(activeIdx,pct){
    chBtns.forEach(function(b){
      var bi=Number(b.getAttribute('data-idx')||0),act=(bi===activeIdx);
      b.classList.toggle('is-active',act);
      if(b.tagName==='BUTTON'){b.setAttribute('aria-pressed',act?'true':'false');}
      var fill=b.querySelector('.chap-fill');
      if(fill){fill.style.width=(act?Math.max(4,Math.min(100,pct||4)):(bi<activeIdx?100:0))+'%';}
    });
  }

  function releaseVideo(el){
    if(!el)return;
    el.classList.remove('is-live');
    try{el.pause();}catch(e){}
    el.removeAttribute('src');
    try{el.load();}catch(e){}
  }

  function playScene(targetIdx){
    if(advancing)return;
    targetIdx=((targetIdx%reel.length)+reel.length)%reel.length;
    var item=reel[targetIdx];
    if(!item||!item.src)return;
    if(!standbyEl||reel.length===1){
      idx=targetIdx;
      activeEl.loop=true;
      if(activeEl.getAttribute('data-loaded-src')!==item.src){
        activeEl.setAttribute('data-loaded-src',item.src);
        activeEl.src=item.src;
      }
      activeEl.addEventListener('playing',function(){activeEl.classList.add('is-live');},{once:true});
      var pr=activeEl.play();if(pr&&pr.catch){pr.catch(function(){releaseVideo(activeEl);});}
      setChapUI(idx,10);
      return;
    }

    advancing=true;
    var oldEl=activeEl,nextEl=standbyEl;
    if(nextEl.getAttribute('data-loaded-src')!==item.src){
      nextEl.setAttribute('data-loaded-src',item.src);
      nextEl.src=item.src;
    }
    try{nextEl.currentTime=0;}catch(e){}
    nextEl.loop=false;

    var swapped=false;
    function finishSwap(){
      if(swapped)return;swapped=true;
      nextEl.classList.add('is-live');
      activeEl=nextEl;standbyEl=oldEl;
      idx=targetIdx;preloadedNext=-1;advancing=false;
      setChapUI(idx,5);
      setTimeout(function(){if(standbyEl===oldEl&&oldEl!==activeEl){releaseVideo(oldEl);}},760);
    }

    nextEl.addEventListener('playing',finishSwap,{once:true});
    var pr2=nextEl.play();
    if(pr2&&pr2.catch){
      pr2.catch(function(){
        advancing=false;
        releaseVideo(nextEl);
      });
    }
    setTimeout(function(){if(advancing){advancing=false;}},2600);
  }

  function handleTimeUpdate(ev){
    var el=ev.target;
    if(el!==activeEl||paused||reel.length<2)return;
    var dur=el.duration||4.6,cur=el.currentTime||0;
    if(!isFinite(dur)||dur<=0)dur=4.6;
    setChapUI(idx,(cur/dur)*100);
    var rem=dur-cur;
    var nxt=(idx+1)%reel.length;
    if(rem<=1.45&&preloadedNext!==nxt&&standbyEl){
      preloadedNext=nxt;
      if(standbyEl.getAttribute('data-loaded-src')!==reel[nxt].src){
        standbyEl.setAttribute('data-loaded-src',reel[nxt].src);
        standbyEl.src=reel[nxt].src;
        try{standbyEl.load();}catch(e){}
      }
    }
    if(rem<=0.62&&!advancing){playScene(nxt);}
  }

  function handleEnded(ev){
    if(ev.target!==activeEl||paused||reel.length<2)return;
    playScene((idx+1)%reel.length);
  }

  vidA.addEventListener('timeupdate',handleTimeUpdate);
  vidA.addEventListener('ended',handleEnded);
  if(vidB){
    vidB.addEventListener('timeupdate',handleTimeUpdate);
    vidB.addEventListener('ended',handleEnded);
  }

  if(pauseBtn){
    pauseBtn.addEventListener('click',function(){
      paused=!paused;
      pauseBtn.textContent=paused?'▶':'⏸';
      pauseBtn.setAttribute('aria-pressed',paused?'true':'false');
      if(paused){try{activeEl.pause();}catch(e){}}
      else{var p=activeEl.play();if(p&&p.catch){p.catch(function(){});}}
    });
  }

  window.addEventListener('load',function(){
    setTimeout(function(){playScene(0);},520);
  },{once:true});
})();
