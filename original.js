// Coordinates are normalized to the short side of the viewport.
const originalShader = `
precision highp float;
uniform vec2 resolution;
uniform float time, scale, detail, power;
uniform vec3 tint;
uniform int mode;

float hash(vec2 p){
  vec3 p3 = fract(p.xyx * .1031);
  p3 += dot(p3,p3.yzx + 33.33);
  return fract((p3.x+p3.y)*p3.z);
}

vec3 studio(vec2 p){
  float a = sin(2.0*p.x + p.y)*.38 + cos(p.x-2.4*p.y)*.32;
  float h = p.y + a;
  float key = smoothstep(-.32,.26,h) * (1.-smoothstep(.27,.36,h));
  float rim = exp(-abs(h+.38)*9.);
  float soft = .5+.5*cos(5.*p.x+2.*h);
  vec3 base = vec3(.012,.021,.047)+tint*(.065+.24*soft);
  base *= .24+.76*smoothstep(-.19,.3,h);
  base += tint*(key*.88 + rim*.88 + .45*smoothstep(.48,1.4,h));
  base += vec3(1.)*(pow(key,6.)*.78 + .8*pow(rim,4.) + .68*exp(-abs(h-1.13)*5.));
  return base;
}
vec2 field(vec2 p,float t){
  vec2 q=p;
  for(int i=0;i<5;i++){
    float j=float(i)+1.;
    float k=1.+j*detail*.48;
    q+=power*.57/j*vec2(sin(k*q.y+t*.67+j),cos(k*q.x-t*.52+j));
    q=mat2(.8,.6,-.6,.8)*q;
  }
  return q;
}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*resolution)/min(resolution.x,resolution.y);
  vec2 p=uv*scale + .19*uv/(.19+dot(uv,uv));
  float t=time+1.6;
  vec2 q=field(p,t);
  vec3 col;
  if(mode==0){
    col=studio(q*1.24);
  }else if(mode==1){
    float x=p.x*18.;
    float lens=asin(clamp(fract(x)-.5,-.499,.499)*2.);
    vec2 g=field(p+vec2(.14*lens,.03*lens),t);
    col=studio(g)*(.76+.2*cos(lens));
    col+=vec3(.8)*pow(abs(lens)*.64,6.);
  }else if(mode==2){
    float v=sin(q.x*2.3+q.y+t)+.55*cos(q.y*4.-t);
    float line=.5+.5*cos(45.*v);
    col=tint*(.09+.36*v*v+.48*pow(line,5.))+vec3(.65)*pow(abs(v)*.64,7.);
  }else{
    float v=.5+.5*sin(q.x*2.7+t+cos(q.y*2.));
    col=mix(tint*.05,tint,v*v);
    col+=vec3(.93,.82,.74)*pow(.5+.5*cos(q.y*2.-t),4.)*.84;
    col+=(hash(gl_FragCoord.xy)-.5)*.13;
  }
  col+=(hash(gl_FragCoord.xy)-.5)*.027;
  gl_FragColor=vec4(col,1.);
}`

