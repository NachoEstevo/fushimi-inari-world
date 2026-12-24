// This is static markup, already modal while the viewer modules are loading.
// Waiting at the door must not keep a second, hidden scene running at 60 Hz.
export function installWelcomeScreen({skip=new URLSearchParams(location.search).get('intro')==='0'}={}){
  const $=id=>document.getElementById(id);
  const root=$('welcome'),enter=$('welcome-enter'),audio=$('welcome-audio');
  let finish,ready=false,closed=false;
  const entered=new Promise(resolve=>{finish=resolve;});
  function close(gesture){
    if(!ready||closed)return;
    closed=true;enter.disabled=true;
    document.body.classList.remove('welcome-open');
    // The closed dialog stays painted while it dissolves (see #welcome.leaving),
    // but no longer takes focus, input or a screen reader's attention.
    root.classList.add('leaving');
    root.close();root.inert=true;
    finish({gesture});
    if(skip||matchMedia('(prefers-reduced-motion: reduce)').matches){root.remove();return;}
    const timer=setTimeout(()=>root.remove(),1200);
    root.addEventListener('transitionend',e=>{
      if(e.target===root&&e.propertyName==='opacity'){clearTimeout(timer);root.remove();}
    });
  }
  enter.onclick=()=>close(true);
  return {
    entered,
    get withSound(){return audio.checked;},
    progress(message,phase){
      $('loading').textContent=message;
      if(phase)root.style.setProperty('--stage',phase/10);
    },
    fail(message){
      root.classList.add('error');
      $('loading').textContent=message;
    },
    ready(){
      if(ready)return entered;
      root.classList.add('ready');
      ready=true;
      if(skip)close(false);
      else{
        enter.hidden=false;
        enter.focus({preventScroll:true});
      }
      return entered;
    }
  };
}
