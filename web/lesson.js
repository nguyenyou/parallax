const byId = id => document.getElementById(id)
const digits = [...document.querySelectorAll('#digits button')]
const levels = ['whole', 'branches', 'values']
let grouped = false
let level = 'branches'
let blood

function node(x, y, label, active = false) {
  const stamp = active ? `<rect x="${x-31}" y="${y-20}" width="62" height="40"/>` : ''
  return `<g>${stamp}<text x="${x}" y="${y}" class="${active ? 'active' : ''}">${label}</text></g>`
}

function render() {
  const [a,b,c] = digits.map(d => Number(d.textContent))
  const value = blood.answer(a,b,c,grouped)
  const inner = blood.intermediate(a,b,c,grouped)
  const pair = grouped ? `${a} + ${b}` : `${b} × ${c}`
  const last = grouped ? `${inner} × ${c}` : `${a} + ${inner}`
  const expression = grouped ? `(${pair}) × ${c}` : `${a} + ${pair}`
  byId('left').textContent = grouped ? '(' : ''
  byId('right').textContent = grouped ? ')' : ''
  byId('result').textContent = value
  byId('normal').ariaPressed = String(!grouped)
  byId('group').ariaPressed = String(grouped)
  for (const name of levels) byId(name).ariaPressed = String(level === name)
  byId('status').textContent = `${pair} gives ${inner}. then ${last} gives ${value}.`
  const diagram = byId('diagram')
  const values = level === 'values'
  const x = grouped ? 148 : 392
  const root = grouped ? '×' : '+'
  const op = grouped ? '+' : '×'
  if (level === 'whole') {
    diagram.innerHTML = node(114,123,expression) +
      '<path d="M224 123H300m-9 -8 9 8 -9 8 M395 123H455m-9 -8 9 8 -9 8"/>' +
      node(347,123,'Blood') + node(497,123,value,true)
    byId('explanation').textContent = 'one expression goes in. one number comes out. choose tree to look inside.'
  } else {
    diagram.innerHTML = `<path d="M270 32L148 120M270 32L392 120M${x} 120l-88 94M${x} 120l88 94"/>` +
      node(270,32,values ? value : root,true) +
      node(x,120,values ? inner : op,true) +
      node(540-x,120,grouped ? c : a,true) +
      node(x-88,214,grouped ? a : b) + node(x+88,214,grouped ? b : c)
    byId('explanation').textContent = values ?
      `replace ${pair} with ${inner}. the root now has everything it needs to compute ${last}.` :
      `the lower fork groups ${pair}. the ${root} at the root combines its result with ${grouped ? c : a}.`
  }
  diagram.setAttribute('aria-label', `${expression} equals ${value}. ${byId('explanation').textContent}`)
}

function setLevel(next) {
  level = next
  render()
}

try {
  const response = await fetch('./lesson.wasm')
  if (!response.ok) throw Error('HTTP ' + response.status)
  const {instance} = await WebAssembly.instantiate(await response.arrayBuffer())
  blood = instance.exports
  digits.forEach((digit, i) => {
    digit.setAttribute('aria-label', 'Increase digit ' + (i+1) + ' modulo ten')
    digit.onclick = () => {
      digit.textContent = (Number(digit.textContent)+1)%10
      render()
    }
  })
  byId('normal').onclick = () => { grouped = false; render() }
  byId('group').onclick = () => { grouped = true; render() }
  byId('reset').onclick = () => {
    digits.forEach((digit, i) => { digit.textContent = i+2 })
    grouped = false
    setLevel('branches')
  }
  for (const name of levels) byId(name).onclick = () => setLevel(name)
  document.querySelector('a[href="#whole"]').onclick = () => setLevel('whole')
  document.querySelector('a[href="#tree"]').onclick = () => setLevel('branches')
  render()
} catch (error) {
  console.error(error)
  byId('status').textContent = 'could not load the Blood lesson. reload in a browser with WebAssembly enabled.'
  document.querySelectorAll('button').forEach(button => { button.disabled = true })
}
