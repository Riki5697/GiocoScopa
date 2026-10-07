import React from 'react';
import { NavigationBar } from "../component/navbar";
import { useNavigate } from 'react-router';
import { io } from 'socket.io-client';
import { Socket } from 'socket.io';
import Grid from '../component/game_component/grid';


export default function Game() {

  const socketInstance = React.useRef<Socket>(null)
  let [message,setmessage] = React.useState('')
  let [messagesend,setmessagesend] = React.useState('')
    
  const navigate = useNavigate();  
  let socket:any = null;
  try{
    React.useEffect(() => {
      socket = io('ws://localhost:3000')
      //Questi sono eventi in cui il client rimane in ascolto in caso di emit da parte del server
      socket.on('connect', () => {
        console.log("connected")
      })

       socket.on('messageinroom', (message:any) => {
        setmessage('')
        setmessage(message)
        console.log(message)
      })

      socket.on('disconnect', () => {
          console.log("disconnected")
      })

      socketInstance.current = socket

      return () => {
        socket.off();
        socket.disconnect()
      }
    }, [])

  }catch(err){
    console.log("ERRORE: "+ err)
  }
  
  const pushJackers = async (e: React.MouseEvent) => {
    //in questo caso emit legge il nome dell'evento (salam) e lo manda al server
    //il server capisce quale evento e' stato chiamato ed esegue l'evento che è
    //associato a "salam"
      e.preventDefault();
      socketInstance.current!!.emit("join_room", messagesend)
      //socketInstance.current!!.emit('evento_creato','messaggio ricevuto')
    }

    const sendmessage = async (e: React.MouseEvent) => {
      e.preventDefault();
      socketInstance.current!!.emit("send_message_in_room", messagesend)
    }
 
  return (
    <div>
      <div>
        <Grid/>
      </div>
    </div> 
  )
}

/* <input value={message} className="testo" type="text" onChange={(e) => setmessage(e.target.value)}/>
          <button id="button-message" className="scopa-button" onClick={pushJackers}>Hello, World!</button>
          <input value={messagesend} className="testo" type="text" onChange={(e) => setmessagesend(e.target.value)}/>
          <button id="button-message" className="" onClick={sendmessage}>Manda sto messaggio!</button> */