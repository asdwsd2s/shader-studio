function pageSource(){
  // Fixed aspect exports use the same framing as the editor, without cropping.
  const [w,h]=ratio.value.split(':').map(Number)
  const dimensions=w&&h
    ? 'width:min(100vw,'+(100*w/h)+'dvh);aspect-ratio:'+w+'/'+h+';height:auto'
    : 'width:100vw;height:100dvh'
  return `<!doctype html>
<html lang="${document.documentElement.lang}">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${current().name} · Shader Studio</title>
<style>
  body{margin:0;background:#090910;display:grid;place-items:center;min-height:100dvh}
  canvas{display:block;${dimensions}}
</style>
<canvas aria-label="${current().name}"></canvas>
<script>
const fragment=\`${sourceFor(current())}\`
${mount}
const settings=${JSON.stringify(state,null,2)}
mount(document.querySelector('canvas'),fragment,settings)
</script>
</html>`
}

const formats=Array.from(document.querySelectorAll('#formats button'))
const link=$('#download'),area=$('textarea'),size=$('#size select')
let fileURL, format=0,revision=0
function release(){
  revision++
  if(fileURL)URL.revokeObjectURL(fileURL)
  fileURL=null
  link.removeAttribute('href')
  $('#snapshot').removeAttribute('src')
}
function attach(blob){
  fileURL=URL.createObjectURL(blob)
  link.href=fileURL
}

// The render buffer can be temporarily enlarged while the animation is suspended.
// toBlob snapshots the pixels synchronously before encoding the PNG in the background.
function renderPNG(){
  release()
  const request=revision
  const [w,h]=size.value.split('x').map(Number)
  const gl=canvas.getContext('webgl')
  const oldW=canvas.width,oldH=canvas.height
  const hint=$('#hint')
  hint.textContent=tr('Preparing PNG…')
  $('#snapshot').hidden=true
  try{
    canvas.width=w
    canvas.height=h
    if(gl.drawingBufferWidth!==w||gl.drawingBufferHeight!==h)throw Error('size')
    gl.viewport(0,0,w,h)
    engine.draw()
    canvas.toBlob(blob=>{
      if(request!==revision)return
      if(!blob||gl.isContextLost()){
        hint.textContent=tr('Could not save the frame. Try a smaller size.')
        return
      }
      attach(blob)
      $('#snapshot').src=fileURL
      $('#snapshot').hidden=false
      hint.textContent=tr('Frame without controls')+' · '+(blob.size/1048576).toFixed(2)+' '+tr('MB')
    },'image/png')
  }catch{
    hint.textContent=tr('Choose a smaller size for this device.')
  }finally{
    canvas.width=oldW
    canvas.height=oldH
    gl.viewport(0,0,oldW,oldH)
    engine.draw()
  }
}
function pngOptions(){
  const [w,h]=ratio.value.split(':').map(Number)
  const aspect=w/h||canvas.clientWidth/canvas.clientHeight
  const previous=size.value
  size.replaceChildren()
  for(const edge of [1280,1920,2560,3840]){
    const width=Math.round(edge*Math.min(1,aspect))
    const height=Math.round(edge/Math.max(1,aspect))
    size.add(new Option(width+' × '+height+' px',width+'x'+height))
  }
  size.value=previous
  if(!size.value)size.selectedIndex=1
}
function exportAs(i){
  format=i
  release()
  formats.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
  link.download=current().id+['.html','.frag','.png'][i]
  area.hidden=$('#copy').hidden=i===2
  $('#size').hidden=i!==2
  $('#snapshot').hidden=true
  if(i===2){
    pngOptions()
    renderPNG()
  }else{
    $('#hint').textContent=tr(i?'WebGL 1 fragment shader. The first line contains your settings.':'A standalone animation with your selected aspect ratio. Works offline.')
    area.value=i?'// Shader Studio · '+current().name+' · '+JSON.stringify(state)+'\n'+sourceFor(current()):pageSource()
    area.scrollTop=area.scrollLeft=0
    attach(new Blob([area.value],{type:i?'text/plain':'text/html'}))
    $('#copy span').textContent=tr('Copy')
  }
}
size.onchange=renderPNG
formats.forEach((b,i)=>b.onclick=()=>exportAs(i))
$('#export').onclick=()=>{openModal(output);exportAs(format)}
output.addEventListener('close',release)
$('#copy').onclick=async()=>{
  let success=false
  try{await navigator.clipboard.writeText(area.value);success=true}
  catch{
    area.select()
    try{success=document.execCommand('copy')}catch{}
  }
  $('#copy span').textContent=tr(success?'Copied':'Selected')
}
