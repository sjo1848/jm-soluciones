// Each vertex is a sample of the illuminated surface. No texture fetches.
export const vertex = `#version 300 es
precision highp float;
uniform int scene, weave;
uniform vec2 hand;
uniform float phase, scale, samples, strata;
out vec3 pigment;
out float flare;
const float tau=6.2831853;
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
float bell(float x){return exp(-x*x);}
float rand(uint a){
  a ^= a >> 16; a *= 0x7feb352du; a ^= a >> 15; a *= 0x846ca68bu; a ^= a >> 16;
  return float(a)/4294967296.;
}
float wave(float a){return .5+.5*cos(a);}
void main(){
 uint id=uint(gl_VertexID);
 float u=rand(id+3u),v=rand(id+178502u),w=rand(id+530172u),j=rand(id+902147u);
 float t=phase*tau, flash=sin(phase*3.141593);
 vec3 p=vec3(0.);
 float e=0., warmth=0., size=2.15;
 float dust=scene==1?step(.84,j):1.;
 float hot=step(scene==1?.997:.994,j);
 float haze=step(.981,j)*(1.-hot);
 if(scene==0){
   // Pleated silk with a half turn around an oval centreline.
   if(weave==1){
     v=floor(float(id)/strata)/77.;
     u=mod(float(id),strata)/(strata-1.);
     w=.55;hot=0.;haze=0.;dust=0.;
   }
   float a=u*tau;
   float r=v-.5;
   float fold=a*1.5+.47+.42*hand.x+.5*flash+.19*sin(3.*a-t)+.16*hand.y*cos(4.*a);
   float radius=1.+r*.82*cos(fold)+.075*sin(3.*a+.2*t);
   p=vec3(radius*cos(a),radius*sin(a),r*.96*sin(fold)+.4*sin(2.*a+.6));
   p.yz=rot(.98+.28*hand.y+.19*flash)*p.yz;
   p.xz=rot(.2+.68*hand.x+.28*sin(t))*p.xz;
   p.xy=rot(.27)*p.xy;
   p*=.81;
   float rim=pow(2.*abs(r),10.);
   float light=wave(3.*a+2.*r-t+hand.x*2.);
   e=(.023+.19*pow(light,3.)+.31*rim)*(.67+.49*p.z)*(.85+.15*w);
   e*=(.25+1.6*wave(42.*v));size=1.8;
   warmth=.15+.75*light;
 }else if(scene==1){
   // Oblate disk with foreground occultation and a limb of incandescent dust.
   float a=tau*u+t*(.24-.19*v)+hand.x;
   float R=.565+.99*pow(v,2.7);
   float angle=a-6.*R;
   R+=.022*sin(3.*angle+t)*v;
   p=vec3(cos(a)*R,(w-.5)*(.018+.18*v*v)+.022*sin(2.*angle),sin(a)*R);
   p.yz=rot(.21+.15*hand.y+.11*flash)*p.yz;
   p.xy=rot(.245+.23*hand.x)*p.xy;
   float beam=wave(angle*2.+1.7*t+hand.x);
   e=(.018+.2*pow(beam,3.)+.11*wave(v*184.))*(1.-v)*(.2+w);
   warmth=.28+.62*beam;
   if(j<.32 || id==0u || id==8u || id==9u){
     float b=tau*u+hand.x*.7+.4*sin(t);
     float edge=.546+.39*pow(v,8.);
     p=vec3(edge*cos(b),edge*sin(b),0.);
     float glint=pow(wave(b-2.4+.75*sin(t)+hand.x),23.);
     e=(.016+.68*glint+.095*wave(2.*b))*(1.-v)*(.3+w);
     warmth=.24+glint;
     // Anchor the three glow radii to the same point on the limb.
     if(id==0u || id==8u || id==9u){
       b=2.4-.75*sin(t)-hand.x;
       p=vec3(.546*cos(b),.546*sin(b),0.);
       dust=0.;hot=0.;haze=0.;
       size=id==0u?212.:(id==8u?72.:22.);
       warmth=id==0u?.07:(id==8u?.42:1.);
       e=(id==0u?.16:(id==8u?.48:1.8))/samples;
     }
   }else if(p.z<0. && length(p.xy)<.548){e=0.;}
   p.xy*=1.16;
 }else{
   // Nested ridgelines. Near strata travel further than the distant peaks.
   if(weave==1){
     v=floor(float(id)/strata)/85.;
     u=mod(float(id),strata)/(strata-1.);
     w=.55;hot=0.;haze=0.;dust=0.;
   }
   float x=(u-.5)*3.15;
   float z=v;
   float q=x+.25*hand.x*(z-.4)+.075*sin(t);
   float ridge=.51*bell((q+.52-.8*z)/.43)+.27*bell((q-.68)/.32);
   float ripple=.075*sin(q*7.+z*9.+.5*t)+.043*sin(q*14.-z*7.)+.016*sin(q*28.+z*12.);
   float height=(ridge+ripple)*(.94+.31*sin(z*6.+q*3.))-.84*z+.035+.24*hand.y*(z-.5);
   p=vec3(x,height*.88+.065,z-.5);
   float crest=pow(wave(z*14.+x*2.-1.1),8.);
   float ray=bell((x-.84*sin(t-1.7)-hand.x)/.27);
   size=1.7; e=(.028+.17*crest+.19*ray)*(.76+.24*w)*smoothstep(0.,.42,1.55-abs(x));
   warmth=.21+.53*crest+.48*ray;
 }
 float scatter=dust*(.05+.55*pow(w,6.))+.025*pow(1.-phase,4.)*(.3+dust);
 p.xy+=scatter*vec2(cos(12.*v+u*12.+t),sin(v*19.+13.*u+t));
 p.xy*=1.+p.z*.075;
 if(dust>0.) e*=.31;
 if(haze>0.){size=10.+28.*w;e*=.055;}
 if(hot>0.){size=4.+9.*w;e*=scene==1?9.:21.;e*=wave(t*2.+u*83.);warmth=1.;}
 e*=smoothstep(0.,.19,1.-abs(p.y))*smoothstep(0.,.27,1.66-abs(p.x));
 e*=scene==1?2.65:3.45;
 if(weave==1 && (u<.001||u>.999))e=0.;
 pigment=mix(vec3(1.,.16,.022),vec3(1.,.81,.58),clamp(warmth,0.,1.))*e*(weave==1?1.08*scale:samples);
 flare=hot;
 gl_Position=vec4(p.xy*vec2(.6,1.),0.,1.);
 gl_PointSize=max(1.,size*scale);
}`;
export const fragment = `#version 300 es
precision highp float;
in vec3 pigment;
in float flare;
out vec4 color;
uniform highp int weave;
void main(){
 if(weave==1){color=vec4(pigment,1.);return;}
 vec2 q=gl_PointCoord*2.-1.;
 float r=dot(q,q);
 float intensity=exp(-r*3.5);
 if(flare>.5) intensity=exp(-r*19.)+.11*exp(-r*3.);
 color=vec4(pigment*intensity,1.);
}`;
