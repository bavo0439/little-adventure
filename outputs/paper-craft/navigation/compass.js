let islandNames;
function setCompass(){
 const {north}=state.navigation;
 const dial=PirateNavigation.describe(state.navigation,islandNames);
 $('needle').setAttribute('transform','rotate('+dial.angle+')');
 const [dx,dy]=dial.northVector;
 $('northLabel').setAttribute('transform','translate('+(dx*51)+' '+(dy*51)+')');
 const label='N '+['↑','→','↓','←'][north];
 $('compass').setAttribute('aria-label',label);
 document.querySelector('.northKey svg').setAttribute('aria-label',label);
 $('courseClue').textContent=dial.clue
}
function readCourse(){
 speakLines(['กัปตันน้อย จงตามหาถังสมบัติ',$('courseClue').textContent,$('scopeGuide').textContent],400)
}
function briefing(){
 pausePlay();
 $('scopeGuide').textContent=state.barrelRevealed?'เจอถังแล้ว แตะถังเพื่อเก็บคำใบ้':'เมื่อเข้าใกล้ ให้กดกล้องส่องทางไกลเพื่อหาถัง';
 $('briefing').showModal();readCourse()
}
$('repeatCourse').onclick=readCourse;
$('setSail').onclick=()=>$('briefing').close();
$('briefing').onclose=hush;
