import {useState, useEffect} from "react"
import {apiRequest} from "./lib/api"

function App(){
  const [isRegistering, setIsRegistering] = useState(false)
  const [name, setName] = useState("")
  const [dietPreference, setDietPreference] = useState("vegetarian")
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("")
  const [message, setMessage] = useState("")
  const [loading, setLoading] = useState(false)
  const [user, setUser] = useState(null)
  const [checkingSession, setCheckingSession] = useState(true)

  useEffect(()=>{
    apiRequest("/auth/me")
    .then((data)=>setUser(data.user))
    .catch(()=>{})
    .finally(()=>{setCheckingSession(false)})
  },[])

  async function handleSubmit(event){
    event.preventDefault();
    setMessage("");
    setLoading(true)

    try{
      const path = isRegistering?"/auth/register":"/auth/login";
      const body = isRegistering?
      {name,email,password,dietPreference}:{email,password}
      const data = await apiRequest(path,{
        method:"POST",
        body: JSON.stringify(body)
      })
      setUser(data.user)
      setMessage(`Welcome, ${data.user.name}`)
    }catch(error){
      setMessage(error.message)
    }finally{
      setLoading(false)
    }
  }

  async function handleLogout(){
    try{
      await apiRequest("/auth/logout",{method:"POST"})
      setUser(null)
      setIsRegistering(false)
      setMessage("You have logged out.")
    }catch(error){
      setMessage(error.message);
    }
  }
  function switchForm(){
    setIsRegistering(!isRegistering);
    setMessage("")
  }

  if (checkingSession) {
    return <main><p>Checking your session...</p></main>;
  }

  if (user) {
    return (
      <main>
        <h1>GharKaKhana</h1>
        <p>Welcome, {user.name}!</p>
        <button type="button" onClick={handleLogout}>
          Sign out
        </button>
      </main>
    );
  }

  return (
    
    <main>
      <h1>GharKaKhana</h1>
      <h2>{isRegistering?"Create your account":"Sign in"}</h2>

      <form onSubmit={handleSubmit}>
        {isRegistering && (
          <>
             <label htmlFor="name">Name</label>
            <input
              id="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />

            <label htmlFor="dietPreference">Food preference</label>
            <select
              id="dietPreference"
              value={dietPreference}
              onChange={(event) => setDietPreference(event.target.value)}
            >
              <option value="vegetarian">Vegetarian</option>
              <option value="eggetarian">Eggetarian</option>
              <option value="non-vegetarian">Non-vegetarian</option>
            </select>
          </>
        )}
        <label htmlFor="email">Email</label>
        <input
          id = "email"
          type = "email"
          value = {email}
          onChange = {(event=>setEmail(event.target.value))}
          required
        />
        <label htmlFor="password">Password</label>
        <input
        id="password"
        type="password"
        value={password}
        onChange={(event)=>setPassword(event.target.value)}
        required
        />

        <button type="submit" disabled={loading}>
          {loading? "Please wait...":isRegistering?"Create account":"Sign in"}
        </button>
      </form>

      {message && <p role = "status">{message}</p>}
      <button type="button" onClick={switchForm}>
        {isRegistering
          ? "Already have an account? Sign in"
          : "New here? Create an account"}
      </button>

    </main>
  )
}

export default App;