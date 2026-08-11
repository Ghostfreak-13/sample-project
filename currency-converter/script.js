const API_BASE = 'https://api.exchangerate.host';
const symbolsEndpoint = `${API_BASE}/symbols`;
const convertEndpoint = `${API_BASE}/convert`;

const el = id => document.getElementById(id);
const amountEl = el('amount');
const baseEl = el('base');
const targetEl = el('target');
const convertBtn = el('convert');
const swapBtn = el('swap');
const statusEl = el('status');
const resultEl = el('result');
const rateEl = el('rate');
const updatedEl = el('updated');
const errorEl = el('error');

let symbolsCache = null;

function showStatus(msg){ statusEl.textContent = msg; }
function showError(msg){ errorEl.textContent = msg; }
function clearError(){ errorEl.textContent = ''; }

async function fetchSymbols(){
  if(symbolsCache) return symbolsCache;
  showStatus('Loading currency list...');
  try{
    const res = await fetch(symbolsEndpoint);
    if(!res.ok) throw new Error(`Symbols request failed: ${res.status}`);
    const data = await res.json();
    if(!data || !data.symbols) throw new Error('No symbols returned');
    symbolsCache = data.symbols;
    return symbolsCache;
  }catch(err){
    showError('Failed to load currency list. ' + err.message);
    throw err;
  }finally{ showStatus(''); }
}

function populateSelects(symbols){
  const codes = Object.keys(symbols).sort();
  baseEl.innerHTML = '';
  targetEl.innerHTML = '';
  for(const code of codes){
    const optText = `${code} — ${symbols[code].description}`;
    const opt1 = document.createElement('option'); opt1.value = code; opt1.textContent = optText;
    const opt2 = opt1.cloneNode(true);
    baseEl.appendChild(opt1);
    targetEl.appendChild(opt2);
  }
  // sensible defaults
  setSelected(baseEl, 'USD');
  setSelected(targetEl, 'EUR');
}

function setSelected(selectEl, value){
  for(const opt of selectEl.options){ if(opt.value === value){ opt.selected = true; return; } }
}

async function convert(){
  clearError();
  resultEl.textContent = '';
  rateEl.textContent = '';
  updatedEl.textContent = '';

  const amount = parseFloat(amountEl.value);
  const from = baseEl.value;
  const to = targetEl.value;
  if(!from || !to){ showError('Please select both currencies'); return; }
  if(Number.isNaN(amount)){ showError('Enter a valid amount'); return; }

  showStatus('Converting...');
  convertBtn.disabled = true;
  swapBtn.disabled = true;
  try{
    const u = `${convertEndpoint}?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&amount=${encodeURIComponent(amount)}`;
    const res = await fetch(u);
    if(!res.ok) throw new Error(`Convert request failed: ${res.status}`);
    const data = await res.json();
    if(data && typeof data.result === 'number'){
      resultEl.textContent = `${formatNumber(amount)} ${from} = ${formatNumber(data.result)} ${to}`;
      if(data.info && typeof data.info.rate === 'number'){
        rateEl.textContent = `Rate: 1 ${from} = ${data.info.rate} ${to}`;
      }
      if(data.date) updatedEl.textContent = `Date: ${data.date}`;
    } else {
      throw new Error('Unexpected response from convert endpoint');
    }
  }catch(err){
    showError('Conversion failed. ' + err.message);
  }finally{
    showStatus('');
    convertBtn.disabled = false;
    swapBtn.disabled = false;
  }
}

function formatNumber(n){
  return Number(n).toLocaleString(undefined, {maximumFractionDigits: 8});
}

function swap(){
  const a = baseEl.value;
  baseEl.value = targetEl.value;
  targetEl.value = a;
  convert();
}

async function init(){
  try{
    const symbols = await fetchSymbols();
    populateSelects(symbols);
    // convert on enter in amount
    amountEl.addEventListener('keydown', e => { if(e.key === 'Enter') convert(); });
    convertBtn.addEventListener('click', convert);
    swapBtn.addEventListener('click', swap);
    // auto-convert default values
    convert();
  }catch(err){
    console.error(err);
  }
}

init();
