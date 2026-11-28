import "./App.css"
import Footer from "./components/Footer"
import Header from "./components/Header"
import Hero from "./components/Hero"
import TabContent from "./components/TabContent"
import LoginForm from "./components/LoginForm"
import { useState } from "react"

function App() {
  const [loginFormVisible, setLoginFormVisibility] = useState(false)
  const [accessToken, setAccessToken] = useState<string | null>(null)
  const isLoggedIn = accessToken ? true : false

  const logoutUser = () => {
    setAccessToken(null)
  }

  return (
    <>
      {loginFormVisible && (
        <LoginForm
          setLoginFormVisibility={setLoginFormVisibility}
          setAccessToken={setAccessToken}
        />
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
