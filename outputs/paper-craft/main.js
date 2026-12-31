const defaultEndMessage=$('end').querySelector('div').innerHTML;
function init(previous){
 updateIslandAnimals(state);
 islandNames=state.species.map(id=>fauna[id][0]);
 if(BossScene.preview)state.ashore=skullIndex(state);
 Coast.prepare($('shore'),state.islands,H);
 SeaRoutes.prepare();
 if(state.ashore!=null)Object.assign(state,Coast.dock(state.islands[state.ashore]));
 crewInit();
 if(state.navigation?.reference==null||state.navigation.bearing==null||state.bx==null||state.by==null)placeBarrel(previous);
 if(FreeSail.active){state.ready=true;document.title="DEMO • สำรวจอิสระ v"+GAME_VERSION;barrel.style.display="none"}
 Fishing.place(state);
 DiveSpot.place(state);
 cam=null;
 IslandFlow.init(state);
 setCompass();
 cancelAnimationFrame(frame);GameSound.sail(false);ship.classList.remove('moving');land=null;zoom=!FreeSail.active;ship.style.pointerEvents='none';$('fog').style.display='';$('end').close();
 const maxLife=levels[state.difficulty].max;
 $('end').querySelector('div').innerHTML=defaultEndMessage;
 $('compassBadge').innerHTML=PrizeCompass.badge;
 $('heldSword').innerHTML=DragonArt.sword;
 if(typeof PirateShopEngine!=='undefined')PirateShopEngine.refreshHero(state);
 $('lives').innerHTML=artwork.heart.repeat(maxLife);
 for(let j=state.life;j<maxLife;j++)$('lives').children[j].classList.add('lost');
 const water=$('water');
 if(!water.firstElementChild)water.innerHTML=Array.from({length:204},(_,i)=>'<use href="#wave" opacity=".48" transform="translate('+(i%17*150+65)+' '+(Math.floor(i/17)*130+65+30*Math.sin(i))+') scale(.68)"/>').join('');
 draw();MerchantShip.place();RoyalNavy.start();save();
 const prize=state.islands[skullIndex(state)].bonuses?.find(item=>item.opened||item.maze);
 if(prize)return prize.opened?showSkullVictory(prize):playSkullMaze(prize);
 const pending=state.islands[state.ashore];
 if(!state.life&&pending?.finishChest){
   if(pending.count===CHEST_SIZE)chestLoss();
   else{enter(state.ashore);chestRun()}
 }else if(!state.life)$('end').showModal();
 else if(state.ashore!=null)enter(state.ashore);
 else if(!fishingDemo&&!state.ready&&!state.n&&!state.barrelRevealed)briefing()
}
cards.onclick=()=>{
 playUiTap();
 if(FreeSail.active)return FreeSail.destinations();
 cancelAnimationFrame(walking);cancelAnimationFrame(frame);ship.classList.remove('moving');GameSound.sail(false);$('target').setAttribute('visibility','hidden');
 if(state.ready)return showClue();
 if(!state.n)return briefing();
 box('กลับไปฟังผู้เฝ้าท่าเรือเกาะ '+islandNames[state.order[state.n-1]],[['ตกลง']])
};
$('hurt').onclick=()=>{zoom=!zoom;camera()};
$('advancedMenu').onclick=()=>{pausePlay();Advanced.open('map')};
$('reset').onclick=()=>{playUiTap();pausePlay();chooseLevel(true)};
$('again').onclick=()=>{playUiTap();$('end').close();chooseLevel()};$('end').oncancel=e=>e.preventDefault();
window.onresize=()=>{if(state)camera()};
state=fishingDemo?fresh('normal'):SaveManager.load();
if(FreeSail.active&&!BossScene.preview)state??=fresh();
if(Advanced.active){
 if(new URLSearchParams(location.search).get('miniGames')==='1')Advanced.miniGames();
 else Advanced.home()
}
else {if(state)init();else chooseLevel();Advanced.restore()}
if(fishingDemo&&!Advanced.active&&!FreeSail.active)FishingGame.open(true)
