import "./App.css"
import Footer from "./components/Footer"
import Header from "./components/Header"
import Hero from "./components/Hero"
import TabContent from "./components/TabContent"
import LoginForm from "./components/LoginForm"
import { useState, useEffect } from "react"
import { getToken, subscribe, clearToken } from "./auth/tokenStore"
import type { Listener } from "./auth/tokenStore"

function App() {
  const [loginFormVisible, setLoginFormVisibility] = useState(false)
  const [isLoggedIn, setLoggedIn] = useState(getToken() !== null)

  const listener: Listener = (token) => {
    setLoggedIn(token !== null)
  }

  useEffect(() => {
    const subscription = subscribe(listener)
    //returns subscription function back to unsubscribe
    return subscription
  }, [])

  const logoutUser = () => {
    clearToken()
  }

  return (
    <>
      {loginFormVisible && (
        <LoginForm setLoginFormVisibility={setLoginFormVisibility} />
      )}
      <Header
        setLoginFormVisibility={setLoginFormVisibility}
        isLoggedIn={isLoggedIn}
        logoutUser={logoutUser}
      />
      <Hero />
      <TabContent />
      <Footer />
    </>
  )
}

export default App
