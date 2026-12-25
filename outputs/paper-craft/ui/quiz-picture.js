function quizPicture(parent,text,skill,refs={}){
 const board=block(parent,'picture quizBoard','');
 const rows=text.split('\n').map(line=>Array.from(line.replace(/\s/g,'')));
 const numbered=skill===Skill.comparison;
 const cross=skill===Skill.direction&&rows.length===3;
 const pairs=skill===Skill.memory&&text.includes('   ')&&rows.length===1;
 const count=rows[0].length;
 const cols=numbered?Math.max(...rows.map(row=>row.length))-1:
   cross?3:skill===Skill.counting&&count>5?Math.ceil(count/2):count;
 board.style.setProperty('--cols',cols);
 if(numbered)board.classList.add('numberRows');
 if(cross)board.classList.add('crossGrid');
 if(pairs)board.classList.add('pairGrid');
 for(const keys of rows){
   const row=block(board,'quizLine','');
   if(numbered)block(row,'lineNumber',keys.shift());
   for(const key of keys){
     if(/^[1-6]$/.test(key))block(row,'cellNumber',key);
     else row.append(QuizIcons.icon(refs[key]??key))
   }
 }
 return board
}

function quizSteps(parent,steps,refs={}){
   const row=block(block(parent,'picture quizBoard',''),'quizLine','');row.style.setProperty('--cols',steps.length);
   steps.forEach((icon,i)=>{
     const step=document.createElement('span');step.className='stepTile';step.append(QuizIcons.icon(refs[icon]??icon));
     const num=document.createElement('small');num.textContent=String(i+1);step.append(num);row.append(step)
   })
}
