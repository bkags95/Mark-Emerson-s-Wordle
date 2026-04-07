<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Mark Emerson's Wordle</title>
<style>
body { font-family: Arial; text-align:center; background:#121212; color:white; }
h1 { margin:20px; }
.grid { display:grid; gap:6px; justify-content:center; margin-bottom:20px; }
.row { display:flex; gap:6px; }
.cell { width:60px; height:60px; display:flex; align-items:center; justify-content:center; font-size:24px; font-weight:bold; border:2px solid #555; text-transform:uppercase; background:#1f1f1f; transition: transform 0.3s; }
.flip { transform: rotateX(180deg); }
.green { background:#22c55e; color:white; }
.yellow { background:#eab308; color:white; }
.gray { background:#6b7280; color:white; }
.keyboard { max-width:600px; margin:auto; }
.keyrow { display:flex; justify-content:center; margin:5px 0; }
button { margin:2px; padding:10px; cursor:pointer; font-weight:bold; border:none; border-radius:4px; }
.wide { padding:10px 20px; }
#shareBtn { margin-top:10px; background:#2563eb; color:white; }
</style>
</head>
<body>
<h1>Mark Emerson's Wordle</h1>
<div id="board" class="grid"></div>
<div id="keyboard" class="keyboard"></div>
<div id="result"></div>
<button id="shareBtn">Share Results</button>

<script>
// Daily challenge logic (same word each day)
const ALL_WORDS = ["SHIT","FUCK","DICK","COCK","PISS","DAMN","HELL","CRAP","BAST","TWAT","CUNT","ASSHO","BITCH","SLUT","TITS"];
const WORD_LENGTH = 5;
const MAX_GUESSES = 6;

function getDailyWord() {
  const today = new Date();
  const index = today.getDate() + today.getMonth() * 31; // simple deterministic daily index
  return ALL_WORDS[index % ALL_WORDS.length];
}

const target = getDailyWord();
let guesses = [];
let current = "";
let gameOver = false;
let keyColors = {};

const board = document.getElementById("board");
const keyboard = document.getElementById("keyboard");
const result = document.getElementById("result");
const shareBtn = document.getElementById("shareBtn");

function drawBoard(){
  board.innerHTML="";
  for(let i=0;i<MAX_GUESSES;i++){
    const row=document.createElement("div");
    row.className="row";
    const guess=guesses[i]||(i===guesses.length?current:"");

    for(let j=0;j<WORD_LENGTH;j++){
      const cell=document.createElement("div");
      cell.className="cell";
      const letter=guess[j]||"";
      cell.textContent=letter;

      if(guesses[i]){
        cell.classList.add("flip");
        setTimeout(()=>{
          if(target[j]===letter){ cell.classList.add("green"); keyColors[letter]="green"; }
          else if(target.includes(letter)){ if(keyColors[letter]!="green") keyColors[letter]="yellow"; cell.classList.add("yellow"); }
          else { keyColors[letter]="gray"; cell.classList.add("gray"); }
        }, j*300);
      }
      row.appendChild(cell);
    }
    board.appendChild(row);
  }
  updateKeyboard();
}

function handleKey(key){
  if(gameOver) return;

  if(key==="ENTER"){
    if(current.length===WORD_LENGTH){
      guesses.push(current);
      if(current===target){
        gameOver=true;
        result.textContent="You nailed it.";
      } else if(guesses.length===MAX_GUESSES){
        gameOver=true;
        result.textContent="Word was: "+target;
      }
      current="";
      drawBoard();
    }
  }
  else if(key==="BACK") current=current.slice(0,-1);
  else if(/^[A-Z]$/.test(key)&&current.length<WORD_LENGTH) current+=key;

  drawBoard();
}

function createKey(label, onClick, className=""){ const btn=document.createElement("button"); btn.textContent=label; btn.className=className; btn.onclick=onClick; return btn; }

function drawKeyboard(){
  keyboard.innerHTML="";
  const rows=["QWERTYUIOP","ASDFGHJKL","ZXCVBNM"];

  rows.forEach(r=>{
    const div=document.createElement("div");
    div.className="keyrow";
    r.split("").forEach(k=>div.appendChild(createKey(k,()=>handleKey(k))));
    keyboard.appendChild(div);
  });

  const bottom=document.createElement("div");
  bottom.className="keyrow";
  bottom.appendChild(createKey("ENTER",()=>handleKey("ENTER"),"wide"));
  bottom.appendChild(createKey("BACK",()=>handleKey("BACK"),"wide"));
  keyboard.appendChild(bottom);
}

function updateKeyboard(){
  document.querySelectorAll("button").forEach(btn=>{
    const key=btn.textContent;
    if(keyColors[key]){
      btn.style.background = keyColors[key]==="green"?"#22c55e":keyColors[key]==="yellow"?"#eab308":"#6b7280";
      btn.style.color="white";
    }
  });
}

shareBtn.onclick = ()=>{
  let shareText = `Mark Emerson's Wordle\n`;
  guesses.forEach(g=>{
    for(let i=0;i<WORD_LENGTH;i++){
      if(target[i]===g[i]) shareText+="🟩";
      else if(target.includes(g[i])) shareText+="🟨";
      else shareText+="⬛";
    }
    shareText+="\n";
  });
  navigator.clipboard.writeText(shareText).then(()=>alert("Results copied to clipboard!"));
}

window.addEventListener("keydown",e=>{
  if(e.key==="Enter") handleKey("ENTER");
  else if(e.key==="Backspace") handleKey("BACK");
  else handleKey(e.key.toUpperCase());
});

// init

drawKeyboard();
drawBoard();
</script>
</body>
</html>
