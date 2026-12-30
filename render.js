// This function also runs unchanged in the standalone HTML export.
function mount(canvas, source, config, still=false) {
  const gl=canvas.getContext('webgl',{alpha:false, antialias:false, preserveDrawingBuffer:still})
  if(!gl) throw Error(document.documentElement.lang==='ru'?'Для просмотра нужен WebGL. Включите аппаратное ускорение браузера.':'WebGL is required. Enable hardware acceleration in your browser.')
  let program, buffer
  const u={}
  function compile(type, code){
    const shader=gl.createShader(type)
    gl.shaderSource(shader,code)
    gl.compileShader(shader)
    return shader
  }
  function setSource(code){
    const next=gl.createProgram()
    const vert=compile(gl.VERTEX_SHADER,'attribute vec2 xy; void main(){gl_Position=vec4(xy,0.,1.);}')
    const frag=compile(gl.FRAGMENT_SHADER,code)
    gl.attachShader(next,vert)
    gl.attachShader(next,frag)
    gl.bindAttribLocation(next,0,'xy')
    gl.linkProgram(next)
    const ok=gl.getProgramParameter(next,gl.LINK_STATUS)
    const error=ok?'':gl.getShaderInfoLog(frag)||gl.getProgramInfoLog(next)
    gl.deleteShader(vert)
    gl.deleteShader(frag)
    if(!ok){
      gl.deleteProgram(next)
      throw Error(error)
    }
    if(program) gl.deleteProgram(program)
    program=next
    source=code
    gl.useProgram(program)
    for(const key of ['resolution','time','scale','detail','power','tint'])
      u[key]=gl.getUniformLocation(program,key)
  }
  function init(){
    buffer=gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
    gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)
    gl.enableVertexAttribArray(0)
    setSource(source)
  }
  init()
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let paused=reduced.matches, suspended=false, lost=false
  let last=0,frame=0,quality=1,slow=0,fast=0
  let color, rgb
  const api={draw,setSource,get paused(){return paused},toggle(){paused=!paused;sync()},
    suspend(value){suspended=value;sync()}}
  function draw(){
    if(lost) return
    if(config.color!==color){
      color=config.color
      rgb=color.slice(1).match(/../g).map(v=>parseInt(v,16)/255)
    }
    gl.uniform2f(u.resolution,canvas.width,canvas.height)

    gl.uniform1f(u.time,config.time)
    gl.uniform1f(u.scale,config.scale)
    gl.uniform1f(u.detail,config.detail)
    gl.uniform1f(u.power,config.power)
    gl.uniform3fv(u.tint,rgb)
    gl.drawArrays(gl.TRIANGLES,0,3)
    api.onFrame?.()
  }
  function resize(){
    if(!still){
      const w=canvas.clientWidth, h=canvas.clientHeight
      if(!w||!h)return
      const ratio=Math.min(devicePixelRatio, Math.sqrt(3200000/(w*h)))*(paused||suspended ? 1 : quality)
      const width=Math.round(w*ratio), height=Math.round(h*ratio)
      if(canvas.width!==width)canvas.width=width
      if(canvas.height!==height)canvas.height=height
    }
    gl.viewport(0,0,canvas.width,canvas.height)
    draw()
  }
  function tick(now){
    const dt=last?now-last:0
    last=now
    slow=dt>35?slow+1:Math.max(0,slow-1)
    fast=dt<21?fast+1:Math.max(0,fast-4)
    config.time+=Math.min(dt,80)*.001*config.speed
    if(slow>28 && quality>.65){
      quality=Math.max(.65,quality*.85); slow=fast=0;resize()
    }else if(fast>200 && quality<1){
      quality=Math.min(1,quality/.85);slow=fast=0;resize()
    }else draw()
    frame=requestAnimationFrame(tick)
  }
  function sync(){
    cancelAnimationFrame(frame)
    last=0
    if(document.hidden||lost)return
    resize()
    if(!paused&&!suspended) frame=requestAnimationFrame(tick)
  }
  resize()
  if(!still){
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;sync()})
    canvas.addEventListener('webglcontextrestored',()=>{lost=false;program=null;init();sync()})
    new ResizeObserver(resize).observe(canvas)
    document.addEventListener('visibilitychange',sync)
    reduced.onchange=()=>{paused=reduced.matches;sync()}
    sync()
  }
  return api
}
