// Slow noise waves drawn through an 8x8 ordered dither.
export const VERTEX_SHADER = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';

export const FRAGMENT_SHADER = `precision highp float;
uniform vec2 res, mouse; uniform float time; uniform vec3 ca, cb; uniform float strength;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*noise(p);p=p*2.03+17.1;a*=.5;}return v;}
float b2(vec2 a){a=floor(a);return fract(a.x/2.+a.y*a.y*.75);}
float b8(vec2 a){return b2(a*.25)*.0625+b2(a*.5)*.25+b2(a);}
void main(){
  vec2 uv=gl_FragCoord.xy/res.y*2.2;
  vec2 q=vec2(fbm(uv+vec2(time*.05,0.)),fbm(uv+vec2(5.2,-time*.04)));
  float n=fbm(uv+1.8*q+vec2(-time*.03,time*.02));
  float v=smoothstep(.34,.78,n);
  v*=1.-.75*smoothstep(150.,0.,distance(gl_FragCoord.xy,mouse));
  float level=floor(v*3.+b8(gl_FragCoord.xy))/3.;
  vec3 c=mix(ca,cb,smoothstep(.25,.75,q.x));
  float a=clamp(level,0.,1.)*strength;
  gl_FragColor=vec4(c*a,a);
}`;
