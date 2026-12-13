// Horizontal position spans [-1,1]. Height is measured from the top in viewport units.
export const vertex = `#version 300 es
precision highp float;
uniform int scene, weave;
uniform vec2 hand;
uniform float phase, scale, samples, strata, aspect, horizon;
out vec3 pigment;
out float flare;
const float tau=6.2831853;
float bell(float x){return exp(-x*x);}
float rand(uint a){
  a ^= a >> 16; a *= 0x7feb352du; a ^= a >> 15; a *= 0x846ca68bu; a ^= a >> 16;
  return float(a)/4294967296.;
}
float wave(float a){return .5+.5*cos(a);}
void main(){
 uint id=uint(gl_VertexID);
 float u=rand(id+3u),v=rand(id+178502u),w=rand(id+530172u),j=rand(id+902147u);
 float t=phase*tau;
 float portrait=1.-smoothstep(.66,1.32,aspect);
 float e=0.,warmth=0.,size=1.9;
 float x,y;
 flare=0.;
 if(weave==3){
   // A narrow, continuous arc and its wider, lower intensity penumbra.
   float a=mod(float(id),strata)/(strata-1.);
   x=2.2*a-1.1;
   float centre=.19*hand.x;
   float offset=x-centre;
   float light=.19*sin(t-.35)+.43*hand.x;
   float distance=float(id)/strata;
   float ring=floor(distance)-12.;
   y=horizon-.056+(.30-.105*portrait)*offset*offset+hand.y*.0312;
   y+=sign(ring)*pow(abs(ring)/12.,2.6)*.044;
   e=(.038+.42*exp(-abs(ring)*.65))*(.36+.82*bell(x*1.7)+.62*bell((x-light)*6.));
   warmth=.16+.49*bell(ring*.58)+.33*bell((x-light)*4.);
   if(a<.0001||a>.9999)e=0.;
 }else if(weave==2){
   // Near motes travel faster than the fine static background dust.
   float z=pow(w,5.);
   x=2.2*u-1.1+z*(.061*hand.x+.027*sin(t+u*21.));
   y=1.2*v-.1+z*(.041*hand.y+.018*cos(t+v*37.));
   float pulse=wave(u*713.+v*23.+t);
   size=1.+z*3.;
   warmth=.32+.67*w;
   e=(.04+.25*z)*(.26+.74*pulse);
   if(j>.981){size=10.+z*24.;e*=.074;}
   if(j>.997){size=9.+16.*w; e=1.+3.*pulse;flare=1.;}
 }else{
   float rows=scene==0?(strata<100.?66.:108.):86.;
   if(weave==1){
     v=floor(float(id)/strata)/(rows-1.);
     u=mod(float(id),strata)/(strata-1.);
     w=.55;
   }
   x=2.2*u-1.1;
   float split=round(.71*(rows-1.));
   bool lower=scene==0 && v>split/(rows-1.);
   if(scene==0) v=lower?max(0.,(v*(rows-1.)-split-1.)/(rows-split-2.)):v*(rows-1.)/split;
   float q=x-hand.x*.18;
   float z=v-.5;
   float beam=sin(t-1.6)*.64+hand.x*.36;
   float lift=hand.y*.052;
   if(scene==0){
     // Each section of the woven sheet rotates around a travelling crease.
     float k=q*(3.-.72*portrait)+.45*sin(t)+lift*4.;
     float twist=sin(3.9*q-.5+.55*cos(t)+hand.x*.7);
     float width=.085+.38*pow(abs(q),1.2);
     float crease=.11*sin(k*1.84+z*3.+.42*sin(t))+.065*sin(k*2.35-z*2.4);
     y=horizon+lift*.55+.032*sin(k*2.)+width*(z*twist*1.77+crease*2.7)+.13*q*q;
     x+=.11*z*cos(k+t)+.04*sin(k+z*4.);
     float burn=pow(wave(k*2.3+z*6.-t),5.);
     float thread=.35+.65*wave(v*39.);
     e=(.066+.51*burn+.36*pow(abs(z*2.),14.))*thread;
     e+=.19*bell((z-.32)*28.)*wave(q*4.+t);
     warmth=.26+.63*burn+.2*thread;
     if(lower){
       y=.85-.31*x*x+.13*sin(x*4.4+v*1.6+sin(t)*.65)+.25*z*x+.09*x+lift*x;
       e*=.58;
       warmth*=.77;
     }
     if(weave==1 && strata<100.)e*=1.45;
   }else if(scene==1){
     // Curvature depends on the aspect ratio, to keep the limb broad in portrait.
     float centre=.19*hand.x;
     float offset=x-centre;
     float arc=horizon-.056+(.30-.105*portrait)*offset*offset+lift*.6;
     float light=.19*sin(t-.35)+.43*hand.x;
     float caustic=bell((x-light)*5.);
     y=arc+sign(z)*pow(abs(z)*2.,4.)*(z>0.?.32:.18);
     y+=.006*(w-.5)+.007*sin(q*10.+t+v*9.);
     float band=wave(75.*v+.42*sin(t+q*9.));
     warmth=.25+.5*caustic+.29*band;
     e=(.09+.39*band+.41*caustic)*(.3+.7*w)*(1.-abs(z)*1.32);
     if(z>.22)e*=.38;
     if(id<4u){
       x=light;
       y=horizon-.056+(.30-.105*portrait)*(x-centre)*(x-centre)+lift*.6;
       size=id==0u?530.:(id==1u?182.:(id==2u?40.:104.));
       warmth=id==0u?.05:(id==1u?.33:1.);
       e=(id==0u?.2:(id==1u?.39:1.25))/samples;
       if(id==3u)flare=1.;
     }
   }else{
     // Successive planes shift with depth. Fine ridges ride on a larger silhouette.
     float a=x*(1.-.22*portrait)+.27*hand.x*z+.043*cos(t+z*4.);
     float ridge=.17*bell((a+.63-.53*z)/.21)+.14*bell((a-.69+.34*z)/.29);
     float vein=.026*sin(a*16.+v*9.)+.012*sin(a*39.-v*16.)+.006*cos(a*68.+v*5.);
     float depth=v*(.19+.105*pow(abs(x),1.8));
     y=horizon+depth-(ridge+vein)*(.67+.26*sin(9.*v+a*6.+.4*sin(t)))+.073*z*hand.y;
     float light=bell((a-beam)*3.);
     float crest=pow(wave(v*21.+a*1.9),6.);
     e=(.028+.22*crest+.43*light)*(.65+.35*wave(74.*v));
     warmth=.18+.52*crest+.49*light;
   }
   if(weave==0 && !(scene==1 && id<4u)){
     float depth=pow(w,5.);
     float scatter=scene==1?.60:.88;
     x+=(.011+.19*depth)*sin(t+v*54.+u*9.)*scatter;
     y+=(.007+.29*depth)*cos(t*.8+u*56.+j*73.)*scatter;
     e*=.31+.52*j;
     size=1.7+depth*3.;
     if(j>.975){ size=14.+32.*v;e*=.08;}
     if(j>.996){size=11.+18.*w;e*=21.;flare=1.;warmth=.94;}
   }
   e*=weave==1?1.72*scale:samples;
   if(weave==1 && (u<.0001 || u>.9999))e=0.;
 }
 // Leave the central reading area calm, while light can still pass on both sides.
 float edge=smoothstep(.49+portrait*.20,.98,abs(x));
 float mask=smoothstep(horizon+.035,horizon+.125,y)*(1.-.91*edge);
 if(scene==2)mask=(1.-smoothstep(horizon-.12,horizon-.015,y))*(1.-.8*edge);
 if(scene==0)mask*=1.-.77*smoothstep(.74,.96,y);
 e*=mix(1.,.026,mask)*smoothstep(.01,.17,y)*(1.-smoothstep(.845,1.,y));
 e*=1.-.97*bell((y-.16)*25.)*bell(x*(5.-portrait*3.2));
 pigment=mix(vec3(1.,.21,.046),vec3(1.,.88,.68),clamp(warmth,0.,1.))*e;
 gl_Position=vec4(x,1.-2.*y,0.,1.);
 gl_PointSize=max(1.,size*scale);
}`;
export const fragment = `#version 300 es
precision highp float;
in vec3 pigment;
in float flare;
out vec4 color;
uniform highp int weave;
void main(){
 if(weave==1||weave==3){color=vec4(pigment,pigment.r);return;}
 vec2 q=gl_PointCoord*2.-1.;
 float r=dot(q,q);
 float intensity=exp(-r*4.);
 if(flare>.5){
   float spikes=exp(-min(abs(q.x),abs(q.y))*35.)*exp(-r*4.);
   intensity=exp(-r*44.)+.092*exp(-r*4.)+.34*spikes;
 }
 color=vec4(pigment,pigment.r)*intensity;
}`;
