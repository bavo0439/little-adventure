let state,land,frame,notice,zoom=false,px,py,cam,drag,tap=true;
function fresh(difficulty='normal'){
 const count=levels[difficulty].smallIslands;
 const species=drawIslandAnimals(count);
 return {viewSides:PerspectiveQuiz.deck(),backScenes:BackViewQuiz.deck(),reflections:ReflectionQuiz.start(),difficulty,life:levels[difficulty].max,mapVersion:4,islands:Archipelago.generate(W,H,count),
 order:shuffle(species.map((_,i)=>i)),species,pics:shuffle(Object.keys(objects)).slice(0,count),riddles:species.map(id=>pick(fauna[id].slice(1))),n:0,ready:false,seen:[],stars:0}
}
function pausePlay(){
 cancelAnimationFrame(walking);cancelAnimationFrame(frame);ship.classList.remove('moving');GameSound.sail(false);
 $('target').setAttribute('visibility','hidden');save()
}
function restart(difficulty=state.difficulty){
 cancelAnimationFrame(walking);
 const previous=state;
 const {crew,stars,coins,compasses,wardrobe}=previous;
 crew.round++;
 state={...fresh(difficulty),crew,stars,coins,compasses,wardrobe};init(previous)
}
