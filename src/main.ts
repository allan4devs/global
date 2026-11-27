import './style.css'

const button = document.querySelector<HTMLButtonElement>('#hello-button')!
const message = document.querySelector<HTMLElement>('#hello-message')!

button.addEventListener('click', async () => {
  button.disabled = true
  message.textContent = 'Connecting to Go…'
  try {
    const response = await fetch('/api/hola')
    if (!response.ok) throw new Error('Request failed')
    message.textContent = await response.text()
  } catch {
    message.textContent = 'Could not reach the Go server. Try again.'
  } finally {
    button.disabled = false
  }
})
