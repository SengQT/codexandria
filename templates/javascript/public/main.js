const message = document.getElementById('message')

try {
  const response = await fetch('/api/hello')
  message.textContent = (await response.json()).message
} catch {
  message.textContent = 'Could not reach the server.'
}
