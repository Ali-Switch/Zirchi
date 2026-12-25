// طرح‌های برداری برای محصولاتی که هنوز عکس ندارند
const SHAPES=[
 (c)=>`<g transform="rotate(8 60 60)"><path fill="${c}" d="M45 14h32v52q0 8-7 13L47 97q-11 8-20-2t0-20l18-16z"/><path fill="#fff" opacity=".9" d="M45 22h32v5H45zm0 11h32v5H45z"/><path fill="#1d1947" opacity=".22" d="M27 75q10 2 16 9t4 13q-11 8-20-2t0-20z"/></g>`,
 (c)=>`<path fill="${c}" d="M16 34h88v17Q76 61 68 96H52Q44 61 16 51z"/><path fill="#fff" opacity=".85" d="M16 34h88v7H16z"/><path fill="#fff" d="M60 45l-8-5v10zm0 0l8-5v10z"/>`,
 (c)=>`<path fill="${c}" d="M35 16h13q0 28 12 28t12-28h13q-3 30 10 42v48H25V58q13-12 10-42z"/><path stroke="#fff" stroke-width="3" opacity=".6" fill="none" d="M27 96h66"/>`,
 (c)=>`<path fill="${c}" d="M18 32h84l3 60H69L60 66 51 92H15z"/><path fill="#1d1947" opacity=".28" d="M18 32h84v11H18z"/><path stroke="#fff" stroke-width="3" fill="none" opacity=".7" d="M60 43v23M50 43q0 18 10 23q10-5 10-23"/>`];
const art=(shape,color,label='')=>`<svg class="art" viewBox="0 0 120 120" role="img" aria-label="${label}">${SHAPES[shape%4](color)}</svg>`;