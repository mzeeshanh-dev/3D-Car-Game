import {world,original} from './active.ts'

const f=(x:number)=>{const s=String(+x.toFixed(6));return /[.e]/.test(s)?s:s+'.'}
const v3=(c:readonly number[])=>`vec3(${c.map(f).join(',')})`
const kind=world.ground
// Prepended to every world-space shader through light.js "common". Constants
// are baked in: a page renders one world, so branches cost nothing at runtime.
export const worldDefines=/*glsl*/`
#define EXTRA ${f(world.extra)}
#define STAGE_LEN ${f(world.stage)}
#define ROUTE_LEN ${f(world.length)}
#define HORIZON_H ${f(world.horizon.height)}
#define HORIZON_TINT ${v3(world.horizon.tint)}
#define HORIZON_HAZE ${f(world.horizon.haze)}
${original?'#define W_ORIGINAL 1':''}
${world.sea?'':'#define W_LAND 1'}
${{sand:'#define W_SAND 1',snow:'#define W_SNOW 1',plain:'#define W_PLAIN 1',coast:'#define W_COAST 1',wood:'#define W_WOOD 1',alpine:''}[kind]}
${world.lanes>1?'#define W_MULTILANE 1':''}
${world.streetlights?'#define W_LAMPS 1':''}
`
export const conditionsGLSL=/*glsl*/`
uniform float fogDensity,night,headlamps,settled,flashLight;
// Dipped beams for every lit surface. Two soft lobes, cut off above the hood.
vec3 headBeam(vec3 p,vec3 n){
  if(headlamps<.01)return vec3(0.);
  vec3 r=p-playerPos-vec3(0.,.64,0.)-playerDir*1.9;
  float along=dot(r,playerDir);
  if(along<.0||along>125.)return vec3(0.);
  float across=dot(r.xz,vec2(-playerDir.z,playerDir.x));
  float spread=.55+along*.27;
  float lobe=exp(-across*across/(spread*spread*1.35));
  float rise=r.y-along*playerDir.y;
  lobe*=1.-smoothstep(.1+along*.035,.9+along*.11,rise);
  float fall=1.9/(1.+along*.034+along*along*.00115);
  float facing=.3+.7*clamp(-dot(n,normalize(r)),0.,1.);
  return vec3(1.,.93,.79)*lobe*fall*facing*headlamps*smoothstep(0.,2.6,along)*(1.-smoothstep(85.,125.,along));
}
float iceMask(float d,float l){
  float v=sin(d*.0131)+.6*sin(d*.0317+1.7)+.35*sin(d*.083+l*.42);
  return smoothstep(.42,1.04,v);
}
vec3 landBelow(vec3 v){
#ifdef W_SAND
  vec3 c=vec3(.60,.55,.47);
#elif defined(W_SNOW)
  vec3 c=vec3(.80,.85,.90);
#elif defined(W_WOOD)
  vec3 c=vec3(.18,.215,.125);
#else
  vec3 c=vec3(.33,.355,.2);
#endif
  c*=bounce+keyLight*.3;
  float k=max(0.,dot(v,sun));
  vec3 haze=mist*(.78+.22*k*k*k*k);
  return mix(haze,c,smoothstep(.0,.16,-v.y)*.6);
}
`
// Appended after the upstream ground colour. Needs P,n,wall,stone,rock,large,fine.
export const groundTint=kind==='sand'?/*glsl*/`
  {
    float ripple=.5+.5*sin(P.x*3.1+P.z*2.3+7.*large.r+3.*seam.g);
    vec3 dune=mix(vec3(.505,.462,.392),vec3(.685,.632,.54),sat(.35+large.b*.7+.3*detail));
    dune*=.955+.07*ripple*(1.-smoothstep(12.,46.,dist))+fine*.17;
    dune=mix(dune,vec3(.41,.385,.335),smoothstep(.6,.86,large.g*.6+flint.a*.45)*.5);
    float bed=sin(P.y*1.27+2.6*large.a+1.3*stone.a)*.5+.5;
    float thin=sin(P.y*4.9+3.7*large.r)*.5+.5;
    vec3 cliff=mix(vec3(.285,.25,.215),vec3(.475,.42,.355),bed);
    cliff=mix(cliff,vec3(.60,.56,.49),smoothstep(.86,.97,thin)*.55);
    cliff*=.6+.72*stone.b+.45*detail+.3*fine-.34*ravine;
    float steep=1.-smoothstep(.62,.87,n.y+.12*(stone.a-.5));
    col=mix(dune,cliff,steep);
    crease_off=1.;
  }
`:kind==='plain'?/*glsl*/`
  {
    float field=floor(P.x*.0062+large.a*.12)+7.*floor(P.z*.0048);
    float crop=fract(sin(field*12.9898)*43758.5453);
    vec3 meadow=mix(vec3(.19,.235,.075),vec3(.355,.385,.14),sat(large.r*.7+rock.b*.35+detail*.6));
    vec3 gold=vec3(.52,.445,.2)*(.86+.3*rock.b);
    float away=smoothstep(46.,95.,abs(coord.x));
    meadow=mix(meadow,crop>.62?gold:crop>.3?meadow*vec3(.8,.97,.72):vec3(.30,.225,.135)*(.8+.4*rock.b),away*.8);
    meadow+=.12*fine;
    col=mix(meadow,col,wall*.75);
  }
`:kind==='coast'?/*glsl*/`
  {
    vec3 chalk=mix(vec3(.55,.52,.46),vec3(.83,.80,.72),sat(stone.b*.9+.4*detail+.2));
    chalk*=.8+.36*rock.b-.3*ravine+.22*fine;
    float seaward=step(coord.x,0.);
    float steep=1.-smoothstep(.45,.8,n.y);
    col=mix(col,chalk,steep*(.35+.55*seaward));
    vec3 turf=mix(vec3(.24,.27,.10),vec3(.45,.43,.20),sat(large.r*.8+rock.b*.4));
    col=mix(col,turf+.1*fine,smoothstep(.72,.93,n.y)*edge*.72);
    col=mix(col,vec3(.72,.65,.5)*(.85+.3*rock.b),seaward*(1.-smoothstep(1.2,5.,P.y)));
    col*=mix(1.,.62,seaward*(1.-smoothstep(.3,1.3,P.y)));
  }
`:''
export const farTint=kind==='sand'?/*glsl*/`
  { vec3 dune=mix(vec3(.51,.467,.396),vec3(.675,.622,.532),field.r);
    float bed=sin(p.y*1.27+2.6*field.b)*.5+.5;
    vec3 cliff=mix(vec3(.285,.25,.215),vec3(.475,.42,.355),bed)*(.6+.8*fold.b);
    cover=mix(dune,cliff,1.-smoothstep(.62,.87,n.y)); }
`:kind==='plain'?/*glsl*/`
  { float cell=floor(p.x*.0062+field.a*.12)+7.*floor(p.z*.0048);
    float crop=fract(sin(cell*12.9898)*43758.5453);
    vec3 meadow=mix(vec3(.19,.235,.075),vec3(.355,.385,.14),field.r);
    cover=mix(meadow,crop>.62?vec3(.52,.445,.2):crop>.3?meadow*vec3(.8,.97,.72):vec3(.30,.225,.135),.8); }
`:kind==='coast'?/*glsl*/`
  cover=mix(vec3(.36,.36,.16)*(.7+.6*field.r),vec3(.72,.69,.61)*(.5+.7*fold.b),escarpment);
`:''
// After the upstream asphalt colour, before its lane paint.
export const roadTint=kind==='sand'?/*glsl*/`
  base=mix(base*1.13,vec3(.53,.485,.41)*(.9+.3*rock.b),sat(shoulder*.85+smoothstep(.62,.86,shape.x*.7+top.r*.45)*.55*(1.-wear*.6)));
`:kind==='snow'?/*glsl*/`
  {
    float rut=1.-smoothstep(.28,.72,abs(mid-1.9+.12*grain));
    float ice=iceMask(d,coord.x)*(1.-shoulder*.6);
    vec3 pack=mix(vec3(.74,.785,.835),vec3(.91,.93,.95),sat(.5+large+fine*.8));
    float cover=sat(1.03-.62*rut*(1.-settled*.7)+.3*grain);
    base=mix(base*.82,pack,cover*(1.-.62*ice));
    base=mix(base,vec3(.42,.52,.6)*(.93+.2*rock.b),ice*.74);
    moisture=max(moisture,ice*.75);
    puddle=max(puddle,ice*(.34+.3*smoothstep(.35,.7,top.g)));
    snowCover=cover*(1.-ice)*.93;
  }
`:/*glsl*/`
  if(settled>.01){
    float rut=1.-smoothstep(.28,.72,abs(mid-1.9+.12*grain));
    float cover=settled*sat(1.05-.7*rut+.3*grain);
    base=mix(base,vec3(.86,.895,.93)*(.93+.1*rock.b),cover);
    snowCover=cover*.93;
  }
`
