// PXT accepts run messages containing executable code. Only trust our parent.
window.addEventListener('message', event => {
  if (parent === window || event.source !== parent || event.origin !== location.origin)
    event.stopImmediatePropagation()
}, true)
window.addEventListener('keydown', event => {
  if (!event.repeat && ['ArrowLeft','ArrowRight','a','b','A','B'].includes(event.key)) {
    event.preventDefault()
    parent.postMessage({type:'key',key:event.key},location.origin)
  }
}, true)
