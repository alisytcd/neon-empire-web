export type Listener = (token: string | null) => void

let jwtToken: string | null = null
const listenerFunctions: Listener[] = []

export function setToken(token: string) {
  jwtToken = token
  notifyListeners(jwtToken)
}

export function getToken() {
  return jwtToken
}

export function clearToken() {
  jwtToken = null
  notifyListeners(jwtToken)
}

export function subscribe(listener: Listener) {
  listenerFunctions.push(listener)
  return () => {
    listenerFunctions.splice(listenerFunctions.indexOf(listener), 1)
  }
}

function notifyListeners(token: string | null): void {
  for (const listener of listenerFunctions) {
    listener(token)
  }
}
