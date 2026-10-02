import React from 'react';
import { NavigationBar } from "../component/navbar";
import { useNavigate } from 'react-router';
import { io } from 'socket.io-client';

export default function Game() {
    
  const navigate = useNavigate();  
  const socket = io('ws://localhost:3000')
  React.useEffect(() => {

    socket.on('connect', () => {
      console.log("connected")
    })
    console.log("Provo connessione")

  }, [])
  
  const pushJackers = async () => {
      socket.on('disconnect', () => {
          console.log("disconnected")
      })
      console.log("Provo tasto")
    }
    
  return (
    <div>
      <NavigationBar/>
      <div>
        <div className="menu">
          <input id="form" className="testo" type="text" />
          <button id="button-message" className="scopa-button" onClick={pushJackers}>Hello, World!</button>
        </div>
      </div>
    </div> 
  )
}