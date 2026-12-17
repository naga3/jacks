const codes={PageUp:'higher',PageDown:'lower',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',
  Space:'ok',KeyZ:'ok',ArrowUp:'up',KeyW:'up',KeyX:'use',KeyS:'down',ArrowDown:'down',KeyR:'log',Tab:'log',KeyL:'log',KeyM:'mute',Escape:'pause',Enter:'ok'}
export function input(unlock,onBlur,tap,tr){
  const held=new Map(),pressed=new Set()
  const has=k=>[...held.values()].includes(k)
  const set=(id,k)=>{
    if(k && !has(k))pressed.add(k)
    if(k)held.set(id,k)
    else held.delete(id)
  }
  addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey||!codes[e.code])return
    e.preventDefault()
    if(!e.repeat){unlock();set(e.code,codes[e.code])}
  })
  addEventListener('keyup',e=>set(e.code))
  const touch=document.querySelector('#touch')
  const steer=document.querySelector('#steer')
  const buttons=[...touch.querySelectorAll('button')]
  const fingers=new Map()
  const feedback=()=>{
    for(const b of buttons)b.classList.toggle('active',has(b.dataset.key)||has('select'+b.dataset.key))
  }
  // Each thumb keeps its side until lifted. Map insertion order gives
  // the last press priority and restores the other thumb on release.
  function syncThumbs(){
    let direction
    for(const f of fingers.values())if(f.side)direction=f.side
    set('thumb',direction)
    feedback()
  }
  const surface=document.querySelector('main')
  surface.addEventListener('pointerdown',e=>{
    if(touch.dataset.mode!=='play'||e.button!==0)return
    if(e.target.closest('[data-key=pause],[data-key=mute]'))return
    e.preventDefault()
    e.stopPropagation()
    unlock()
    surface.setPointerCapture(e.pointerId)
    const side=e.clientX<innerWidth/2?'left':'right'
    fingers.set(e.pointerId,{side})
    syncThumbs()
  },true)
  for(const event of ['pointerup','pointercancel','lostpointercapture']){
    surface.addEventListener(event,e=>{
      if(fingers.get(e.pointerId)?.side)release(e.pointerId)
    })
  }
  surface.oncontextmenu=e=>{if(touch.dataset.mode==='play')e.preventDefault()}
  function release(id){
    const thumb=fingers.get(id)?.side
    fingers.delete(id)
    if(thumb){syncThumbs();return}
    set(id)
    feedback()
  }
  function clearTouch(){
    for(const id of fingers.keys())release(id)
  }
  touch.onpointerdown=e=>{
    if(e.button!==0)return
    e.preventDefault()
    const target=e.target
    let key=target.dataset.key
    if(steer.contains(target)){
      const r=steer.getBoundingClientRect()
      key=e.clientX<r.left+r.width/2?'left':'right'
    }else if(target.closest('#action'))key='ok'
    if(!key)return
    unlock()
    touch.setPointerCapture(e.pointerId)
    if(touch.dataset.mode==='title'&&(key==='left'||key==='right'))key='select'+key
    fingers.set(e.pointerId,{})
    set(e.pointerId,key)
    feedback()
  }
  touch.onpointerup=touch.onpointercancel=touch.onlostpointercapture=e=>release(e.pointerId)
  touch.oncontextmenu=e=>e.preventDefault()
  function blur(){
    clearTouch();held.clear();pressed.clear();onBlur()
  }
  addEventListener('blur',blur)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)blur()})
  matchMedia('(orientation:landscape)').addEventListener('change',()=>{
    if(fingers.size)blur()
  })
  const confirmButton=touch.querySelector('[data-key=ok]')
  const pause=touch.querySelector('[data-key=pause]')
  const mute=touch.querySelector('[data-key=mute]')
  const guide=document.querySelector('#guide')
  function display(mode,muted,row){
    const changed=touch.lang!==document.documentElement.lang
    if(changed){
      touch.lang=document.documentElement.lang
      touch.setAttribute('aria-label',tr('操作','Controls'))
      steer.querySelector('[data-key=left]').setAttribute('aria-label',tr('左','Left'))
      steer.querySelector('[data-key=right]').setAttribute('aria-label',tr('右','Right'))
    }
    if(touch.dataset.mode!==mode)clearTouch()
    if(changed||touch.dataset.mode!==mode||touch.dataset.row!==row){
      touch.dataset.mode=mode
      touch.dataset.row=row
      const play=mode==='play'
      confirmButton.textContent=tr('決定','OK')
      guide.textContent=play?'':mode!=='title'?tr('項目選択','Select'):
        row==='language'?tr('言語選択','Language'):tr('モード選択','Mode')
      pause.disabled=!play&&mode!=='pause'
      pause.textContent=play?'Ⅱ':'▶'
      pause.setAttribute('aria-label',play?tr('休憩','Pause'):tr('再開','Resume'))
    }
    if(changed||mute.dataset.muted!==String(muted)){
      mute.dataset.muted=String(muted)
      mute.textContent=muted?'×':'♪'
      mute.setAttribute('aria-label',muted?tr('音を出す','Unmute'):tr('消音','Mute'))
    }
  }
  const canvas=document.querySelector('canvas')
  canvas.onpointerdown=e=>{
    unlock()
    const r=canvas.getBoundingClientRect()
    const x=320*(e.clientX-r.left)/r.width,y=240*(e.clientY-r.top)/r.height
    canvas.setPointerCapture(e.pointerId)
    const key=tap(x,y)
    if(key)set(e.pointerId,key)
  }
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>release(e.pointerId)
  canvas.oncontextmenu=e=>e.preventDefault()
  function read(){
    const pad=Array.from(navigator.getGamepads?.()||[]).find(Boolean)
    const down=i=>pad?.buttons[i]?.pressed
    set('padL',down(14)||pad?.axes[0]<-.35?'left':null)
    set('padR',down(15)||pad?.axes[0]>.35?'right':null)
    set('padZ',down(0)?'ok':null)
    set('padX',down(1)||down(2)?'use':null)
    set('padU',down(12)?'up':null);set('padD',down(13)?'down':null)
    set('padLog',down(3)||down(8)?'log':null)
    set('padP',down(9)?'pause':null)
    const left=has('left'),right=has('right')
    // Preserve sub-frame taps without letting an old direction delay a reversal.
    const x=left||right?Number(right)-Number(left):Number(pressed.has('right'))-Number(pressed.has('left'))
    const lower=left||has('lower')||pressed.has('lower')||pressed.has('left')
    const higher=right||has('higher')||pressed.has('higher')||pressed.has('right')
    const heightShortcut=pressed.has('lower')||pressed.has('higher')
    const heightPressed=heightShortcut||pressed.has('left')||pressed.has('right')
    const i={x,heightShortcut,height:Number(higher)-Number(lower),heightPressed,select:pressed.has('selectleft')?-1:pressed.has('selectright')?1:0,up:pressed.has('up'),down:pressed.has('down'),
      ok:pressed.has('ok'),pause:pressed.has('pause'),
      use:pressed.has('use'),log:pressed.has('log'),left:pressed.has('left'),right:pressed.has('right'),mute:pressed.has('mute')}
    pressed.clear()
    return i
  }
  return {read,display}
}
