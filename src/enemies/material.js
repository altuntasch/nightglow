// Instanced shell material (patched MeshStandard/Physical) and the translucent membrane + glow pass.
import * as THREE from 'three';

const NOISE = /* glsl */`
float h31(vec3 p){p=fract(p*vec3(.1031,.11369,.13787));p+=dot(p,p.yzx+19.19);return fract((p.x+p.y)*p.z);}
float vnoise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float dissolveN(vec3 p){return vnoise(p*5.)*.65+vnoise(p*13.)*.35;}
vec2 h22(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*438.5453);}
vec3 worley(vec2 p,float j){vec2 c=floor(p),f=fract(p);float d=9.,id=0.,d2=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),h=h22(c+g);vec2 q=g+.5+(h-.5)*j-f;float e=length(q);if(e<d){d2=d;d=e;id=h.x;}else if(e<d2)d2=e;}return vec3(d,d2,id);}
float edge(float a,float x){float w=fwidth(x)*.75+1e-4;return smoothstep(a-w,a+w,x);}
vec3 film(float x){return .5+.5*cos(6.2832*(x+vec3(0.,.33,.67)));}
`;

const VHEAD = /* glsl */`
attribute vec3 aCol,aEmi; attribute vec4 aMat,aPat,aAnim; attribute vec4 iA,iB,iC;
uniform float uT;
varying vec3 vCol,vEmi,vObj; varying vec4 vMat; varying vec3 vPat; flat varying float vPid; varying vec4 vFx;
#define A aAnim
#define PH iB.z
#define CH iC.y
#define T (uT+iB.z)
mat2 r2(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);} // rotates counter-clockwise
vec3 deform(vec3 p){
//ANIM
return p;}
vec3 rotI(vec3 p){float c=cos(iB.y),s=sin(iB.y);p=vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);p.xy=r2(iB.x)*p.xy;return p;}
void setVar(){vCol=aCol;vEmi=aEmi;vMat=aMat;vPat=aPat.yzw;vPid=aPat.x;vObj=position;vFx=vec4(iC.xyz,iB.w);}
vec3 defN(vec3 dp,vec3 n){vec3 t=normalize(abs(n.z)<.9?cross(n,vec3(0,0,1)):cross(n,vec3(1,0,0)));vec3 b=cross(n,t);
 vec3 q=cross(deform(position+t*.008)-dp,deform(position+b*.008)-dp);float l=length(q);return l>1e-9?q/l:n;}
`;

const FHEAD = /* glsl */`
uniform float uT,uFill,uRimK; uniform vec3 uRim;
varying vec3 vCol,vEmi,vObj; varying vec4 vMat; varying vec3 vPat; flat varying float vPid; varying vec4 vFx;
` + NOISE + /* glsl */`
const vec3 BRASS=vec3(1.,.60,.23); const vec3 AMBER=vec3(1.,.46,.09);
`;

// surface pattern: alters alb/emi/rg/mt/ir and writes a height
const PATTERN = /* glsl */`
vec3 alb=vCol,emi=vEmi;float rg=vMat.x,mt=vMat.y,ir=vMat.z,hgt=0.,wire=0.;
vec2 puv=vPat.yz;vec2 fw=fwidth(puv);float aa=1.-smoothstep(.07,.26,max(fw.x,fw.y));int pid=int(vPid+.5);float amt=vPat.x;
#if QUAL>0
if(aa>0.){
 if(pid==1){vec2 g=puv;float r=floor(g.x);g.y+=.5*mod(r,2.);vec2 f=fract(g)-vec2(0.,.5);float d=length(f*vec2(.85,1.));
  float s=smoothstep(.62,.46,d)*(1.-.75*f.x)*smoothstep(0.,.3,f.x);hgt=s*.5*aa;alb*=mix(1.,.55+.75*s,aa*amt);rg=mix(rg,rg+.18*(1.-s),aa);
  ir*=mix(1.,.6+.8*fract(sin(dot(floor(g),vec2(12.9,78.2)))*437.5),aa);}
 else if(pid==2){vec2 c=floor(puv),f=fract(puv)-.5;vec2 j=fract(sin(vec2(dot(c,vec2(127.1,311.7)),dot(c,vec2(269.5,183.3))))*438.5);
  float d=length(f-(j-.5)*.5),rr=.42*j.x*j.y;float s=smoothstep(rr+.02,rr*.3,d)*smoothstep(.12,.2,rr);hgt=s*rr*aa*.8;alb*=1.+aa*amt*(s*1.3-.12);rg=mix(rg,rg*.7,s*aa);}
 else if(pid==3){float s=.5+.5*cos(6.2832*puv.x);s=pow(s,.6);hgt=s*.5*aa;alb*=mix(1.,.5+.7*s,aa*amt);}
 else if(pid==5){float w=puv.x+.12*sin(puv.y*6.2832)+.08*sin(puv.y*18.+puv.x*2.);float s=fract(w);s=smoothstep(0.,.7,s)*smoothstep(1.,.80,s);
  hgt=s*.35*aa;alb*=mix(1.,.72+.4*s,aa*amt);ir*=mix(1.,.7+.6*s,aa);}
}
#endif
if(pid==7){vec2 f=fract(puv)-.5;vec2 a2=fw*1.2;float d=length(f);float s=smoothstep(.3+a2.y,.12,d);float k=mix(.22,s,aa);
 emi*=k*1.6;alb*=mix(1.,.6,s*aa);hgt=s*.4*aa;}
float eyeM=0.;
`;

const FRAG_EMIT = /* glsl */`
{vec3 V=normalize(vViewPosition);float ndv=clamp(dot(normal,V),0.,1.);
 float fr=1.-ndv;float rim=fr*fr;rim*=rim*(.6+.4*fr);
 if(pid==4){float r=vPat.y,a=vPat.z*6.2832;float pw=abs(vPat.x);float pr=vPat.x<0.?pw*(.35+.65*abs(sin(a))):pw;
  float e=.015+fwidth(r)*.7;float iris=smoothstep(.74+e,.74-e,r);float pup=smoothstep(pr-e,pr+e,r);
  float st=.6+.4*sin(a*17.+sin(a*7.)*2.)*smoothstep(pr,.7,r);float ring=smoothstep(.07,.0,abs(r-pr-.05));
  vec3 ic=vEmi*.55*(st*(.35+.65*smoothstep(.74,pr,r))+ring*1.4);
  emi=mix(vec3(0.),ic*pup,iris);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.004),iris);}
 if(pid==6){float c=pow(ndv,1.4);float n=sin(vObj.x*21.+uT*1.3)*sin(vObj.y*17.-uT*1.7)*sin(vObj.z*19.+uT)*.5+.5;
  emi*=(.3+c*1.05)*(.78+.44*n);emi+=max(max(emi.r,emi.g),emi.b)*c*c*c*.28;}
 float tint=vFx.w;float el=max(max(emi.r,emi.g),emi.b);
 emi=mix(emi,mix(el*mix(AMBER,vec3(1.,.72,.34),smoothstep(1.5,5.,el))*1.05,emi*1.1,smoothstep(.9,2.,el)*.8),tint);
 vec3 rc=mix(uRim,vec3(.62,.80,1.25),tint);
 float pulse=.75+.25*sin(uT*21.);
 emi*=1.3+vFx.y*3.4*pulse;emi+=el*vFx.y*.35*pulse;
 float up=.55+.45*clamp(normal.y*.8+normal.x*-.35+.3,0.,1.);
 totalEmissiveRadiance=emi;
 totalEmissiveRadiance+=rc*rim*uRimK*up*vMat.w*(1.+vFx.y*1.3);
 totalEmissiveRadiance+=diffuseColor.rgb*uFill*vMat.w*(.22+.38*clamp(normal.z*.6+normal.y*.5+.1,0.,1.));
 float ph=ndv*1.15+vObj.y*.35+vObj.x*.22+sin(vObj.y*3.+vObj.z*4.)*.12;
 filmC=film(ph);
 totalEmissiveRadiance+=filmC*ir*(1.-tint*.85)*(.006+.16*fr*fr*fr)*uFill*vMat.w;}
`;

const DISS = /* glsl */`
float dg=0.;if(vFx.z<.999){float n=dissolveN(vObj+vec3(7.3,1.1,3.7))*.9+.05;float th=1.-vFx.z;if(n<th)discard;dg=smoothstep(.13,.0,n-th)*smoothstep(0.,.06,th);}
`;

function head(anim) { return VHEAD.replace('//ANIM', anim || ''); }

export function shellMaterial(S, shared, quality) {
  const phys = quality >= 2;
  const m = phys ? new THREE.MeshPhysicalMaterial({ clearcoat: S.coat ?? .7, clearcoatRoughness: .12 }) : new THREE.MeshStandardMaterial();
  m.envMapIntensity = S.env ?? 1.25;
  const q = Math.min(quality, 2);
  m.onBeforeCompile = sh => {
    sh.uniforms.uT = shared.uT; sh.uniforms.uRim = { value: new THREE.Color(...S.rim) }; sh.uniforms.uRimK = { value: S.rimK ?? 1.5 }; sh.uniforms.uFill = { value: S.fill ?? 1 };
    sh.vertexShader = head(S.anim) + sh.vertexShader
      .replace('#include <beginnormal_vertex>', 'setVar();vec3 dP0=deform(position);vec3 objectNormal=rotI(defN(dP0,normal));')
      .replace('#include <begin_vertex>', 'vec3 transformed=rotI(dP0)*iA.w+iA.xyz;');
    sh.fragmentShader = `#define QUAL ${q}\n` + FHEAD + `vec3 filmC=vec3(0.);
vec3 pertN(vec3 sp,vec3 N,float h,float k,float fd){vec3 sx=dFdx(sp),sy=dFdy(sp);vec3 r1=cross(sy,N),r2=cross(N,sx);float det=dot(sx,r1)*fd;
 vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2)*k;return normalize(abs(det)*N-g);}
` + sh.fragmentShader
      .replace('#include <color_fragment>', PATTERN + `
{vec3 o=vObj;${S.mark || ''}}` + `
 {float tl=vFx.w;if(tl>0.){float lum=sqrt(dot(alb,vec3(.30,.45,.25)));float lv=smoothstep(.10,.62,lum);
  vec3 br=mix(mix(vec3(.020,.012,.030),vec3(.20,.065,.020),smoothstep(0.,.35,lv)),BRASS*.86,smoothstep(.25,.95,lv));
  vec3 o=vObj;vec2 gl=vec2(abs(fract(o.y*3.2+.5)-.5),abs(fract(abs(o.x)*3.2)-.5));vec2 gw=fwidth(o.xy)*3.2+.001;float nt=pid==4||pid==6?0.:1.;
  float w=max(1.-smoothstep(.022,.022+gw.y*1.5,gl.x),1.-smoothstep(.022,.022+gw.x*1.5,gl.y))*nt*(1.-smoothstep(.05,.14,max(gw.x,gw.y)));
  float rv=length(vec2(gl.x-.09,gl.y-.09));float rvt=(1.-smoothstep(.030,.030+gw.y,rv))*nt*(1.-smoothstep(.03,.08,gw.y));
  br*=1.-.8*w;br=mix(br,BRASS,rvt);emi+=AMBER*w*.12*tl;hgt=mix(hgt,hgt*.5-w*.08+rvt*.12,tl);alb=mix(alb,br,tl);mt=mix(mt,pid==4||pid==6?0.:.85,tl);rg=mix(rg,.24+.2*w+.12*(1.-lv),tl);}}
 diffuseColor.rgb=alb;` + DISS)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(rg,.04,1.);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=mt;')
      .replace('#include <normal_fragment_maps>', '#if QUAL>0\nnormal=pertN(-vViewPosition,normal,hgt,.03,faceDirection);\n#endif')
      .replace('#include <emissivemap_fragment>', FRAG_EMIT)
      .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>
 material.specularColor=mix(material.specularColor,filmC*filmC*.42+.03,clamp(ir*.8,0.,1.)*(1.-vFx.w));`)
      .replace('#include <opaque_fragment>', `
 {float nv=clamp(dot(normal,normalize(vViewPosition)),0.,1.);float hr=1.-nv;outgoingLight=mix(outgoingLight,min(outgoingLight,vec3(1.6))*1.3+vec3(1.9,2.15,2.4)*(.13+.14*nv+.75*hr*hr),clamp(vFx.x,0.,1.)*.95);
 outgoingLight+=mix(uRim+.06,vec3(1.,.5,.14),vFx.w)*dg*4.;outgoingLight*=vMat.w*.35+.65;}
 #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'deep-shell-' + S.key + '-' + q + (phys ? 'p' : 's');
  return m;
}

export function membraneMaterial(S, shared) {
  return new THREE.ShaderMaterial({
    uniforms: { uT: shared.uT, uRim: { value: new THREE.Color(...S.rim) }, uFill: { value: S.fill ?? 1 }, uRimK: { value: 1 } },
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
    vertexShader: head(S.anim) + /* glsl */`varying vec3 vN,vV;
void main(){setVar();vec3 dP=deform(position);
 if(aPat.x>19.5){vec4 mv=viewMatrix*vec4(rotI(dP)*iA.w+iA.xyz,1.);mv.xyz+=normalize(-mv.xyz)*.25*iA.w;mv.xy+=normal.xy*iA.w;vN=vec3(0,0,1);vV=-mv.xyz;gl_Position=projectionMatrix*mv;}
 else{vN=(viewMatrix*vec4(rotI(defN(dP,normal)),0.)).xyz;vec4 mv=viewMatrix*vec4(rotI(dP)*iA.w+iA.xyz,1.);vV=-mv.xyz;gl_Position=projectionMatrix*mv;}}`,
    fragmentShader: FHEAD + /* glsl */`varying vec3 vN,vV;
void main(){
 float tint=vFx.w;vec3 emi=vEmi;float el=max(max(emi.r,emi.g),emi.b);float pulse=.75+.25*sin(uT*21.);
 emi=mix(emi,el*AMBER*1.1,tint);emi*=1.+vFx.y*2.4*pulse;
 if(vPid>19.5){float d=length(vPat.yz);float g=max(0.,1.-d);g=g*g*g*.8+g*.12;gl_FragColor=vec4(1.5*emi*g*vFx.z*(1.-vFx.x*.5),0.);}
 else{
 vec3 N=normalize(vN),V=normalize(vV);float ndv=abs(dot(N,V));float fr=1.-ndv;fr*=fr;
 float a=vMat.x,k=vMat.y,ir=vMat.z;vec3 alb=mix(vCol,dot(vCol,vec3(.35,.45,.2))*vec3(2.,1.1,.4)+vec3(.05,.02,.0),tint);
 float rib=0.;
 if(vPid>7.5&&vPid<8.5){float fu=abs(fract(vPat.y)-.5)*2.;float w=fwidth(vPat.y)*2.;rib=smoothstep(1.-.16-w,1.,fu)*(1.-smoothstep(.5,1.2,w));
  float f2=abs(fract(vPat.y*3.)-.5)*2.;rib+=.25*smoothstep(.8,1.,f2)*(1.-smoothstep(.2,.7,w));rib*=vPat.x;}
 if(vPid>8.5&&vPid<9.5){vec2 f=fract(vPat.yz)-.5;float w=max(fwidth(vPat.y),fwidth(vPat.z));rib=smoothstep(.32,.05,length(f))*(1.-smoothstep(.3,.8,w))*vPat.x;}
 vec3 L=alb*(.55+.45*clamp(N.y*.5+.5,0.,1.))*uFill;
 vec3 fc=film(ndv*1.3+vObj.y*.5+vObj.x*.3);
 a=clamp(a+fr*.35*k+rib*.12,0.,.96);
 vec3 c=L*a+emi*(.35+k*fr+rib*1.5)+mix(uRim,vec3(1.,.55,.17),tint)*fr*k*.35*(1.+vFx.y*1.5)+fc*ir*(1.-tint*.8)*(.05+fr*.5);
 float dg=0.;if(vFx.z<.999){float n=dissolveN(vObj+vec3(7.3,1.1,3.7))*.9+.05;float th=1.-vFx.z;if(n<th)discard;dg=smoothstep(.13,.0,n-th)*smoothstep(0.,.06,th);}
 c=mix(c,c*1.25+vec3(1.2,1.35,1.5)*max(a,.25)*(.4+.8*fr),clamp(vFx.x,0.,1.)*.85)+mix(uRim+.06,vec3(1.,.5,.14),tint)*dg*2.5;
 gl_FragColor=vec4(c,a);}
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`
  });
}
