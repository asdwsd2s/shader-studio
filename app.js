'use strict'
const $ = selector => document.querySelector(selector)
const canvas=$('#scene')
const library=$('#library')
const output=$('#output')
const strip=$('#strip')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const paths={
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  expand:'M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5',
  shrink:'M4 9h5V4M20 9h-5V4M4 15h5v5M20 15h-5v5',
  export:'M12 15V3m-5 5 5-5 5 5M4 14v6h16v-6',
  download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  heart:'M12 20.5 3.75 12A5.6 5.6 0 0 1 12 4.6 5.6 5.6 0 0 1 20.25 12Z',
  play:'M7 5v14l12-7Z',pause:'M6 5h3v14H6zM15 5h3v14h-3z',
  left:'M20 12H4m7-7-7 7 7 7',right:'M4 12h16m-7-7 7 7-7 7',
  frame:'M2 5h20v14H2Z',restart:'M5 5v14M19 5L9 12l10 7Z',plus:'M5 12h14M12 5v14',
  reset:'M3 4v6h6M3.4 10a9 9 0 1 1 2 8',
  shuffle:'M3 6h2q3 0 5 3m4 6q2 3 5 3h3m-3-3 3 3-3 3 M3 18h2c7 0 7-12 14-12h3m-3-3 3 3-3 3',
  close:'M5 5l14 14M5 19 19 5',copy:'M9 9h12v12H9zM15 6V3H3v12h3'
}
function icon(el,key,label){
  el.querySelector('svg')?.remove()
  el.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[key]+'"/></svg>')
  if(label)el.ariaLabel=label
  if(el.ariaLabel)el.title=label||el.title||el.ariaLabel
}
document.querySelectorAll('[data-icon]').forEach(el=>icon(el,el.dataset.icon))
const fields=[
  ['scale','Scale',.4,3],['detail','',.1,3],['power','',.1,2.5],['speed','Speed',.05,2]
]
const key='shader-studio.v2'
const validColor=s=>typeof s==='string' && /^#[\da-f]{6}$/i.test(s)
let saved={}
try {saved=JSON.parse(localStorage.getItem(key))||{}} catch {}
const favorites=new Set(Array.isArray(saved.favorites)?saved.favorites:[])
const values=presets.map(({id,defaults})=>{
  const entry=saved.values?.[id]
  const value={...defaults}
  if(validColor(entry?.color))value.color=entry.color
  for(const [k,,lo,hi] of fields){
    if(Number.isFinite(entry?.[k])&&entry[k]>=lo&&entry[k]<=hi)value[k]=entry[k]
  }
  return value
})
let index=Math.max(0,presets.findIndex(p=>p.id===saved.current))
const current=()=>presets[index]
const state={...values[index]}
function save(){
  Object.assign(values[index],state)
  const data={current:current().id,ratio:ratio.value,favorites:[...favorites],values:{}}
  presets.forEach((p,i)=>{
    const {time,...options}=values[i]
    data.values[p.id]=options
  })
  try{localStorage.setItem(key,JSON.stringify(data))}catch{}
}
const webglWarning='WebGL is unavailable. Showing still previews. Enable hardware acceleration and reload the page.'
let engine
try{engine=mount(canvas,sourceFor(current()),state)}
catch(error){
  $('#notice').textContent=tr(webglWarning)
  $('#notice').hidden=false
  console.warn(error.message)
  $('#play').disabled=true
  $('#controls').hidden=true
  $('#replay').disabled=true
  $('#formats button:last-child').disabled=true
}
function playIcon(){
  const paused=!engine||engine.paused
  icon($('#play'),paused?'play':'pause',tr(paused?'Play':'Pause'))
}
$('#play').onclick=()=>{engine?.toggle();playIcon()}
reduced.addEventListener('change',playIcon)
playIcon()

const ratio=$('#ratio select')
const viewport=$('#viewport')
if(Array.from(ratio.options).some(o=>o.value===saved.ratio))ratio.value=saved.ratio
function fitFrame(){
  const bounds=viewport.getBoundingClientRect()
  const [w,h]=ratio.value.split(':').map(Number)
  const aspect=w/h
  if(!aspect){
    canvas.style.width=canvas.style.height='100%'
    return
  }
  const width=Math.min(bounds.width,bounds.height*aspect)
  canvas.style.width=width+'px'
  canvas.style.height=width/aspect+'px'
}
new ResizeObserver(fitFrame).observe(viewport)
ratio.onchange=()=>{fitFrame();save()}
fitFrame()
const clock=$('#clock')
function showTime(){
  const seconds=Math.floor(state.time)
  const pad=n=>String(n).padStart(2,'0')
  const stamp=pad(Math.floor(seconds/60))+':'+pad(seconds%60)
  if(clock.textContent!==stamp)clock.textContent=stamp
}
if(engine)engine.onFrame=showTime
$('#replay').onclick=()=>{state.time=0;engine.draw()}

const hex=$('#hex')
const palette=['#8256ff','#528cff','#36ffbd','#ffb24b','#ff5579','#f6f5ff']
const colorNames=['Purple','Blue','Mint','Gold','Pink','White']
const swatches=palette.map((color,i)=>{
  const b=document.createElement('button')
  b.ariaLabel=tr(colorNames[i])
  b.style.setProperty('--swatch',color)
  b.onclick=()=>setColor(color)
  $('#colors label').before(b)
  return b
})
function syncColor(){
  hex.value=state.color.toUpperCase()
  $('#colors input').value=state.color
  $('#colors label').classList.toggle('custom',!palette.includes(state.color))
  $('#colors label').style.setProperty('--swatch',palette.includes(state.color)?'transparent':state.color)
  swatches.forEach((b,i)=>b.setAttribute('aria-pressed',palette[i]===state.color))
}
function setColor(color){
  state.color=color
  syncColor()
  engine?.draw()
  save()
}
$('#colors input').oninput=e=>setColor(e.target.value)
hex.onchange=()=>{
  const value='#'+hex.value.replace(/^#/,'')
  if(validColor(value))setColor(value.toLowerCase())
  else syncColor()
}
hex.onkeydown=e=>{if(e.key==='Enter')hex.blur()}
hex.onfocus=()=>hex.select()
const sliders=fields.map(([key,name,min,max])=>{
  const el=document.createElement('label')
  el.innerHTML='<span class="row"><span></span><output></output></span><input type="range">'
  $('#ranges').append(el)
  const input=el.querySelector('input')
  Object.assign(input,{min,max,step:.01})
  function update(){
    input.ariaLabel=tr(name||current()[key==='detail'?'texture':'shape'])
    el.querySelector('.row span').textContent=input.ariaLabel
    input.value=state[key]
    el.querySelector('output').value=state[key].toFixed(2)
    input.style.setProperty('--x',(state[key]-min)/(max-min)*100+'%')
  }
  input.oninput=()=>{state[key]=input.valueAsNumber;update();engine.draw()}
  input.onchange=save
  return update
})
function refresh(){
  syncColor()
  sliders.forEach(f=>f())
  engine?.draw()
  save()
}
$('#random').onclick=()=>{
  for(const [k,,min,max] of fields)state[k]=+(min+Math.random()*(max-min)).toFixed(2)
  state.color=palette[Math.floor(Math.random()*palette.length)]
  refresh()
}
$('#reset').onclick=()=>{Object.assign(state,current().defaults);refresh()}

function showFavorite(){
  const on=favorites.has(current().id)
  $('#like').setAttribute('aria-pressed',on)
  $('#like').ariaLabel=$('#like').title=tr(on?'Remove from favorites':'Add to favorites')
}
$('#like').onclick=()=>{
  const {id}=current()
  if(favorites.has(id))favorites.delete(id)
  else favorites.add(id)
  showFavorite()
  save()
}
function tile(p,i,large){
  const b=document.createElement('button')
  const img=document.createElement('img')
  img.src='thumbs/'+p.id+'.webp'
  img.alt=''
  img.draggable=false
  b.ariaLabel=p.name
  b.append(img)
  const text=document.createElement('span')
  text.lang='en'
  text.textContent=p.name
  b.append(text)
  if(!large)b.title=p.name
  b.onclick=()=>{
    if(library.open)library.close()
    select(i)
  }
  return b
}
const tiles=presets.map((p,i)=>tile(p,i,false))
strip.append(...tiles)
strip.onwheel=e=>{
  if(Math.abs(e.deltaY)>Math.abs(e.deltaX)&&!e.ctrlKey){
    strip.scrollLeft+=e.deltaY
    e.preventDefault()
  }
}
function select(i,initial=false){
  const target=(i+presets.length)%presets.length
  if(target!==index){
    engine?.setSource(sourceFor(presets[target]))
    Object.assign(values[index],state)
    index=target
    Object.assign(state,values[index])
  }
  if(!engine)canvas.style.background='center/cover url(thumbs/'+current().id+'.webp)'
  $('#number').textContent=String(index+1).padStart(2,'0')
  $('#total').textContent=presets.length
  $('h1').textContent=current().name
  $('#family').textContent=tr(families[current().family])
  tiles.forEach((b,j)=>b.setAttribute('aria-pressed',j===index))
  const b=tiles[index]
  strip.scrollTo({left:b.offsetLeft-(strip.clientWidth-b.offsetWidth)/2,behavior:initial||reduced.matches?'instant':'smooth'})
  showFavorite()
  refresh()
}
$('#prev').onclick=()=>select(index-1)
$('#next').onclick=()=>select(index+1)
select(index,true)

const categories=['All',...families,'Favorites']
const options=categories.map((name,i)=>{
  const button=document.createElement('button')
  button.textContent=tr(name)
  if(i===categories.length-1)icon(button,'heart')
  button.onclick=()=>filter(i)
  $('#filters').append(button)
  return button
})
let active=0
function filter(category){
  active=category
  options.forEach((b,i)=>b.setAttribute('aria-pressed',i===active))
  const container=$('#collection')
  container.replaceChildren()
  presets.forEach((p,i)=>{
    if(category===0||category===p.family+1||category===categories.length-1&&favorites.has(p.id)){
      const b=tile(p,i,true)
      b.setAttribute('aria-pressed',i===index)
      container.append(b)
    }
  })
  container.scrollTop=0
  $('#empty').hidden=!!container.childElementCount
}
function openModal(dialog){
  engine?.suspend(true)
  dialog.showModal()
}
for(const dialog of [library,output]){
  dialog.querySelector('.close').onclick=()=>dialog.close()
  dialog.addEventListener('close',()=>engine?.suspend(false))
  dialog.onclick=e=>{
    if(e.target!==dialog)return
    const rect=dialog.getBoundingClientRect()
    if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)dialog.close()
  }
}
$('#browse').onclick=()=>{filter(active);openModal(library)}
function clean(on){
  document.body.classList.toggle('clean',on)
  $('#restore').hidden=!on
  $(on?'#restore':'#full').focus({preventScroll:true})
}
$('#full').onclick=()=>clean(true)
$('#restore').onclick=()=>clean(false)
document.onkeydown=e=>{
  if(library.open||output.open||e.ctrlKey||e.metaKey||e.altKey||e.target.matches('input,textarea'))return
  if(e.key==='Escape'){
    if(!$('#restore').hidden)clean(false)
  }
  if(e.code==='KeyF')clean($('#restore').hidden)
  if(e.code==='Space'&&e.target===document.body){e.preventDefault();$('#play').click()}
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault()
    select(index+(e.key==='ArrowLeft'?-1:1))
    if(strip.contains(e.target))tiles[index].focus({preventScroll:true})
  }
}

languageButton.onclick=()=>{
  language=language==='en'?'ru':'en'
  try{localStorage.setItem(languageKey,language)}catch{}
  applyLanguage()
  for(const el of document.querySelectorAll('[data-icon][aria-label]:not(#full,#restore)')){
    el.title=el.ariaLabel
  }
  swatches.forEach((b,i)=>b.ariaLabel=tr(colorNames[i]))
  options.forEach((b,i)=>b.lastChild.textContent=tr(categories[i]))
  $('#family').textContent=tr(families[current().family])
  sliders.forEach(update=>update())
  if(!engine)$('#notice').textContent=tr(webglWarning)
  playIcon()
  showFavorite()
}
