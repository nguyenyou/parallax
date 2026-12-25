import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'

const {instance} = await WebAssembly.instantiate(await readFile('web/lesson.wasm'))
const {answer, intermediate} = instance.exports
for (let a = 0; a <= 9; a++) {
  for (let b = 0; b <= 9; b++) {
    for (let c = 0; c <= 9; c++) {
      assert.equal(answer(a,b,c,0), a+b*c)
      assert.equal(answer(a,b,c,1), (a+b)*c)
      assert.equal(intermediate(a,b,c,0), b*c)
      assert.equal(intermediate(a,b,c,1), a+b)
    }
  }
}
console.log('Verified both trees for all 1,000 digit triples')
