import React from 'react';
import { useNavigate } from 'react-router';
import { io, Socket } from 'socket.io-client';
import Grid from '../component/game_component/grid';
import { info_cookie } from "../component/logic_component/control_info"
import { NavigationBar } from "../component/navbar"
import ListItem from '../component/list';

interface Card_info{
    suit:string;
    number:number;
}

interface RoomData {
  name: string;
  roomsize: number;
  creator_nick: string;
}

interface table_state{
    tables : Card_info[],
    decks  : number
}

interface player_state{
    taken_cards : number,
    hand_cards : Card_info[],
    adversary_cards : number
}

interface endgame_stats{
    player_name:string,
    point_cards:number,
    point_gold:number,
    point_settebello:boolean,
    point_settanta:boolean,
    point_scopa:number
}

export default function Game() {

   let [nickname,setNickname] = React.useState<string>()
  
     React.useEffect(()=> {
      async function loadNickname() {
          setNickname(await info_cookie())
      }
       loadNickname()
    }
    ,[]);

  const socketInstance = React.useRef<Socket>(null);
  let [messagesend,setmessagesend] = React.useState('');
  let [lista,setlista] = React.useState<Boolean | null>(true);
  let [rooms, setrooms] = React.useState<RoomData[]>();

  let [selectedroom, setselectedroom] = React.useState<string>("");
  let [state_table, set_state_table] = React.useState<table_state>();
  let [state_hand, set_state_hand] = React.useState<player_state>();

  let [end_game_player, set_end_game_player] = React.useState<endgame_stats>();
  let [end_game_adversary, set_end_game_adversary] = React.useState<endgame_stats>();

  const navigate = useNavigate()
    
  let socket:any = null
    React.useEffect(() => {
      if(!socketInstance.current)
      {
        socket = io('ws://localhost:3000')
        socketInstance.current = socket
  
        //Questi sono eventi in cui il client rimane in ascolto in caso di emit da parte del server
        socket.on('connect', () => {
          console.log("connected")
          socket.emit("update_list")
        })

        socket.on("connect_error", (err:any) => {
          // the reason of the error, for example "xhr poll error"
          console.log(err.message);

          // some additional description, for example the status code of the initial HTTP response
          console.log(err.description);

          // some additional context, for example the XMLHttpRequest object
          console.log(err.context);
        });

        socket.on('throw_exception',(error_message:string) => {
          alert(error_message)
          console.log(error_message)
          //process.exit(1);
        })

        socket.on("updated_list", (list:any) => {
          let jsonedlist = JSON.parse(list);
          //console.log(jsonedlist)
          setrooms(jsonedlist)
        })
        
        socket.on('join_event_complete',(message:string) => {
          setlista(false);
          alert(message)
          //process.exit(1);
        })

        socket.on('messageinroom_adversary', (message:any) => {
          setlista(false);
          alert(message);
          console.log(message);
        })
        
        socket.on('messageinroom', (message:string) => {
          setmessagesend('')
          setmessagesend(message)
          console.log(message)
        })
        
        //aggiorna lo stato del tavolo
        socket.on("update_game_table", (new_state:table_state) => {
           set_state_table(new_state)
        })

        //aggiorna lo stato della mano di tutti
        socket.on("update_game_hand", (new_state:player_state) => {
           set_state_hand(new_state)
        })

        //gestione punti, devo mettere anche la navigazione alla pagina principale
        socket.on("finish_game", (first_stat:endgame_stats, second_stat:endgame_stats) => {
          setlista(null);
          set_end_game_player(first_stat);
          set_end_game_adversary(second_stat);
        })

        socket.on('disconnect', () => {
              console.log("disconnected")
          })
        }
        return () => {
          socket.off();
          socket.disconnect()
        }
      }, [])
  
    
    //comandi per la stanza e il gioco
    const CreaStanza = async (e: React.MouseEvent) => {
      e.preventDefault();
      socketInstance.current!!.emit("create_room", messagesend, nickname)
      setselectedroom(messagesend)
    }

    const EntraStanza = async (e: React.MouseEvent, room_name:string) => {
      e.preventDefault();
      socketInstance.current!!.emit("join_room", room_name, nickname);
      setselectedroom(room_name)
    }

    const reloadlist = async (e: React.MouseEvent) => {
      e.preventDefault();
      socketInstance.current!!.emit("update_list");
    }

    //il giocatore manda il nome della stanza in cui si trova 
    const GiocaCarta = async (e: React.MouseEvent, movement:string, selected_cards?:string) => {
      e.preventDefault();
      console.log(selected_cards);
      socketInstance.current!!.emit("play_card", selectedroom, nickname, movement, selected_cards);
    }

  if(lista)
  {
        return (
          <div className='list-page'>
            <div>
              <NavigationBar name = {nickname}/>
            </div>
            <input value={messagesend} className="testo" type="text" placeholder='Inserisci nome della stanza che vuoi creare' onChange={(e) => setmessagesend(e.target.value)}/>
            <button onClick={reloadlist} className='button-reload'/>
            <div className='list-container'>
              <table className='table-room'>
                <thead>
                  <tr>
                    <th>Nome Stanza</th>
                    <th>Creata dal giocatore</th>
                    <th>Posti Disponibili</th>
                    <th><button onClick={CreaStanza}>Crea Stanza</button></th>
                  </tr>
                </thead>
                <tbody>
                  <ListItem roomslist = {rooms} joinCallback = {EntraStanza}/>
                </tbody>
                <tfoot></tfoot>
              </table>
            </div>
          </div> 
        )
  }
  else if(lista == false)
  {
      return (
        <div>
          <Grid table_card = {state_table} player_hand = {state_hand} playcardCallback={GiocaCarta}/>
        </div>
      )
   }

  if(!end_game_player && !end_game_adversary)
  {
    return(
      <div className='list-page'>
        <div>
          <NavigationBar name={nickname}/>
        </div>
        
        <div>
          Epilogo Partita
         <table className='table-room'>
            <thead></thead>
            <tbody>
              <tr>
                <td>Punti amico</td>
                <td>Carte</td>
                <td>Punti avversario</td>
              </tr>
              <tr>
                <td>Punti amico</td>
                <td>Denari</td>
                <td>Punti avversario</td>
              </tr>
              <tr>
                <td>Punti amico</td>
                <td>Settebello</td>
                <td>Punti avversario</td>
              </tr>
              <tr>
                <td>Punti amico</td>
                <td>Settanta</td>
                <td>Punti avversario</td>
              </tr>
              <tr>
                <td>Punti amico</td>
                <td>Scopa</td>
                <td>Punti avversario</td>
              </tr>
              <tr>
                <td>Punti amico</td>
                <td>Complessivo Punti</td>
                <td>Punti avversario</td>
              </tr>
            </tbody>
            <tfoot></tfoot>
          </table>
        </div>
        
      </div>
    )
  }
}

