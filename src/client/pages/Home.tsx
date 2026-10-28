import React from 'react';
import { NavigationBar } from "../component/navbar"
import { useNavigate } from 'react-router';
import { info_cookie } from "../component/logic_component/control_info"

export default function Home() {
  const navigate = useNavigate();
  
  let [nickname,setNickname] = React.useState<String>()

   React.useEffect(()=> {
    async function loadNickname() {
        setNickname(await info_cookie())
    }
     loadNickname()
  }
  ,[]);

  const pushlakers = async (e: React.MouseEvent) => {
    e.preventDefault();
   
    const response = await fetch('http://localhost:3000/api/home', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
    })
    
    if(response.ok)
      navigate("/game")
    else
      navigate("/auth")
  }

  return (
    <div className='temp-css'>
      <NavigationBar name = {nickname}/>
      <div className="menu">
        <button className="create-button" onClick={pushlakers}>Crea o entra in una stanza</button>
      </div>
        <div className='Scoreboard'>
        </div>
    </div>
  )
}

//<button className="join-button" onClick={pushlakers}>Entra in una stanza</button>