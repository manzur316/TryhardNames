import { SITE_ORIGIN } from '../seo/constants.js';
import { isCanonicalPublicSlug } from '../gaming-passport/domain/contracts.js';
import { achievement } from './achievements.js';

export const formats = {
  Wide: [1200,630],
  Post: [1080,1080],
  Story: [1080,1920],
};

const ranks = new Set(['rookie','bronze','silver','gold','platinum','diamond','master','grandmaster','legend','immortal']);
export const knownRank = value => ranks.has(value);
const seasonId = id => typeof id==='string' && /^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(id);
const integer = n => Number.isSafeInteger(n) && n >= 0;
const number = n => n.toLocaleString('en-US');
const clean = value => typeof value === 'string'
  ? Array.from(value.replace(/[\p{Cc}\p{Cf}]/gu,'').trim()).slice(0,64).join('') : '';

export function shareTarget(slug) {
  return isCanonicalPublicSlug(slug) ? SITE_ORIGIN + '/id/' + slug + '?ref=passport' : null;
}

// Keep exports deliberately smaller than the editor data model. No history, account
// identifiers, avatar URLs or unselected achievements are passed to the renderer.
export function shareCards({ alias, slug, platforms, position, progress, includePrivateRank = false }) {
  if (!shareTarget(slug)) return [];
  const identity = clean(alias) || slug;
  const rank = knownRank(progress?.rank) ? progress.rank : null;
  const count = integer(platforms) ? number(platforms) + ' public platform' + (platforms===1?'':'s') : 'Player profile';
  const cards = [{ id:'profile', name:'Profile', title:'Gaming Passport', hero:identity, detail:count }];
  if (integer(position) && position>0 && platforms>0 && integer(platforms)) {
    cards.push({ id:'position', name:'Leaderboard', title:'Verified platforms', hero:'#'+number(position), detail:count });
  }
  if (Array.isArray(progress?.badges)) {
    for (const badge of new Set(progress.badges)) {
      const label = achievement(badge)?.label;
      if(!label) continue;
      cards.push({ id:'badge-'+badge, name:'Achievement · '+label, title:'Achievement', hero:label, detail:'Passport badge' });
    }
  }
  if (integer(progress?.level) && progress.level>0 && integer(progress.xp)) {
    cards.push({ id:'level', name:'Level', title:'Passport level', hero:'Level '+number(progress.level), detail:number(progress.xp)+' XP' });
  }
  if (Array.isArray(progress?.archive)) {
    for (const season of progress.archive) {
      const id=season?.id;
      if (!seasonId(id) || !integer(season.xp) || cards.some(c=>c.id==='season-'+id)) continue;
      const hero=integer(season.rank) && season.rank>0?'#'+number(season.rank):'Finale';
      cards.push({ id:'season-'+id, name:'Season recap · '+id, title:'Season '+id, hero, detail:number(season.xp)+' season XP' });
    }
  }
  const profileRank = progress?.shared === true || includePrivateRank === true ? rank : null;
  return cards.map(card => ({ ...card, slug, identity,
    rank: card.id==='profile' ? profileRank : card.id==='level' ? rank : null,
  }));
}

const images = new Map();
function loadLocal(src) {
  if(images.has(src)) return images.get(src);
  const img = new Image();
  img.src = src;
  const result=img.decode().then(()=>img).catch(()=>{images.delete(src);return null;});
  images.set(src,result);
  return result;
}

function compass(ctx, x, y, radius, badge) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(radius/160,radius/160);
  const halo=ctx.createRadialGradient(0,0,0,0,0,186);
  halo.addColorStop(0,'#070e2c');
  halo.addColorStop(0.75,'#090f31b0');
  halo.addColorStop(1,'#24226100');
  ctx.fillStyle=halo;
  ctx.fillRect(-190,-190,380,380);
  ctx.strokeStyle='#ffe19e';
  ctx.lineWidth=1.6;
  for(const r of [121,155]) {
    ctx.beginPath();
    ctx.arc(0,0,r,0,Math.PI*2);
    ctx.stroke();
  }
  ctx.fillStyle='#ffda90';
  for(let n=0;n<60;n++){
    if(n%15===0){
      ctx.beginPath();
      ctx.moveTo(0,-184);
      ctx.lineTo(8,-155);
      ctx.lineTo(0,-127);
      ctx.lineTo(-8,-155);
      ctx.fill();
    } else ctx.fillRect(-1,-146,2,n%5===0?14:5);
    ctx.rotate(Math.PI/30);
  }
  if (badge) ctx.drawImage(badge,-143,-143,286,286);
  else {
    // Neutral navigation star for cards that do not attest to a Passport tier.
    for(let n=0;n<8;n++){
      for(const direction of [-1,1]){
        ctx.fillStyle=direction===1?'#67cded':'#f1fbff';
        ctx.beginPath();
        ctx.moveTo(0,-(n%2?69:109));
        ctx.lineTo(17*direction,-41);
        ctx.lineTo(0,0);
        ctx.fill();
      }
      ctx.rotate(Math.PI/4);
    }
  }
  ctx.restore();
}

// Keep the QR generator out of the initial page and ordinary card downloads.
// Only encode the canonical Passport link, never custom text or account data.
export async function profileCode(slug) {
  const link=shareTarget(slug);
  if (!link) throw new Error('Missing public link');
  const { encode }=await import('uqr');
  return encode(link,{ecc:'M',border:4});
}

function drawCode(ctx, code, x, y, scale) {
  ctx.fillStyle='#fff';
  ctx.fillRect(x,y,code.size*scale,code.size*scale);
  ctx.fillStyle='#050a1e';
  code.data.forEach((row,r)=>row.forEach((on,c)=>{
    if (on) ctx.fillRect(x+c*scale,y+r*scale,scale,scale);
  }));
}

export async function renderShareCard(card, format, backdrop, withCode = false) {
  const [w,h]=formats[format];
  const wide=format==='Wide';
  const story=format==='Story';
  const canvas=typeof OffscreenCanvas==='function' && OffscreenCanvas.prototype.convertToBlob
    ? new OffscreenCanvas(w,h) : document.createElement('canvas');
  canvas.width=w;
  canvas.height=h;
  const ctx=canvas.getContext('2d');
  const award = card.id.startsWith('badge-') ? achievement(card.id.slice(6)) : null;
  const [landscape,badge,code] = await Promise.all([
    loadLocal(backdrop),
    award ? loadLocal(award.art) : ranks.has(card.rank) ? loadLocal('/passport/ranks/'+card.rank+'.webp') : null,
    withCode === true ? profileCode(card.slug) : null,
    document.fonts?.load('700 48px ShareRajdhani').catch(()=>null),
  ]);
  ctx.fillStyle='#080e25';
  ctx.fillRect(0,0,w,h);
  if(landscape){
    const scale=Math.max(w/landscape.width,h/landscape.height);
    ctx.drawImage(landscape,(w-landscape.width*scale)*.66,0,landscape.width*scale,landscape.height*scale);
  }
  const shade=ctx.createLinearGradient(0,0,wide?w:0,wide?0:h);
  shade.addColorStop(0,wide?'#050a1eef':'#050a1e33');
  shade.addColorStop(.44,wide?'#050a1e99':'#050a1e33');
  shade.addColorStop(.61,wide?'#050a1e00':'#050a1ede');
  shade.addColorStop(1,wide?'#050a1e00':'#050a1efa');
  ctx.fillStyle=shade;
  ctx.fillRect(0,0,w,h);
  const edge=wide?68:84;
  const footer=code ? h-(wide?228:story?480:260) : h-(story?260:96);
  ctx.fillStyle='#050a1ebd';
  ctx.fillRect(0,footer,w,h-footer);
  ctx.fillStyle='#85e9f8';
  ctx.fillRect(edge,footer,w-edge*2,3);
  ctx.strokeStyle='#ffd486cb';
  ctx.lineWidth=2;
  ctx.strokeRect(14,14,w-28,h-28);
  // Keep the bottom point of the compass clear of the heading, including
  // square cards with a taller footer.
  const [centerY,radius]=story ? [605,318] : wide
    ? (code ? [208,142] : [275,177])
    : (code ? [218,154] : [276,213]);
  compass(ctx,wide?908:w/2,centerY,radius,badge);
  function text(value,x,y,size,maxWidth,color='#fff',align='left'){
    ctx.textAlign=align;
    ctx.fillStyle=color;
    ctx.font='700 '+size+'px ShareRajdhani, system-ui, sans-serif';
    if(ctx.measureText(value).width>maxWidth){
      const adjusted=Math.max(32,Math.floor(size*maxWidth/ctx.measureText(value).width));
      ctx.font='700 '+adjusted+'px ShareRajdhani, system-ui, sans-serif';
      const chars=Array.from(value);
      while(chars.length && ctx.measureText(chars.join('')+'…').width>maxWidth) chars.pop();
      if(chars.length<Array.from(value).length && ctx.measureText(value).width>maxWidth) value=chars.join('')+'…';
    }
    ctx.fillText(value,x,y,maxWidth);
  }
  const origin=wide?edge:w/2;
  const align=wide?'left':'center';
  const measure=wide?610:w-2*edge;
  const middle=code ? (wide?241:story?1195:625) : (wide?297:story?1290:740);
  text(card.title.toUpperCase(),origin,middle-(wide?154:165),wide?39:52,measure,'#8df3f8',align);
  text(card.hero,origin,middle,wide?142:158,measure,'#fff',align);
  const sub=card.id==='profile'?'@'+card.slug:card.identity;
  text(sub,origin,middle+(wide?74:85),wide?58:68,measure,'#dac4ff',align);
  if(card.id!=='profile') text('@'+card.slug,origin,middle+(wide?135:144),42,measure,'#d8dfef',align);
  const details=card.detail+(card.rank?' · '+card.rank[0].toUpperCase()+card.rank.slice(1):'');
  if (code) {
    const scale=wide?4:5;
    const size=scale*code.size;
    const left=w-edge-size;
    const width=left-edge-32;
    const center=footer+(wide?109:story?155:126);
    drawCode(ctx,code,left,center-Math.floor(size/2),scale);
    text(details,edge,center-45,wide?45:43,width,'#ffd783');
    text('TryhardNames.com/id/',edge,center+18,wide?40:38,width,'#8df3f8');
    // Do not truncate a long address or substitute an ellipsis in the handle.
    ctx.font='700 50px ShareRajdhani, system-ui, sans-serif';
    ctx.fillStyle='#fff';
    ctx.textAlign='left';
    ctx.fillText(card.slug,edge,center+72,width);
  } else {
    const left=wide?edge:origin-64;
    ctx.fillStyle='#ffd783';
    for (const [dx,width] of [[0,84],[92,14],[114,14]]) {
      ctx.fillRect(left+dx,middle+(wide?176:185),width,8);
    }
    text(details,edge,footer+62,39,w*.49);
    text('TryhardNames.com',w-edge,footer+62,39,w*.34,'#bcecf9','right');
  }
  if(canvas.convertToBlob) return canvas.convertToBlob({type:'image/png'});
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('PNG unavailable')),'image/png'));
}
