// Filtering never leaves this document. Links to answers work even during a search.
const search = document.querySelector('.search input')
if (search) {
  const results = document.querySelector('.results')
  const sections = [...document.querySelectorAll('#answers section')]
  const normalize = text => text.toLowerCase().replace(/[-’']/g, '')
  const questions = [...document.querySelectorAll('details')].map(item => ({
    item,
    text: normalize(item.parentElement.querySelector('h2').textContent + ' ' + item.textContent)
  }))

  function filterTopics() {
    const terms = normalize(search.value).trim().split(/\s+/).filter(Boolean)
    let matches = 0
    for (const { item, text } of questions) {
      item.hidden = !terms.every(term => text.includes(term))
      if (!item.hidden) matches++
    }
    for (const section of sections) section.hidden = !section.querySelector('details:not([hidden])')
    results.textContent = !terms.length ? '' : matches
      ? results.dataset.count + ' · ' + matches
      : results.dataset.empty
  }

  function showAnswer(hash) {
    const target = document.getElementById(hash.slice(1))
    if (!target) return
    if (search.value) {
      search.value = ''
      filterTopics()
    }
    if (target.matches('details')) target.open = true
  }

  search.parentElement.hidden = false
  search.addEventListener('input', filterTopics)
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', () => showAnswer(link.hash))
  })
  window.addEventListener('hashchange', () => showAnswer(location.hash))
  showAnswer(location.hash)
}

// Each preview remains an ordinary link to the original screenshot without JS.
const phone = document.querySelector('.phone')
if (phone) {
  const image = phone.querySelector('img')
  const choices = document.querySelector('.choices')
  const tour = phone.parentElement
  const narrow = window.matchMedia('(max-width: 45rem)')
  function placePreview() {
    if (narrow.matches) {
      choices.querySelector('[aria-current]').after(phone)
    } else {
      tour.append(phone)
    }
  }
  phone.setAttribute('aria-live', 'polite')
  choices.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
      event.preventDefault()
      choices.querySelector('[aria-current]').removeAttribute('aria-current')
      link.setAttribute('aria-current', 'true')
      image.alt = link.dataset.alt
      image.src = link.href
      placePreview()
      if (narrow.matches) link.scrollIntoView({block: 'start'})
    })
  })
  narrow.addEventListener('change', placePreview)
  placePreview()
}
