import { mobileArtwork } from './mobile-layout.js';

const TAU = Math.PI * 2;
const MODE = 10;
const DUR = [1.05, 1.5, 1.15, 1.35, 1.1, 1.5, 1.5, 1.8, 1.6, 2.4];
const IB = 2.7;

const VS = `#version 300 es
uniform vec4 uRect,uAff; uniform vec2 uFrame,uAffY,uBleed; uniform float uUseAff; uniform vec2 uPivot,uTr,uIA,uIP; uniform float uRot,uScl; uniform vec3 uIE;
out vec2 vUv; out vec2 vFc;
void main(){vec2 c=vec2(gl_VertexID&1,(gl_VertexID>>1)&1);
  vec2 p=uUseAff>.5?uAff.xy+c.x*uAff.zw+c.y*uAffY:uRect.xy+c*uRect.zw;
  p+=(2.*c-1.)*uBleed;
  vec2 d=(p-uPivot)*uScl; float cs=cos(uRot),sn=sin(uRot);
  p=uPivot+vec2(cs*d.x-sn*d.y,sn*d.x+cs*d.y)+uTr;
  // mở đầu: khối bay từ điểm uIP về chỗ, phóng từ 0 lên (uIE = tiến độ vị trí, tỉ lệ, góc)
  vec2 a2=uIP+uIE.x*(uIA-uIP); d=(p-uIA)*uIE.y; cs=cos(uIE.z); sn=sin(uIE.z);
  p=a2+vec2(cs*d.x-sn*d.y,sn*d.x+cs*d.y);
  vUv=c; vFc=p; gl_Position=vec4((p/uFrame*2.-1.)*vec2(1.,-1.),0.,1.);}`;

const FS = `#version 300 es
precision highp float;
in vec2 vUv; in vec2 vFc; out vec4 o;
uniform sampler2D uTex,uLut; uniform vec2 uFrame; uniform float uRow,uRows,uSc,uOff,uColor,uWarp,uT,uSeed,uPh0,uKr,uKt;
uniform vec2 uClick,uM; uniform vec4 uRect,uClip; uniform float uFace,uCell,uGK,uZig,uPR,uCone,uAng,uRev,uIM,uQ,uWR,uBias; uniform vec2 uWT; uniform vec4 uCGp,uCGv,uCGp2,uCGv2,uAffB,uAff; uniform vec2 uAffBY,uAffY; uniform float uFlip,uRowB,uAngB,uProw,uParRow,uPh0P,uProc,uBT;
const float TAU=6.2831853;
float rand3(vec3 p){vec3 q=fract(p*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float grain(){
  vec2 cell=floor(gl_FragCoord.xy/uCell);
  return (rand3(vec3(cell,uSeed))+rand3(vec3(cell+71.,uSeed+977.))-1.)*uGK;
}
float tri(float x){return 1.-abs(mod(x,2.)-1.);}
float coneG(vec2 q,vec4 P,vec4 V,float ang){
  vec2 s2=vec2(.50475*q.y+.5,-.5*q.x+.75);
  float ta=fract(atan(s2.y-.5,s2.x-.5)/6.2831853+ang+1.);
  float W=.16, ts=ta>.5?ta-1.:ta;
  float gL=mix(V.z,V.w,clamp((1.-W-P.z)/(P.w-P.z),0.,1.));
  float gR=mix(V.x,V.y,clamp((W-P.x)/(P.y-P.x),0.,1.));
  float g0=ta<=P.y?mix(V.x,V.y,clamp((ta-P.x)/(P.y-P.x),0.,1.)):ta<=P.z?mix(V.y,V.z,(ta-P.y)/(P.z-P.y)):ta<=P.w?mix(V.z,V.w,(ta-P.z)/(P.w-P.z)):V.w;
  float g=abs(ts)<W?mix(gL,gR,smoothstep(-W,W,ts)):g0;
  return g<=.0031308?g*12.92:1.055*pow(g,1./2.4)-.055;}
vec3 introCol(vec3 col){
  if(uIM==1.||uIM==3.||uIM==7.){float Y=dot(col,vec3(.3,.59,.11));float k=clamp(uQ*1.6-(1.-Y)*.6,0.,1.);k*=k*(3.-2.*k);col=mix(vec3(Y*Y*.3+.012),col,k);}
  if(uIM==6.){float Y=dot(col,vec3(.3,.59,.11));col=mix(vec3(Y*.85),col,smoothstep(.25,1.,uQ));}
  return col;}
void main(){
  vec2 uv=vUv;
  if(uProc>.5){ // nền Figma 218:2715 dựng lại bằng toán: dải dọc + 3 vệt tối elip (opacity .4) → gradient map → soft light #494949
    vec2 pp=uRect.xy+vUv*uRect.zw-uFrame*.5+vec2(960.,350.);
    vec2 E=vec2(pp.x,pp.y)*(2500./1920.)+vec2(0.,433.);
    float T=TAU*uBT/24.;
    float v=E.y/1894.4-.024*sin(T)-.012*sin(2.*T+1.);
    float g=v<.58574?mix(0.,27./255.,clamp(v/.58574,0.,1.)):mix(27./255.,1.,clamp((v-.58574)/.41426,0.,1.));
    for(int k=0;k<3;k++){
      vec2 C; vec2 R;
      if(k==0){C=vec2(1250.+70.*sin(T+.6),587.83);R=vec2(323.47*(1.+.10*sin(2.*T+1.3)),1306.6);}
      else if(k==1){C=vec2(-42.978+90.*sin(T+2.4),868.78+40.*sin(2.*T));R=vec2(709.*(1.+.07*sin(T+4.)),1214.8);}
      else {C=vec2(2294.8-90.*sin(T+4.2),1271.-40.*sin(2.*T+2.));R=vec2(680.28*(1.+.07*sin(T+1.)),1165.6);}
      float t=length((E-C)/R);
      float c,a;
      if(k==0){
        a=t<.12097?1.:t<.17591?mix(1.,.9375,(t-.12097)/.05494):t<.23085?mix(.9375,.875,(t-.17591)/.05494):t<.34073?mix(.875,.75,(t-.23085)/.10988):t<.56048?mix(.75,.5,(t-.34073)/.21975):mix(.5,0.,clamp((t-.56048)/.43952,0.,1.));
        c=102.*(1.-a)/255.;
      } else {
        float o0=k==1?.099074:.37616, sp=k==1?.45046:.31192;
        float u=clamp((t-o0)/(1.-o0),0.,1.);
        float uu=u*(1.-o0)/sp;
        a=t<o0?1.:uu<1.?1.-.5*uu:mix(.5,0.,clamp((t-o0-sp)/(1.-o0-sp),0.,1.));
        c=190.*(1.-a)/255.;
      }
      a*=.4; g=g*(1.-a)+c*a;
    }
    float L=g<=.0031308?g*12.92:1.055*pow(g,1./2.4)-.055;
    float t0=clamp(L-.085*sin(T)+grain()*uSc,0.,1.);
    vec3 col=texture(uLut,vec2((t0*255.+.5)/256.,(uRow+.5)/uRows)).rgb;
    col=pow(col,vec3(1.33));
    o=vec4(col,1.); return;}
  if(uWarp>0.) uv.x+=uWarp/uRect.z*sin(TAU*(uv.y*1.6-uT*2.))*smoothstep(0.,.15,uv.y)*(1.-smoothstep(.85,1.,uv.y));
  // Determine the mip footprint while neighbouring fragments are still active.
  vec4 s=texture(uTex,uv,uBias);
  vec2 texels=uv*vec2(textureSize(uTex,0));
  float footprint=max(length(dFdx(texels)),length(dFdy(texels)));
  vec2 fw=max(fwidth(vFc),vec2(1e-3));
  vec2 e2=min(vFc-uClip.xy,uClip.zw-vFc)/fw;
  float cov=clamp(min(e2.x,e2.y)+.5,0.,1.);
  if(cov<=0.||s.a<=.002||any(lessThan(uv,vec2(0)))||any(greaterThan(uv,vec2(1)))){
    o=vec4(0.); return;
  }
  float a0=s.a; vec3 un=s.rgb/a0;
  float cw=0.,gB=0.;
  if(uCone>.5){
    vec2 s2=vec2(.50475*vUv.y+.5,-.5*vUv.x+.75);
    float ta=fract(atan(s2.y-.5,s2.x-.5)/TAU+uAng+1.);
    float g=texture(uLut,vec2(ta*255./256.+.5/256.,(uProw+.5)/uRows)).r;
    un=vec3(g<=.0031308?g*12.92:1.055*pow(g,1./2.4)-.055);
  }
  float A=(uColor>.5?a0:smoothstep(0.,.55,a0))*cov;
  A*=smoothstep(uRev-7.,uRev+7.,vFc.y);
  if(uIM==2.||uIM==3.){float dd=dot(vFc-uWT,vec2(.7071,-.7071));float fr=uQ*(uWR+90.);A*=smoothstep(fr,fr-90.,dd);}
  if(uIM==4.||uIM==6.)A*=smoothstep(0.,.45,uQ);
  if(uIM==7.)A*=smoothstep(0.,.6,uQ);
  if(uIM==8.)A*=smoothstep(0.,.5,uQ);
  if(uIM>=10.){float x=uWR-distance(vFc,uWT);A*=smoothstep(-60.,uIM==11.?340.:240.,x);}
  if(uIM==9.){float d9=distance(vFc,uFrame*.5);float f9=uQ*(length(uFrame)*.5+278.);A*=smoothstep(f9,f9-240.,d9);}
  if(uIM==5.){float th=rand3(vec3(floor(gl_FragCoord.xy/max(uCell,1.)),5.));A*=smoothstep(th-.06,th+.06,uQ*1.12-.04);}
  if(A<=.002){o=vec4(0.); return;}
  float noise=grain();
  vec2 fp=vFc+uM*vec2(140.,60.);
  float u=(fp.x+fp.y*.55)/(uFrame.x+uFrame.y*.55); float c=fract(uT)*1.6-.3;
  float sweepDist=(u-c)/.045;
  float sweep=exp(-sweepDist*sweepDist);
  float d=distance(vFc,uClick)/uFrame.x;
  float ringDist=(d-uKr)/.05;
  float ring=uKt>0.?exp(-ringDist*ringDist):0.;
  float ph=uKt>0.?2.*smoothstep(0.,.35,uKr-d):0.;
  if(uIM>=10.){
    float x=uWR-distance(vFc,uWT);
    float env=uQ*exp(-max(x,0.)/(uIM==11.?800.:550.))*smoothstep(-80.,80.,x);
    ph+=env*.32*sin(x*.017);
    ring+=env*.22*(.5+.5*cos(x*.017));}
  float sc=uSc*(1.+3.*ring)*(uIM==5.?1.+(1.-uQ)*8.:1.);
  if(uColor>.5){
    if(uFace>.5){
      vec4 base=textureLod(uTex,uv,max(2.5,log2(max(footprint,1.))+uBias));
      if(base.a>.002)un=base.rgb/base.a;
    }
    if(uZig>.5){
      vec2 SZ=vec2(381.,356.), P=vUv*SZ, D=vec2(.9511,.3090), Nn=vec2(-.3090,.9511);
      vec2 C0=vec2(159.2,118.7), C1=vec2(121.,236.1); float HL=102.6, RM=62.;
      float u0=dot(P-C0,D), v0=dot(P-C0,Nn), u1=dot(P-C1,D), v1=dot(P-C1,Nn);
      float r0=max(RM*(1.-abs(u0)/HL),1e-3), r1=max(RM*(1.-abs(u1)/HL),1e-3);
      bool lo=abs(v1)/r1<abs(v0)/r0;
      vec2 C=lo?C1:C0; float uu=lo?u1:u0, vv=lo?v1:v0, rr=lo?r1:r0;
      float phi=.224*TAU*sin(TAU*(uT+(lo?.35:0.)))*(lo?-1.:1.);
      float th=asin(clamp(vv/rr,-1.,1.));
      float ta=asin(sin(th-phi));
      float row=uPR+(lo?2.:0.)+(uu<0.?0.:1.);
      vec3 pc=texture(uLut,vec2((ta/3.14159+.5)*255./256.+.5/256.,(row+.5)/uRows)).rgb;
      float lg=dot(un,vec3(.2126,.7152,.0722)), lp=dot(texture(uLut,vec2((th/3.14159+.5)*255./256.+.5/256.,(row+.5)/uRows)).rgb,vec3(.2126,.7152,.0722));
      pc=clamp(pc+(pc-vec3(.5,.6,.5))*.4,0.,1.);
      un=pc*clamp(mix(1.,lg/max(lp,.02),.5),.7,1.3);
    }
    vec3 col=un*(1.+.35*sweep+.6*ring)+noise*(uFace>.5?sc:.15);
    col=introCol(col); o=vec4(col*A,A); return;}
  float l=un.r+.10*sweep-.07*dot(uM,vFc/(uFrame*.5)-1.);
  float scat=noise*sc;
  float t=clamp(l+(uCone>.5?0.:scat)-uOff-uPh0,0.,1.);
  t=tri(t+ph+(uIM==6.?(1.-smoothstep(0.,1.,uQ))*1.6:0.));
  vec3 col=texture(uLut,vec2((t*255.+.5)/256.,(uRow+.5)/uRows)).rgb;
  if(uCone>.5){
    vec3 e=mix(col*12.92,1.055*pow(max(col,0.),vec3(1./2.4))-.055,step(.0031308,col));
    float tp=tri(clamp(dot(e,vec3(.2126,.7152,.0722))+scat-uPh0P,0.,1.)+ph);
    col=texture(uLut,vec2(tp*255./256.+.5/256.,(uParRow+.5)/uRows)).rgb;}
  if(cw>0.){
    float lB=gB+.10*sweep-.07*dot(uM,vFc/(uFrame*.5)-1.);
    float tB=tri(clamp(lB+scat-uOff-uPh0,0.,1.)+ph+(uIM==6.?(1.-smoothstep(0.,1.,uQ))*1.6:0.));
    col=mix(col,texture(uLut,vec2((tB*255.+.5)/256.,(uRowB+.5)/uRows)).rgb,cw);}
  col=introCol(col);
  o=vec4(col*A,A);
}`;

const VS2 = `#version 300 es
out vec2 vUv;void main(){vec2 c=vec2(gl_VertexID&1,(gl_VertexID>>1)&1);vUv=c;gl_Position=vec4(c*2.-1.,0.,1.);}`;

const FS2 = `#version 300 es
precision highp float; in vec2 vUv; out vec4 o;
uniform sampler2D uImg; uniform vec2 uFrame,uClick,uRO; uniform float uKr,uKt,uZoom,uFlash,uDark,uRA,uRR;
void main(){
  vec2 fc=vec2(vUv.x,1.-vUv.y)*uFrame;
  vec2 cz=uClick; fc=cz+(fc-cz)/uZoom;
  float d=distance(fc,uClick)/uFrame.x; vec2 dir=normalize(fc-uClick+1e-4);
  float ringDist=(d-uKr)/.05;
  float ring=uKt>0.?exp(-ringDist*ringDist):0.;
  vec2 disp=-dir*ring*16.;
  vec2 q=fc+disp; vec2 sh=dir*ring*5.;
  if(uRA>0.){vec2 rd=fc-uRO;float rr=length(rd),x=uRR-rr;
    q+=rd/max(rr,1.)*uRA*sin(x*.017)*exp(-max(x,0.)/500.)*smoothstep(-80.,80.,x);}
  vec2 uv=q/uFrame*vec2(1.,-1.)+vec2(0.,1.);
  vec2 fringe=sh/uFrame*vec2(1.,-1.);
  float r=texture(uImg,uv+fringe).r;
  vec4 g=texture(uImg,uv);
  float b=texture(uImg,uv-fringe).b;
  vec3 col=vec3(r,g.g,b);
  col*=1.-uDark; col+=uFlash*vec3(1.,.8,.88)*(.35+.65*exp(-d*3.));
  o=vec4(col,1.);
}`;

const STARS = ['25', '30'];
const TUBES = ['19', '20'];
const FACES = ['24', '17', '67'];
const PIES = [
  [['6', '48', '63'], [1407.5, 125.5], 1],
  [['4', '12'], [304.5, 656], -1],
  [['13', '14'], [735, -21], 1],
  [['44', '46'], [871.7, 698.7], -1],
];

const roleOf = f => {
  if (f === 'zs') return ['inner'];
  if (FACES.includes(f)) return ['face'];
  if (STARS.includes(f)) return ['star'];
  if (TUBES.includes(f)) return ['tube'];
  for (const [ids, pv, dir] of PIES) if (ids.includes(f)) return ['pie', pv, dir];
  return ['base'];
};

const ease = x => (x < 0 ? 0 : x > 1 ? 1 : 1 - Math.pow(1 - x, 3));
const back = x => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 4));
const sm = (a, b, x) => {
  x = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return x * x * (3 - 2 * x);
};
const io = (a, b, x) => {
  x = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
const oc = (a, b, x) => {
  x = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return 1 - Math.pow(1 - x, 3);
};

/**
 * Mount Section 01 ("Đề cử từ cộng đồng") into a container element.
 * @param {HTMLElement} root
 * @param {object} [options]
 * @param {string} [options.assetBase='.'] Base URL containing `layers.json` and `assets/`
 * @param {number|string} [options.count=105] Nomination counter value
 * @param {string} [options.eyebrow='ĐỀ CỬ TỪ CỘNG ĐỒNG']
 * @param {string} [options.ctaLabel='GỬI ĐỀ CỬ']
 * @param {(event: MouseEvent) => void} [options.onCtaClick]
 */
export function mountNominationSection(root, options = {}) {
  const {
    assetBase = '.',
    count = 105,
    eyebrow = 'ĐỀ CỬ TỪ CỘNG ĐỒNG',
    ctaLabel = 'GỬI ĐỀ CỬ',
    onCtaClick,
  } = options;

  const base = assetBase.replace(/\/+$/, '');
  const banner = document.createElement('section');
  banner.className = 'wca-nomination';
  banner.setAttribute('aria-label', 'Banner đề cử từ cộng đồng');
  banner.innerHTML = `
    <canvas class="wca-nomination__canvas"></canvas>
    <div class="wca-nomination__scrim" aria-hidden="true"></div>
    <div class="wca-nomination__copy">
      <div class="wca-nomination__eb"><div class="wca-nomination__eyebrow"></div></div>
      <div class="wca-nomination__win">
        <h1 class="wca-nomination__title">
          <span>ĐÃ CÓ</span>
          <span><span class="wca-nomination__num"></span> LƯỢT ĐỀ CỬ</span>
          <span>TỪ CỘNG ĐỒNG</span>
          <span>ĐƯỢC GỬI VỀ</span>
          <span>WECHOICE AWARDS</span>
          <span>2026</span>
        </h1>
      </div>
      <button class="wca-nomination__cta" type="button">
        <i><img src="${base}/assets/cta-icon.svg" alt=""></i>
        <b></b>
      </button>
    </div>
    <span class="wca-nomination__error" hidden>Trình duyệt không có WebGL2</span>
  `;

  const cv = banner.querySelector('.wca-nomination__canvas');
  const scrim = banner.querySelector('.wca-nomination__scrim');
  const copy = banner.querySelector('.wca-nomination__copy');
  const ebW = banner.querySelector('.wca-nomination__eb');
  const eb = banner.querySelector('.wca-nomination__eyebrow');
  const win = banner.querySelector('.wca-nomination__win');
  const title = banner.querySelector('.wca-nomination__title');
  const numEl = banner.querySelector('.wca-nomination__num');
  const cta = banner.querySelector('.wca-nomination__cta');
  const ctaArrow = cta.querySelector('i img');
  const ctaText = cta.querySelector('b');
  const errEl = banner.querySelector('.wca-nomination__error');

  eb.textContent = eyebrow;
  numEl.textContent = String(count);
  ctaText.textContent = ctaLabel;
  root.replaceChildren(banner);

  const mobileQuery = matchMedia('(max-width:767px)');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const loopOn = !reduce;
  const parOn = !reduce;

  let disposed = false;
  let rafId = 0;
  let FW = 1920;
  let FH = 700;
  let K = null;
  let I0 = -1e9;
  let O10 = null;
  let R10 = 0;
  let TX = null;
  let L = [];
  let mobileLayers = [];
  let lut = null;
  let fbo = null;
  let ftex = null;
  let PR = 0;
  let ZN = 0;
  let PAR = 0;
  let layoutWidth = 0;
  let t = 0;
  let last = performance.now();
  let seed = 0;
  let SPIN = 0;

  const M = { x: 0, y: 0, tx: 0, ty: 0 };
  const onPointerMove = e => {
    if (e.pointerType !== 'mouse') return;
    const r = banner.getBoundingClientRect();
    M.tx = ((e.clientX - r.left) / r.width) * 2 - 1;
    M.ty = ((e.clientY - r.top) / r.height) * 2 - 1;
  };
  const onPointerLeave = () => {
    M.tx = 0;
    M.ty = 0;
  };
  banner.addEventListener('pointermove', onPointerMove);
  banner.addEventListener('pointerleave', onPointerLeave);

  const kick = e => {
    if (typeof onCtaClick === 'function') onCtaClick(e);
    if (K && performance.now() - K.t0 < 1500) return;
    const br = banner.getBoundingClientRect();
    const cr = cta.getBoundingClientRect();
    K = {
      t0: performance.now(),
      x: ((cr.left + cr.width / 2 - br.left) / br.width) * FW,
      y: ((cr.top + cr.height / 2 - br.top) / br.height) * FH,
    };
    try {
      navigator.vibrate && navigator.vibrate(30);
    } catch {}
  };
  cta.addEventListener('click', kick);

  const flyArrow = () => {
    if (reduce) return;
    ctaArrow.classList.remove('fly');
    void ctaArrow.offsetWidth;
    ctaArrow.classList.add('fly');
  };
  let ctaHover = false;
  let ctaFocus = false;
  let ctaHot = false;
  const syncCtaHot = () => {
    const hot = ctaHover || ctaFocus;
    if (hot === ctaHot) return;
    ctaHot = hot;
    flyArrow();
  };
  const onCtaEnter = e => {
    if (e.pointerType === 'touch') return;
    ctaHover = true;
    syncCtaHot();
  };
  const onCtaLeave = e => {
    if (e.pointerType === 'touch') return;
    ctaHover = false;
    syncCtaHot();
  };
  const onCtaFocus = () => {
    ctaFocus = cta.matches(':focus-visible');
    syncCtaHot();
  };
  const onCtaBlur = () => {
    ctaFocus = false;
    syncCtaHot();
  };
  cta.addEventListener('pointerenter', onCtaEnter);
  cta.addEventListener('pointerleave', onCtaLeave);
  cta.addEventListener('focus', onCtaFocus);
  cta.addEventListener('blur', onCtaBlur);

  function textIntro() {
    for (const e of [ebW, win, cta, title, eb]) e.style.cssText = '';
    if (reduce) {
      copy.classList.add('go');
      scrim.classList.add('go');
      scrim.style.opacity = '';
      TX = null;
      return;
    }
    cta.style.transition = 'none';
    copy.classList.add('go');
    scrim.classList.add('go');
    scrim.style.opacity = '';
    const EH = ebW.offsetHeight;
    const H = win.offsetHeight;
    const CH = cta.offsetHeight;
    const G = parseFloat(getComputedStyle(copy).rowGap) || 0;
    TX = { EH, H, CH, G, T: EH + G + H + G + CH, done: false };
    textFrame(0);
  }

  function textFrame(tt) {
    if (!TX || TX.done) return;
    const { EH, H, CH, G, T } = TX;
    const b = oc(0, 0.6, tt);
    const one = MODE === 10;
    const e = one ? 1 : io(0.55, 1.15, tt);
    let h, eh, g1;
    if (one) {
      const m = (EH + G + H) * io(0.55, 1.9, tt);
      eh = Math.min(m, EH);
      g1 = Math.min(Math.max(m - EH, 0), G);
      h = Math.min(Math.max(m - EH - G, 0), H);
    } else {
      h = H * io(1, 2.55, tt);
      eh = EH * e;
      g1 = G * e;
    }
    const g2 = G * io(0.55, 1.1, tt);
    const V = eh + g1 + h + g2 + CH;
    const ty = -V / 2 + eh + g1 - (-T / 2 + EH + G);
    const cy = (V - T) / 2;
    const ey = -V / 2 - -T / 2 - (one ? 0 : (EH - eh) * 0.5);
    cta.style.clipPath = `inset(0 ${50 * (1 - b)}% 0 ${50 * (1 - b)}%)`;
    cta.style.transform = `translateY(${cy}px)`;
    scrim.style.opacity = io(0.4, 1.6, tt);
    ebW.style.transform = `translateY(${ey}px)`;
    ebW.style.opacity = e;
    if (one) ebW.style.clipPath = `inset(0 0 ${EH - eh}px 0)`;
    win.style.transform = `translateY(${ty}px)`;
    win.style.clipPath = `inset(0 0 ${H - h}px 0)`;
    if (tt >= (one ? 1.95 : 2.6)) {
      TX.done = true;
      scrim.style.opacity = '';
      for (const el of [ebW, win, cta, title, eb]) el.style.cssText = '';
    }
  }

  function startIntro() {
    I0 = performance.now();
    O10 = null;
    textIntro();
  }

  const gl = cv.getContext('webgl2', { premultipliedAlpha: true, antialias: true });
  let P1 = null;
  let P2 = null;
  let ro = null;
  const createdTextures = [];
  const createdShaders = [];

  if (!gl) {
    errEl.hidden = false;
    copy.classList.add('go');
    scrim.classList.add('go');
  } else {
    const mk = (type, src) => {
      const o = gl.createShader(type);
      createdShaders.push(o);
      gl.shaderSource(o, src);
      gl.compileShader(o);
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o));
      return o;
    };
    const prog = (v, f) => {
      const p = gl.createProgram();
      gl.attachShader(p, mk(gl.VERTEX_SHADER, v));
      gl.attachShader(p, mk(gl.FRAGMENT_SHADER, f));
      gl.linkProgram(p);
      const U = {};
      return { p, u: n => (U[n] ??= gl.getUniformLocation(p, n)) };
    };
    P1 = prog(VS, FS);
    P2 = prog(VS2, FS2);

    const mkFbo = (w, h) => {
      if (ftex) gl.deleteTexture(ftex);
      if (fbo) gl.deleteFramebuffer(fbo);
      ftex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, ftex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      for (const [k, v] of [
        [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
        [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
        [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      ]) {
        gl.texParameteri(gl.TEXTURE_2D, k, v);
      }
      fbo = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, ftex, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    };

    const fit = () => {
      const mobile = mobileQuery.matches;
      const fw = mobile ? mobileArtwork.width : 1920;
      const fh = mobile ? mobileArtwork.height : 700;
      const width = banner.clientWidth;
      if (!width) return;
      const dpr = Math.min(devicePixelRatio || 1, mobile ? 3 : 2);
      const w = Math.min(2400, Math.round(width * dpr));
      const h = Math.round((w * fh) / fw);
      const resizeBuffer = cv.width !== w || cv.height !== h || !fbo;
      if (!resizeBuffer && layoutWidth === width && FW === fw) return;
      if (K) {
        K.x *= fw / FW;
        K.y *= fh / FH;
      }
      FW = fw;
      FH = fh;
      layoutWidth = width;
      O10 = null;
      if (resizeBuffer) {
        cv.width = w;
        cv.height = h;
        mkFbo(w, h);
      }
      if (TX && !TX.done) textIntro();
    };

    ro = new ResizeObserver(fit);

    const frame = now => {
      if (disposed) return;
      rafId = requestAnimationFrame(frame);
      fit();
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      let kt = -1,
        kr = 0,
        zoom = 1,
        flash = 0,
        dark = 0,
        speed = 1;
      if (K) {
        kt = (now - K.t0) / 1000;
        if (kt < 0.12) {
          const a = ease(kt / 0.12);
          zoom = 1 - 0.02 * a;
          dark = 0.12 * a;
        } else {
          const x = kt - 0.12;
          zoom = 1 - 0.02 * Math.exp(-x * 7) * Math.cos(x * 12);
          dark = 0.12 * Math.max(0, 1 - x * 6);
          flash = reduce ? 0 : 0.28 * Math.exp(-x / 0.09);
          kr = reduce ? 2 : (x / 0.75) * 1.3;
          speed = 1 + 2 * Math.exp(-Math.max(0, x - 0.5) / 0.8);
        }
        if (kt > 3.2) K = null;
      }
      if (loopOn || K) t = (t + (dt / 12) * (loopOn ? speed : speed - 1)) % 1;
      if (loopOn) SPIN += dt;
      {
        const k = 1 - Math.exp(-dt / 0.14);
        const gx = parOn ? M.tx : 0;
        const gy = parOn ? M.ty : 0;
        M.x += (gx - M.x) * k;
        M.y += (gy - M.y) * k;
      }
      seed = Math.floor((now / 1000) * 4) % 997;
      textFrame((now - I0) / 1000);
      const ti = (now - I0) / 1000 - (MODE === 10 ? 1.7 : IB);
      let W10 = null;
      if (MODE >= 10 && !reduce && ti < 6) {
        if (!O10 || ti < 0) {
          const br = banner.getBoundingClientRect();
          const cr = cta.getBoundingClientRect();
          O10 = [
            ((cr.left + cr.width / 2 - br.left) / br.width) * FW,
            ((cr.top + cr.height / 2 - br.top) / br.height) * FH,
          ];
          R10 =
            Math.max(
              ...[
                [0, 0],
                [FW, 0],
                [0, FH],
                [FW, FH],
              ].map(([x, y]) => Math.hypot(x - O10[0], y - O10[1])),
            ) + 60;
        }
        const D = MODE === 11 ? 3.8 : 3.4;
        const qq = Math.min(1, Math.max(0, ti / D));
        const Rf = R10 + 700;
        let uVal =
          MODE === 10
            ? 1 - Math.pow(1 - qq, 2.4)
            : qq < 0.5
              ? 4 * qq * qq * qq
              : 1 - Math.pow(-2 * qq + 2, 3) / 2;
        if (MODE === 11) uVal += 0.04 * Math.sin(TAU * 3 * uVal);
        W10 = { r: ti < 0 ? -400 : Rf * uVal, pulse: ti < 0 ? 0 : 1 - sm(0.7, 1, qq) };
      }

      const W = cv.width;
      const H = cv.height;
      const mobile = mobileQuery.matches;
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.viewport(0, 0, W, H);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(P1.p);
      const u = P1.u;
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform2f(u('uFrame'), FW, FH);
      gl.uniform1i(u('uTex'), 0);
      gl.uniform1i(u('uLut'), 1);
      gl.uniform1f(u('uRows'), L.length + ZN);
      gl.uniform1f(u('uPR'), PR);
      gl.uniform1f(u('uT'), t);
      gl.uniform1f(u('uSeed'), seed);
      gl.uniform2f(u('uM'), M.x, M.y);
      gl.uniform1f(u('uGK'), 0.2);
      gl.uniform1f(u('uCell'), Math.max(1, (0.7475 * W) / banner.clientWidth));
      gl.uniform2f(u('uClick'), K ? K.x : -9e3, K ? K.y : -9e3);
      gl.uniform1f(u('uKr'), kr);
      gl.uniform1f(u('uKt'), K && kt > 0.12 ? 1 : 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, lut);
      gl.activeTexture(gl.TEXTURE0);

      for (const l of mobile ? mobileLayers : L) {
        const [role, pv] = l.role;
        let rot = l.restRotation || 0;
        let scl = 1;
        let px = l.cx;
        let py = l.cy;
        let warp = 0;
        const sw = 0.07 * Math.sin(TAU * (t - l.fo)) + (mobile && role === 'tube' ? 0.09 : 0);
        if (role === 'star') {
          rot = TAU * t;
          scl = 1 + 0.1 * Math.sin(TAU * (t * 3 - l.fo));
        }
        if (role === 'pie') {
          px = pv[0];
          py = pv[1];
          scl = 1 + 0.035 * Math.sin(TAU * (t * 2 - l.fo));
        }
        if (role === 'tube') warp = 7;
        let tx = -M.x * 30 * l.dep;
        let ty = -M.y * 12 * l.dep;
        if (l.clip) {
          const cw = l.clip[2] - l.clip[0];
          const ch = l.clip[3] - l.clip[1];
          const z = mobile ? 1.02 : 1.12;
          px = l.ax;
          py = l.ay;
          scl = z;
          const travel = (z - 1) * 0.45 * (l.innerParallax ?? 1);
          tx -= M.x * cw * travel;
          ty -= M.y * ch * travel;
        }
        if (K && kt > 0.12 && !reduce) {
          const dl = (Math.hypot(l.cx - K.x, l.cy - K.y) / FW / 1.3) * 0.75;
          const x = kt - 0.12 - dl;
          if (role === 'star' || role === 'pie') {
            scl *= 1 + 0.1 * (x > 0 ? Math.sin(Math.PI * Math.min(1, x / 0.7)) ** 2 : 0);
          }
          if (role === 'star') rot += TAU * ease((kt - 0.3) / 0.9) * 1.5;
        }
        gl.bindTexture(gl.TEXTURE_2D, l.tex);
        gl.uniform4f(u('uRect'), l.x, l.y, l.w, l.h);
        // Overlap neighbouring flat artwork by one buffer pixel at their join.
        const bleed = mobile && !l.bg && !l.aff && (role === 'base' || role === 'pie');
        gl.uniform2f(u('uBleed'), bleed ? 0.5 * FW / W : 0, bleed ? 0.5 * FH / H : 0);
        gl.uniform2f(u('uPivot'), px, py);
        gl.uniform2f(u('uTr'), tx, ty);
        gl.uniform1f(u('uRot'), rot);
        gl.uniform1f(u('uScl'), scl);
        gl.uniform1f(u('uRow'), l.row);
        gl.uniform1f(u('uSc'), l.sc || 0);
        gl.uniform1f(u('uOff'), l.off || 0);
        gl.uniform1f(u('uPh0'), role === 'face' || (reduce && !loopOn) ? 0 : sw);
        gl.uniform1f(u('uFace'), role === 'face' ? 1 : 0);
        gl.uniform1f(u('uColor'), l.color ? 1 : 0);
        gl.uniform1f(u('uProc'), l.proc ? 1 : 0);
        gl.uniform1f(u('uBT'), SPIN);
        gl.uniform1f(u('uWarp'), warp);
        gl.uniform1f(u('uZig'), 0);
        if (l.aff) {
          gl.uniform1f(u('uUseAff'), 1);
          gl.uniform4f(u('uAff'), l.aff[0], l.aff[1], l.aff[2], l.aff[3]);
          gl.uniform2f(u('uAffY'), l.aff[4], l.aff[5]);
        } else {
          gl.uniform1f(u('uUseAff'), 0);
        }
        if (l.cone) {
          gl.uniform1f(u('uCone'), 1);
          gl.uniform1f(u('uProw'), l.prow);
          gl.uniform1f(u('uParRow'), PAR);
          gl.uniform1f(u('uPh0P'), reduce && !loopOn ? 0 : sw);
          gl.uniform1f(u('uPh0'), 0);
          gl.uniform1f(u('uAng'), reduce && !loopOn ? 0 : 0.085 * 2.64 * Math.sin(TAU * (SPIN / 24 + l.cone.fp)) * l.cone.dir);
        } else {
          gl.uniform1f(u('uCone'), 0);
        }
        let ep = 1,
          es = 1;
        let rev = -1e5,
          q = 1,
          IA = l.tip,
          IQ = l.tip;
        if (!reduce && ti < 5 && !l.bg) {
          const dl = Math.max(0, ((l.tip[0] + (FH - l.tip[1]) * 1.4) / (FW + FH * 1.4)) * (MODE === 7 ? 1.4 : 0.9));
          if (l.tube && MODE !== 10) {
            const q2 = Math.min(1, Math.max(0, (ti - dl) / 1.5));
            rev = l.y + l.h - (l.h + 20) * ease(q2);
          } else if (MODE < 10) {
            q = MODE === 9 ? Math.min(1, Math.max(0, ti / 2.4)) : Math.min(1, Math.max(0, (ti - dl) / DUR[MODE]));
            if (MODE === 0) es = back(q);
            if (MODE === 4) {
              IA = l.oc;
              IQ = [l.oc[0] + (l.tip[0] - l.oc[0]) * 0.5, l.oc[1] + (l.tip[1] - l.oc[1]) * 0.5];
              ep = back(q);
            }
          }
        }
        gl.uniform1f(u('uRev'), rev);
        const act = !reduce && !l.bg && (!l.tube || MODE === 10) && (MODE >= 10 ? !!W10 : ti < 5);
        gl.uniform1f(u('uIM'), act ? MODE : -1);
        gl.uniform1f(u('uBias'), MODE === 8 && !l.bg && !l.tube ? (1 - ease(q)) * 6 : 0);
        gl.uniform1f(u('uQ'), q);
        gl.uniform2f(u('uWT'), l.tip[0], l.tip[1]);
        gl.uniform1f(u('uWR'), l.wr || 0);
        if (W10 && !l.bg && (!l.tube || MODE === 10)) {
          gl.uniform2f(u('uWT'), O10[0], O10[1]);
          gl.uniform1f(u('uWR'), W10.r);
          gl.uniform1f(u('uQ'), W10.pulse);
        }
        gl.uniform2f(u('uIA'), IA[0], IA[1]);
        gl.uniform2f(u('uIP'), IQ[0], IQ[1]);
        gl.uniform3f(u('uIE'), ep, es, 0);
        if (l.clip) {
          const pX = -M.x * 30 * l.dep;
          const pY = -M.y * 12 * l.dep;
          const P0 = [IQ[0] + ep * (IA[0] - IQ[0]), IQ[1] + ep * (IA[1] - IQ[1])];
          const g = 0.75;
          const c0 = [P0[0] + es * (l.clip[0] - g + pX - IA[0]), P0[1] + es * (l.clip[1] - g + pY - IA[1])];
          const c1 = [P0[0] + es * (l.clip[2] + g + pX - IA[0]), P0[1] + es * (l.clip[3] + g + pY - IA[1])];
          gl.uniform4f(u('uClip'), c0[0], c0[1], c1[0], c1[1]);
        } else {
          gl.uniform4f(u('uClip'), -9e4, -9e4, 9e4, 9e4);
        }
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }

      gl.disable(gl.BLEND);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, W, H);
      gl.useProgram(P2.p);
      const v = P2.u;
      gl.uniform2f(v('uFrame'), FW, FH);
      gl.bindTexture(gl.TEXTURE_2D, ftex);
      gl.uniform1i(v('uImg'), 0);
      gl.uniform1f(v('uRA'), W10 && MODE === 12 ? 7 * W10.pulse : 0);
      if (W10) {
        gl.uniform2f(v('uRO'), O10[0], O10[1]);
        gl.uniform1f(v('uRR'), W10.r);
      }
      gl.uniform2f(v('uClick'), K ? K.x : FW / 2, K ? K.y : FH / 2);
      gl.uniform1f(v('uKr'), kr);
      gl.uniform1f(v('uKt'), K && kt > 0.12 && !reduce ? 1 : 0);
      gl.uniform1f(v('uZoom'), zoom * (mobile ? 1 : 1.04));
      gl.uniform1f(v('uFlash'), flash);
      gl.uniform1f(v('uDark'), dark);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    fetch(`${base}/layers.json`)
      .then(r => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then(async list => {
        if (disposed) return;
        const EX = [];
        for (const l of list) {
          if (l.cone) {
            l.prow = list.length + EX.length;
            EX.push(l.cone.gp.map(v => [v, v, v]));
          }
        }
        const pl = list.find(l => l.pst);
        if (pl) {
          PAR = list.length + EX.length;
          const st = pl.pst;
          EX.push(
            [...Array(256)].map((_, i) => {
              const tVal = i / 255;
              let k = 0;
              while (k < st.length && st[k][0] < tVal) k++;
              const A = st[Math.max(0, k - 1)];
              const B = st[Math.min(st.length - 1, k)];
              const f = B[0] === A[0] ? 0 : Math.min(1, Math.max(0, (tVal - A[0]) / (B[0] - A[0])));
              return [1, 2, 3].map(c => A[c] + (B[c] - A[c]) * f);
            }),
          );
        }
        const zp = EX;
        const N = 256;
        const rows = list.length + zp.length;
        const a = new Uint8Array(N * rows * 4);
        PR = list.length;
        ZN = zp.length;
        list.forEach((l, r) => {
          const st = l.st || [
            [0, 0, 0, 0],
            [1, 1, 1, 1],
          ];
          for (let i = 0; i < N; i++) {
            const tVal = i / (N - 1);
            let k = 0;
            while (k < st.length && st[k][0] < tVal) k++;
            const A = st[Math.max(0, k - 1)];
            const B = st[Math.min(st.length - 1, k)];
            const f = B[0] === A[0] ? 0 : Math.min(1, Math.max(0, (tVal - A[0]) / (B[0] - A[0])));
            for (let c = 0; c < 3; c++) a[(r * N + i) * 4 + c] = Math.round((A[1 + c] + (B[1 + c] - A[1 + c]) * f) * 255);
            a[(r * N + i) * 4 + 3] = 255;
          }
        });
        zp.forEach((pf, k) => {
          const r = list.length + k;
          for (let i = 0; i < N; i++) {
            for (let c = 0; c < 3; c++) a[(r * N + i) * 4 + c] = Math.round(pf[i][c] * 255);
            a[(r * N + i) * 4 + 3] = 255;
          }
        });
        lut = gl.createTexture();
        createdTextures.push(lut);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, lut);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, N, rows, 0, gl.RGBA, gl.UNSIGNED_BYTE, a);
        for (const [k, v] of [
          [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
          [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
          [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
          [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
        ]) {
          gl.texParameteri(gl.TEXTURE_2D, k, v);
        }

        const loaded = await Promise.all(
          list.map(
            (l, i) =>
              new Promise((resolve, reject) => {
                const im = new Image();
                im.onload = () => {
                  if (disposed) {
                    resolve(null);
                    return;
                  }
                  const tex = gl.createTexture();
                  createdTextures.push(tex);
                  gl.activeTexture(gl.TEXTURE0);
                  gl.bindTexture(gl.TEXTURE_2D, tex);
                  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
                  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, im);
                  gl.generateMipmap(gl.TEXTURE_2D);
                  for (const [k, v] of [
                    [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR],
                    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
                    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
                    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
                  ]) {
                    gl.texParameteri(gl.TEXTURE_2D, k, v);
                  }
                  const cx = l.x + l.w / 2;
                  const cy = l.y + l.h / 2;
                  const role = roleOf(l.f);
                  const dep = role[0] === 'star' ? 1 : role[0] === 'tube' ? 0.75 : 0.35;
                  const pie = role[0] === 'pie' ? role[1] : null;
                  const ax = l.clip ? (l.clip[0] + l.clip[2]) / 2 : pie ? pie[0] : cx;
                  const ay = l.clip ? (l.clip[1] + l.clip[3]) / 2 : pie ? pie[1] : cy;
                  resolve({
                    ...l,
                    row: i,
                    tex,
                    role,
                    dep,
                    cx,
                    cy,
                    ax,
                    ay,
                    ir: (Math.random() - 0.5) * (l.clip || l.w * l.h > 250000 ? 0 : 1.2),
                    fo: (Math.hypot(cx - FW / 2, (cy - FH / 2) * 1.4) / FW) * 1.6,
                  });
                };
                im.onerror = () => reject(new Error(`Failed to load ${im.src}`));
                im.src = `${base}/assets/l/${l.img || l.f}.png`;
              }),
          ),
        );
        if (disposed) return;
        L = loaded.filter(Boolean);
        {
          const G = {};
          for (const l of L) if (l.obj !== undefined) (G[l.obj] ??= []).push(l);
          for (const g of Object.values(G)) {
            let x0 = 1e9,
              y0 = 1e9,
              x1 = -1e9,
              y1 = -1e9;
            for (const l of g) {
              x0 = Math.min(x0, l.x);
              y0 = Math.min(y0, l.y);
              x1 = Math.max(x1, l.x + l.w);
              y1 = Math.max(y1, l.y + l.h);
            }
            const T = g[0].tip;
            const wr = Math.max(
              ...[
                [x0, y0],
                [x1, y0],
                [x0, y1],
                [x1, y1],
              ].map(([x, y]) => (x - T[0] - (y - T[1])) * 0.7071),
            );
            for (const l of g) {
              l.oc = [(x0 + x1) / 2, (y0 + y1) / 2];
              l.wr = wr;
            }
          }
        }
        await Promise.race([
          Promise.all([
            document.fonts.load("500 40px 'SVN-FL Rare Display'"),
            document.fonts.load("400 20px 'SVN-FL Rare Text'"),
          ]),
          new Promise(r => setTimeout(r, 2500)),
        ]).catch(() => {});
        if (disposed) return;
        mobileLayers = mobileArtwork.compose(L);
        ro.observe(banner);
        fit();
        startIntro();
        rafId = requestAnimationFrame(frame);
      })
      .catch(err => {
        if (disposed) return;
        console.error('[wca-nomination]', err);
        errEl.textContent = 'Không tải được dữ liệu animation';
        errEl.hidden = false;
        copy.classList.add('go');
        scrim.classList.add('go');
      });
  }

  return {
    setCount(nextCount) {
      numEl.textContent = String(nextCount);
    },
    replayIntro() {
      if (disposed || !gl) return;
      startIntro();
    },
    destroy() {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (ro) ro.disconnect();
      banner.removeEventListener('pointermove', onPointerMove);
      banner.removeEventListener('pointerleave', onPointerLeave);
      cta.removeEventListener('click', kick);
      cta.removeEventListener('pointerenter', onCtaEnter);
      cta.removeEventListener('pointerleave', onCtaLeave);
      cta.removeEventListener('focus', onCtaFocus);
      cta.removeEventListener('blur', onCtaBlur);
      if (gl) {
        for (const tex of createdTextures) gl.deleteTexture(tex);
        if (ftex) gl.deleteTexture(ftex);
        if (fbo) gl.deleteFramebuffer(fbo);
        for (const sh of createdShaders) gl.deleteShader(sh);
        if (P1) gl.deleteProgram(P1.p);
        if (P2) gl.deleteProgram(P2.p);
      }
      banner.remove();
    },
  };
}
