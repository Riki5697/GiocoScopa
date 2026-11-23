import React from 'react';
import { useNavigate } from 'react-router';

import { io, Socket } from 'socket.io-client';

import Grid from '../component/game_component/grid';
import { Nickname_From_Cookie } from "../component/logic_component/control_info"
import NavigationBar from "../component/navbar"
import ListItem from '../component/list';

import type { RoomData, table_state, player_state, endgame_stats } from "../../shared/types";
import { AnimatePresence, motion } from 'motion/react';

type status = "ongoing" | "last_card" | "finished_game" | null;

export default function Game() {

  let [nickname,setNickname] = React.useState<string>()
  
  React.useEffect(()=> {
      async function loadNickname() {
          setNickname(await Nickname_From_Cookie());
      }

      loadNickname();
    }
  ,[]);

  const socketInstance = React.useRef<Socket>(null);
  let [messagesend, setmessagesend] = React.useState('');
  let [list, set_list] = React.useState<Boolean | null>(true);
  let [rooms, set_rooms] = React.useState<RoomData[]>();

  let [game_status, set_game_status] = React.useState<status>(null)

  let [selectedroom, setselectedroom] = React.useState<string>("");
  let [state_table, set_state_table] = React.useState<table_state>();
  let [state_hand, set_state_hand] = React.useState<player_state>();
  let [notification, set_notification] = React.useState<string>("");

  let [end_game_player, set_end_game_player] = React.useState<endgame_stats>();
  let [end_game_adversary, set_end_game_adversary] = React.useState<endgame_stats>();

  let [final_result_player,set_final_result_player] = React.useState<string>("");
  let [final_result_adversary,set_final_result_adversary] = React.useState<string>("");

  const navigate = useNavigate();
    
  let socket:any = null
    React.useEffect(() => { 
      if(!socketInstance.current)
      {
        socket = io('ws://localhost:3000');
        socketInstance.current = socket;
  
        //Eventi che possono essere richiamati dal server
        socket.on('connect', () => {
          console.log("connected");
          socket.emit("update_list");
        })

        socket.on("connect_error", (err:any) => {
          //Motivo dell'errore
          console.log(err.message);
          //Descrizioni supplementari sull'errore
          console.log(err.description);
          //altre info sul contesto dell'errore
          console.log(err.context);
        });

        socket.on('throw_exception',(error_message:string) => {
          alert(error_message);
          console.log(error_message);
        })

        socket.on("updated_list", (list:any) => {
          let jsonedlist = JSON.parse(list);
          set_rooms(jsonedlist);
        })
        
        socket.on('join_event_complete',(message:string) => {
          set_list(false);
          alert(message);
          set_game_status("ongoing");
        })

        socket.on('message_to_opponent', (message:any) => {
          set_list(false);
          alert(message);
          set_game_status("ongoing");
        })
        
        socket.on('popup_event', (message:string) => {
         set_notification(message);
         setTimeout(()=>{
          set_notification("");
         },2500)
        })
        
        //Aggiorna lo stato del tavolo
        socket.on("update_game_table", (new_state:table_state) => {
           set_state_table(new_state);
        })

        //Aggiorna lo stato della mano di tutti
        socket.on("update_game_hand", (new_state:player_state) => {
          set_state_hand(new_state);
        })

        //Gestione disconnessione dell'altro giocatore
        socket.on("game_disconnection", (message:string) => {
          alert(message);
          navigate("/");
        })

        socket.on("last_state", (last_state:table_state) => {
          set_game_status("last_card");
          setTimeout(()=>{
            set_state_table(last_state);
          },2000);
        })

        //Gestione punti, devo mettere anche la navigazione alla pagina principale
        socket.on("finish_game", (first_stat:endgame_stats, second_stat:endgame_stats, final_result1:string, final_result2:string) => {
          try{
            //Per i punteggi
            set_end_game_player(first_stat);
            set_end_game_adversary(second_stat);
            //Per chi ha vinto o perso
            set_final_result_player(final_result1);
            set_final_result_adversary(final_result2);

            set_list(null);
          }catch(err){
            console.log(err);
          }
        })

        socket.on('disconnect', () => {
              console.log("disconnected")
          })
        }

        return () => {
          socket.off();
          socket.disconnect()
        }
      }, []);
    
    //comandi per la stanza e il gioco
    const CreateRoom = async (e: React.MouseEvent) => {
      e.preventDefault();
      socketInstance.current!.emit("create_room", messagesend, nickname)
      setselectedroom(messagesend)
    }

    const JoinRoom = async (e: React.MouseEvent, room_name:string) => {
      e.preventDefault();
      socketInstance.current!.emit("join_room", room_name, nickname);
      setselectedroom(room_name);
    }

    const DeleteRoom = async (e:React.MouseEvent) =>{
      e.preventDefault();
      socketInstance.current!.emit("delete_room");
    }

    const Reloadlist = async (e: React.MouseEvent) => {
      e.preventDefault();
      socketInstance.current!.emit("update_list");
    }

    //il giocatore manda il nome della stanza in cui si trova 
    const PlayCard = async (e: React.MouseEvent, movement:string, selected_cards?:string) => {
      e.preventDefault();
      socketInstance.current!.emit("play_card", selectedroom, movement, selected_cards);
    }

    const LastCardEvent = async () => {
      set_game_status("finished_game");
      socketInstance.current!.emit("finished_game", selectedroom);
    }
  
  
  if(list)
  {
        return (
          <div className='list-page'>
            <NavigationBar name = {nickname}/>
            <div className='room-options'>
              <div className='room-controls'>
                <input value={messagesend} className="testo" type="text" placeholder='Inserisci nome della stanza che vuoi creare' onChange={(e) => setmessagesend(e.target.value)}/>
                <button onClick={CreateRoom} className='all-buttons'>Crea Stanza</button>
              </div>
              <div className='list-container'>
                <table className='table-room'>
                  <thead>
                    <tr>
                      <th>Nome Stanza</th>
                      <th>Creata dal giocatore</th>
                      <th>Posti Disponibili</th>
                      <th><button onClick={Reloadlist} className='button-reload'/></th>
                    </tr>
                  </thead>
                  <tbody>
                    <ListItem roomslist = {rooms} joinCallback = {JoinRoom}/>
                  </tbody>
                  <tfoot></tfoot>
                </table>
              </div>
               <button className='all-buttons' onClick={DeleteRoom}>
                Elimina Stanza Creata 
              </button>
            </div>
            <div>
             
            </div>
          </div> 
        )
  }
  else if(list == false)
  {
      return (
        <div>
          <div className='container-alert'>
            <AnimatePresence>
              {
                notification ? (
                    <motion.div
                      initial={{ opacity: 0, y: -20, scale: 0.9 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -20, scale: 0.9, transition:{duration:1.0} }}
                      className='scopa_alert'
                    >
                      {notification}
                    </motion.div>
                ) : null
              }
            </AnimatePresence>
          </div>
            <Grid table_card = {state_table} player_hand = {state_hand} game_status = {game_status} playcardCallback={PlayCard} lastcardCallback = {LastCardEvent}/>
        </div>
      )
   }

  if(end_game_player && end_game_adversary && game_status === "finished_game" && list == null)
  {
    return(
      <div className='list-page'>
        <div>
          <NavigationBar name={nickname}/>
        </div>
        <div className='end-game'>
          Epilogo Partita
         <table className='table-room table-end-game'>
            <thead></thead>
            <tbody>
              <tr>
                <td>{end_game_player.player_name}</td>
                <td>Giocatori</td>
                <td>{end_game_adversary.player_name}</td>
              </tr>
              <tr>
                <td>{end_game_player.point_cards}</td>
                <td className='point-type'>Carte</td>
                <td>{end_game_adversary.point_cards}</td>
              </tr>
              <tr>
                <td>{end_game_player.point_gold}</td>
                <td className='point-type'>Denari</td>
                <td>{end_game_adversary.point_gold}</td>
              </tr>
              <tr>
                <td>{end_game_player.point_settebello}</td>
                <td className='point-type'>Settebello</td>
                <td>{end_game_adversary.point_settebello}</td>
              </tr>
              <tr>
                <td>{end_game_player.point_settanta}</td>
                <td className='point-type'>Settanta</td>
                <td>{end_game_adversary.point_settanta}</td>
              </tr>
              <tr>
                <td>{end_game_player.point_scopa}</td>
                <td className='point-type'>Scopa</td>
                <td>{end_game_adversary.point_scopa}</td>
              </tr>
              <tr>
                <td>{final_result_player}</td>
                <td className='point-type final-point-type'>Risultato</td>
                <td>{final_result_adversary}</td>
              </tr>
            </tbody>
            <tfoot></tfoot>
          </table>
          <button className='all-buttons' onClick={() => navigate("/")}>Torna alla home</button>
        </div>
      </div>
    )
  }
}