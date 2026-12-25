const Pier = (() => {
  // Local island coordinates. Each plank runs across the diagonal walkway.
  const foot = {x:-123, y:54};
  const end = {x:-227, y:158};
  const point = (t,side=0) => [foot.x-104*t+side,foot.y+104*t+side];
  const post = (t,side) => {
    const [x,y]=point(t,side);
    return `<g transform="translate(${x} ${y})">
      <ellipse cy="12" rx="13" ry="5" fill="#15465d" opacity=".4"/>
      <path d="M-8-20V9Q0 17 8 9V-20" fill="#945024" stroke="#512c20" stroke-width="2"/>
      <path d="M-4-14V7" stroke="#e79752" stroke-width="3"/>
      <path d="M-9-9Q0-4 9-9M-9-5Q0 0 9-5" stroke="#ffe1a0" stroke-width="3" fill="none"/>
      <ellipse cy="-20" rx="9" ry="5" fill="#ffda91" stroke="#633621" stroke-width="2"/>
      <ellipse cy="-20" rx="4" ry="2" fill="#bd773c"/>
    </g>`;
  };
  const posts = side => [0.09,.52,.95].map(t=>post(t,side)).join('');
  const boards = Array.from({length:10},(_,i)=>{
    const t=i/10,w=22+3*t;
    return `<g transform="translate(${point(t)})">
      <path d="M${-w} ${-w}l${2*w} ${2*w} -10 10 -${2*w} -${2*w}Z" fill="${['#e69a50','#f4b869','#dda05a'][i%3]}" stroke="#71391e" stroke-width="2"/>
      <path d="M-21-15L11 17M-10-3L-2 5" stroke="#ffe0a0" stroke-width="2" stroke-linecap="round"/>
      <circle cx="-21" cy="-11" r="1.8" fill="#6b391e"/><circle cx="11" cy="21" r="1.8" fill="#6b391e"/>
    </g>`;
  }).join('');
  const svg=`<g id="dock" role="button" tabindex="0" aria-label="ท่าเรือไม้">
    <path d="M-123 69L-227 173" stroke="#0a3d4b" stroke-width="75" opacity=".3"/>
    <path d="M-278 149q15 6 26 0m23 48q19 7 35 0m-8-28q12 6 29 0" fill="none" stroke="#b9f8f6" stroke-width="3" stroke-linecap="round"/>
    ${posts(-27)}
    <path d="M-123 61L-227 165" stroke="#6e3822" stroke-width="70"/>
    ${boards}${posts(27)}
    <path d="M-123 54L-227 158" stroke="transparent" stroke-width="84" stroke-linecap="round"/>
  </g>`;
  return {foot,end,svg};
})();
