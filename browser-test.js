// Loaded only on the workflow's loopback server, after the lesson module.
import './lesson.js'

const get = id => document.getElementById(id)
function expect(ok, label) {
  if (!ok) throw Error(label)
}

await document.fonts.ready
expect(document.documentElement.scrollWidth <= innerWidth, 'horizontal overflow')
expect(get('result').value === '14', 'initial answer')
get('group').click()
expect(get('result').value === '20', 'grouped answer')
get('values').click()
expect(get('diagram').textContent.includes('5'), 'inner value')
get('whole').click()
expect(get('diagram').textContent.includes('Blood'), 'zoom out')
document.querySelector('#digits button').click()
expect(get('result').value === '24', 'digit change')
get('reset').click()
expect(get('result').value === '14' && get('branches').ariaPressed === 'true', 'reset')
document.body.dataset.verified = 'yes'
