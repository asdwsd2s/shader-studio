// GLSL ES 1.00. A standalone source is assembled for each material.
const common = `
precision highp float;
uniform vec2 resolution;
uniform float time, scale, detail, power;
uniform vec3 tint;
const float PI = 3.14159265359;
mat2 rot(float a) {return mat2(cos(a),sin(a),-sin(a),cos(a));}
float sat(float a) {return clamp(a,0.,1.);}
float hash(vec2 p) {
  vec3 z=fract(p.xyx*.1031);
  z+=dot(z,z.yzx+33.33);
  return fract((z.x+z.y)*z.z);
}
float noise(vec2 p) {
  vec2 i=floor(p), f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
             mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
vec3 spectrum(float v) {
  return .5+.5*cos(6.2831853*(v+vec3(.0,.33,.67)));
}
`
const finish = `
void main(){
  float unit = min(resolution.x,resolution.y);
  vec2 uv=(gl_FragCoord.xy-.5*resolution)/unit;
  uv+=.055*uv/(.105+dot(uv,uv));
  vec3 light=material(uv*scale,time);
  gl_FragColor=vec4(light+(hash(gl_FragCoord.xy)-.5)*.021,1.);
}`

const prism = `
vec3 material(vec2 p,float t){
  // Project a stack of translucent folds. The angle controls light and dispersion.
  p=rot(-.38+.16*sin(t*.53))*p;
  float x=p.x+.28*sin(.6*t);
  float y=p.y+.15*sin(.77*t);
  vec3 dark=vec3(.01,.014,.039)+tint*.027;
  vec3 col=dark+pow(sat(.63+.38*y-.26*x),3.)*tint*.54;
  for(int i=0;i<4;i++){
    float j=3.-float(i);
    float u=x+.37*j+.24*cos(.69*t+j+.82*y);
    float wave=.52*sin(2.17*u-.74*t+.58*cos(y*1.5+.3*t))+.11*sin(3.3*x+t);
    float v=y+power*wave+.24*j-.38;
    float w=.49+.26*cos(2.*x+.58*t+.54*j);
    float d=v/w;
    float a=atan(d);
    float phase=4.5*a-.77*t+1.83*x+2.03*j;
    float h=sat(.5+.5*cos(phase));
    float spec=pow(h,9.);
    float lift=sat(.46+.46*cos(u*2.4-.64*t+j));
    vec3 ice=mix(tint*tint,vec3(.16,.58,1.),.55*lift);
    vec3 peach=vec3(1.,.34,.075);
    vec3 base=mix(ice,peach,pow(lift,2.)*smoothstep(-1.,.55,a+.48));
    vec3 sheet=dark+base*(.09+1.18*h*h);
    sheet=mix(sheet,vec3(.99,.93,.91),.77*spec);
    sheet+=vec3(.8,.83,1.)*exp(-abs(d+.58)*34.)*.65;
    float cut=d+.47+.16*sin(3.*x+t+j);
    vec3 edge=mix(vec3(1.,.35,.08),vec3(.81,.85,1.),sat(.5+.6*sin(1.82*u+.51*t)));
    sheet=mix(sheet,edge,exp(-abs(cut)*17.));
    float freq=detail*165.;
    float fine=cos((a+.12*sin(2.*x+t))*freq);
    sheet*=.948+.052*fine;
    col=mix(col,sheet,smoothstep(-.008,.008,cut));
  }
  return col;
}`

function sourceFor(preset) {
  if(typeof preset.shader==='number') {
    return originalShader.replace('uniform int mode;', 'const int mode = '+preset.shader+';')
  }
  return common+ preset.shader + finish
}

const aurora = `
vec3 material(vec2 p,float t){
  vec3 c=vec3(.006,.018,.064)+tint*.05*pow(sat(.5-p.y),2.);
  float x=p.x+.27*sin(.55*t);
  for(int i=0;i<4;i++){
    float j=float(i);
    float u=x*.92-j*.43;
    float h=.22*sin(2.*u+t*.6)+.1*sin(5.*u-t*.39)+.06*sin(10.*u+.4*t);
    float v=p.y+.27-.13*j-h*power;
    float strands=pow(noise(vec2(u*detail*75.,t*.43+j)),2.);
    float rays=.35+.65*noise(vec2(u*detail*14.,t*.21))+.37*strands;
    float beam=exp(-abs(v)*(v>0.?4.:22.))*rays;
    c+=mix(tint,vec3(.37,.2,1.),sat(v*2.+.2*j))*beam;
  }
  float z=hash(floor(p*215.));
  return c+.65*smoothstep(.997,1.,z)*(.72+.28*sin(3000.*z+t));
}`
const singularity = `
vec3 material(vec2 p,float t){
  p=rot(-.24+.08*sin(t*.37))*p;
  float r=length(p)+.0001;
  vec2 s=p*210.;
  float stars=pow(hash(floor(s)),120.)*(.6+.4*sin(3.*t+s.x));
  vec3 c=vec3(.008,.008,.016)+stars*.45;
  vec2 lens=p*(1.-.14/(r*r));
  lens.y*=5.8;
  float radius=length(lens);
  float a=atan(lens.y,lens.x);
  float swirl=sin(a*3.+t*1.8+.8/(radius+.1));
  float threads=noise(vec2(radius*detail*57.+swirl,t*.7+swirl));
  float disc=smoothstep(.18,.39,radius)*exp(-1.65*radius)*(.72+threads);
  float ring=exp(-abs(r-.38)*28.)+.4*exp(-abs(r-.38)*7.);
  float core=exp(-abs(r-.364)*260.);
  float f=(disc*1.35+.62*ring)*(1.2-.45*p.x/r)*power;
  c+=tint*f*1.45+vec3(1.,.79,.59)*(core+f*f*.38);
  return c*smoothstep(.343,.365,r);
}`
const pool = `
vec3 material(vec2 p,float t){
  vec2 u=rot(.47)*p*2.;
  vec3 c=vec3(.012,.044,.11);
  for(int i=0;i<3;i++){
    float j=float(i);
    vec2 q=u;
    for(int k=0;k<4;k++){
      q+=.45*vec2(sin(q.y+1.2*t+.48*j),cos(q.x+t-.26*j))*power;
      q=rot(.98)*q*1.22;
    }
    float caustic=abs(.63*sin(q.x)+.37*cos(q.y));
    float edge=pow(1.-sat(caustic),6.+detail*14.);
    c+=tint*(.32+edge*.7)*(1.-caustic*.73)+vec3(.45,.61,.72)*edge*edge;
  }
  return c;
}`
const opal = `
vec3 material(vec2 p,float t){
  vec3 c=vec3(.018,.018,.029)+tint*.028;
  for(int i=0;i<5;i++){
    float j=float(i);
    float k=j*2.4+.23*t;
    vec2 center=(j==0.?0.:.82+.24*sin(j+t*.57))*vec2(cos(k),sin(k));
    vec2 q=(p-center)/(j==0.?.59:.13+.13*sin(j*3.7)*sin(j*3.7));
    float r=length(q);
    if(r<1.){
      vec3 n=vec3(q,sqrt(max(0.,1.-r*r)));
      float film=(n.z+.17*sin(4.*q.y+t+sin(3.*q.x-t))*power)*detail;
      vec3 iridescence=spectrum(film+.25*n.x);
      float edge=pow(1.-n.z,1.35);
      float shine=pow(sat(dot(n,normalize(vec3(-.7,.9,.45)))),25.);
      float light=pow(sat(dot(n,normalize(vec3(.5,-.9,.36)))),14.);
      c+=mix(tint,iridescence,.6)*(.07+.9*edge+.9*light+.65*shine)+vec3(.85)*shine;
      c+=tint*pow(sat(1.-abs(r-.96)),120.);
    }
  }
  return c;
}`
const dunes = `
vec3 material(vec2 p,float t){
  p=rot(.19)*p;
  vec3 c=mix(tint*.38,vec3(1.,.86,.65),sat(.9-p.y));
  for(int i=0;i<8;i++){
    float j=float(i);
    float x=p.x*2.+.42*t+1.79*j;
    float y=.69-.201*j+.16*power*sin(x+.95*sin(.43*t+j)+.42*sin(2.4*x));
    float depth=y-p.y;
    float ripple=sin(120.*detail*(depth+.1*sin(.6*x+p.y*3.)));
    float k=.56+.34*sin(x+.58*sin(2.4*x)+.27*t);
    vec3 sand=tint*max(.1,k-.98*depth+.05*ripple);
    sand+=vec3(1.,.85,.54)*(.34*exp(-abs(depth)*21.)+.38*pow(k,5.));
    c=mix(c,sand*(1.19-.08*j),smoothstep(-.003,.003,depth));
  }
  return c+(hash(gl_FragCoord.xy)-.5)*.065;
}`

const satin = `
vec3 material(vec2 p,float t){
  vec2 q=rot(.67)*p;
  float a=q.x*3.7+.7*cos(q.y*2.-t);
  float y=q.y*4.+power*(1.14*sin(a+.5*t)+.56*sin(2.3*a+.9*t));
  float r=sin(y+.77*sin(.52*t+q.x));
  float weft=.035*sin(detail*162.*y);
  float folds=.5+.5*cos(y+2.5*r+sin(a+t));
  float light=pow(folds,2.9)*(.7+.3*sin(a*2.-y*.5));
  vec3 c=tint*(.05+.33*folds+light+weft);
  return c+vec3(.98,.89,.75)*pow(light,3.)*.73;
}`
const tunnel = `
vec3 material(vec2 p,float t){
  p+=.14*power*vec2(sin(t),cos(t*.67));
  float r=length(p)+.002;
  float a=atan(p.y,p.x)/6.283;

  float lines=floor(30.+65.*detail);
  float sector=floor(fract(a)*lines);
  float n=hash(vec2(sector,12.));
  float rays=pow(.5+.5*cos(6.283185*lines*a),8.);
  float streak=pow(.5+.5*cos(1./(r+.03)+t*(2.+n*2.)+31.*n),10.);
  float flare=streak*rays*pow(n,2.);
  vec3 c=tint*(rays*.12+flare*2.)+vec3(.8)*flare;
  c+=tint*.08/((r+.14)*2.);
  return c*smoothstep(.06,.45,r);
}`
const eclipse = `
vec3 material(vec2 p,float t){
  float r=length(p);
  vec2 dir=p/(r+.0001);
  float h=r-.46;
  float wind=noise(dir*5.*detail+t*.6)+.47*noise(dir*16.*detail-t*.9);
  float horizon=pow(sat(dot(dir,vec2(cos(.43*t),sin(.43*t)))),9.);
  float f=exp(-max(0.,h)*(15.-6.*wind))*(.55*wind+.16+horizon)*power;
  vec3 c=tint*f + vec3(.92,.87,.72)*(.62*exp(-abs(h)*103.)+horizon*f);
  c+=tint*pow(hash(floor(p*220.)),170.)*.6;
  return c*smoothstep(-.004,.004,h)+tint*.03;
}`
const nebula = `
float clouds(vec2 p){
  float n=0.;
  float a=.53;
  for(int j=0;j<5;j++){
    n+=a*noise(p);
    p=rot(.86)*p*2.13+4.3;
    a*=.48;
  }
  return n;
}
vec3 material(vec2 p,float t){
  vec2 q=p*.98+vec2(.16*t,0.);
  float a=clouds(q*detail+2.1);
  float b=clouds(q*1.8+3.*a*power+.25*t);
  float h=clouds(p*1.7+vec2(a,b)*power*2.7);
  vec3 c=mix(tint,vec3(.2,.36,1.),b)*pow(h,3.)*3.3;
  c+=vec3(1.,.86,.68)*pow(a*b+h*.41,6.)*3.;
  float seed=hash(floor(p*185.));
  return c+pow(seed,190.)*(.62+.38*cos(seed*850.+t));
}`
const halftone = `
vec3 material(vec2 p,float t){
  float freq=12.+detail*22.;
  vec2 grid=rot(.52)*p*freq;
  vec2 cell=floor(grid)/freq;
  float v=sin(7.*cell.x+cos(cell.y*4.+t)*power*3.+t);
  float h=cos(cell.y*5.+v*1.2-t*.77);
  float d=length(fract(grid)-.5);
  float ink=.5+.25*(v+h);
  float f=1.-smoothstep(.55*ink,.55*ink+.05,d);
  return tint*(.04+f)+vec3(.03,.018,.01);
}`
const grid = `
vec3 material(vec2 p,float t){
  p=rot(.37)*p;
  float r=length(p);
  float wave=sin(7.*r-1.4*t);
  vec2 q=p*(1.+power*.22*wave);
  q+=.08*power*sin(q.yx*4.+t);
  vec2 g=abs(fract(q*(6.+detail*8.))-.5);
  float lines=1.-smoothstep(.012,.06,min(g.x,g.y));
  return tint*(.035+lines*(.77+.25*wave))+.26*pow(lines,3.)*wave*wave;
}`

// Preset order is shared by the filmstrip, keyboard navigation and the library.
const families=['Оптика','Природа','Космос','Графика']
const presets=[
  ['Prism Flow',prism,0,'#8256ff',1.92,1.1,1,.32,'Рёбра','Изгиб'],
  ['Liquid Chrome',0,0,'#528cff',2.55,1.48,1.55,.55],
  ['Solar Drift',singularity,2,'#ff7638',1.68,1.12,1.13,.55,'Структура','Сияние'],
  ['Aurora',aurora,1,'#36ffbd',1.74,.9,.98,.52,'Лучи','Высота'],
  ['Fluted Glass',1,0,'#c694ff',1.18,1.1,.9,.46],
  ['Red Satin',satin,1,'#ff2444',1.35,1.21,.86,.44,'Плетение','Складки'],
  ['Tidal Pool',pool,1,'#36bada',1.7,1.5,1.14,.37,'Резкость','Волны'],
  ['Contour',2,3,'#ff6b35',1.38,1.25,1.1,.35],
  ['Opal',opal,0,'#c794ff',1.81,1.2,1.26,.7,'Спектр','Перелив'],
  ['Dunes',dunes,1,'#ff904f',1.69,.84,.94,.38,'Рябь','Высота'],
  ['Warp Grid',grid,3,'#bfff4c',1.72,.56,.88,.49,'Сетка','Изгиб'],
  ['Eclipse',eclipse,2,'#719aff',1.64,.93,1.15,.62,'Корона','Сияние'],
  ['Soft Grain',3,3,'#5bd5b8',1.5,1,.87,.42],
  ['Hyperdrive',tunnel,2,'#cb75ff',1.84,1.15,.94,.82,'Плотность','Смещение'],
  ['Halftone',halftone,3,'#ffe04a',1.38,.65,.91,.6,'Точки','Изгиб'],
  ['Nebula',nebula,2,'#ee4b92',2.38,1.23,1.19,.31,'Облака','Глубина']
].map(([name,shader,family,color,scale,detail,power,speed,texture='Детали',shape='Искажение'])=>({
  name,id:name.toLowerCase().replaceAll(' ','-'),shader,family,
  defaults:{color,scale,detail,power,speed,time:0},texture,shape
}))
