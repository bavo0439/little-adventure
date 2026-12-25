const $=id=>document.getElementById(id),sea=$('sea'),ship=$('ship'),barrel=$('barrel'),chest=$('chest');
const at=(el,x,y,s=1)=>el.setAttribute('transform','translate('+x+' '+y+') scale('+s+')');

let walking;
const kid=$('kid'),gate=$('gate'),template=$('island'),cards=$('route');
template.remove();kid.remove();
