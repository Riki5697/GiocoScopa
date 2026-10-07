import React from 'react';
import { NavigationBar } from "../component/navbar"
import { useNavigate } from 'react-router';

export default function Home() {
  const navigate = useNavigate();
  const pushlakers = async (e: React.MouseEvent) => {
    e.preventDefault();
    const response = await fetch('http://localhost:3000/api', {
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
      <NavigationBar/>
      <div>
        <div className="menu">
          <button className="scopa-button" onClick={pushlakers}>Gioca a Scopa</button>
        </div>
        <div className='Scoreboard'>
        </div>
      </div>
    </div>
  )
}