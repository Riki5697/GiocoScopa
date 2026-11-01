import { Socket } from "socket.io";

import { Room } from "./room_handler";
import { Player } from "./player";

let roomList = new Map<string, Room>();
let playerList = new Map<string, Player>();

interface endgame_stats{
    player_name:string,
    point_cards:number,
    point_gold:number,
    point_settebello:boolean,
    point_settanta:boolean,
    point_scopa:number
}

export default function connectionWebsocket(io:any){
    
    io.once('connect', (socket:Socket) => {
        
       console.log('a user connected: '+ socket.id);
       
        //eventi creazione e join rooom
        socket.on('create_room', (name_room:string, nickname:string) => { 
            const player = new Player(socket.id, nickname);
            playerList.set(socket.id, player);
            try{
                let createdRoom = new Room (nickname,name_room, 2, player);
                roomList.set(name_room,createdRoom);
                socket.join(name_room);
            }catch(err)
            {
                socket.emit("throw_exception", err);
                roomList.delete(name_room);
            }
        });

        socket.on('join_room', (name_room:string, nickname:string) => {
            let choicedRoom = roomList.get(name_room)
            if(choicedRoom && choicedRoom.name == name_room && choicedRoom.roomsize > 0){
                const player = new Player(socket.id, nickname);
                playerList.set(socket.id, player);
                socket.join(name_room);
                choicedRoom.modifysize(player);
                socket.emit("join_event_complete", "sei entrato nella stanza: " + name_room);
                socket.to(name_room).emit("messageinroom_adversary",  "Nuovo sfidante entrato in stanza: "+ nickname);
                
                //la partita inizia quando si connette l'altro giocatore e arriva il messaggio di avvenuta entrata
                choicedRoom.gamestate.init();
                //aggiorna lo stato del tavolo
                io.to(choicedRoom.name).emit('update_game_table', (choicedRoom.gamestate.table_state()))
                //player1, do le sue carte e lo stato dell'avversario player2
                socket.to(choicedRoom.name).emit('update_game_hand', (choicedRoom.gamestate.otherstate(nickname)))
                //player2, do le sue carte e lo stato dell'avversario player1
               socket.emit('update_game_hand', (choicedRoom.gamestate.newstate(nickname)))
            }
            else
                socket.emit("throw_exception", "Accesso alla stanza non consentito")
        });

        socket.on('update_list',() => {
            socket.emit("updated_list", JSONroomMap(roomList))
        })

        socket.on('send_message_in_room', (something:any) => {
            socket.to("room1").emit("messageinroom", something);
        });

        socket.on('play_card',async (room_name:string, nickname:string, movement:string, selected_cards:string) =>{
            let choicedRoom = roomList.get(room_name)
            //let choiced_player = playerList.get(socket.id);
            if(choicedRoom)
            {
                choicedRoom.gamestate.dothemove(nickname,movement,selected_cards);
                io.to(choicedRoom.name).emit('update_game_table', (choicedRoom.gamestate.table_state()))
                //devo aggiornare gli stati in modo da prendere i player corretti
                socket.to(choicedRoom.name).emit('update_game_hand', (choicedRoom.gamestate.otherstate(nickname)))
                //player2, do le sue carte e lo stato dell'avversario player1
                socket.emit('update_game_hand', (choicedRoom.gamestate.newstate(nickname)))
                
                //non e' conteggio_punti ma devo restituire le info su chi ha vinto/perso o pareggiato
                if(choicedRoom.gamestate.info_game === "Finita")
                {
                    roomList.delete(choicedRoom.name);
                    let something = await io.in(choicedRoom.name).fetchSockets();
                
                    for (const nextsocket of something) {
                        if(nextsocket.id !== socket.id)
                        {
                            let stat_player1 = playerList.get(socket.id)!.conteggio_punti();
                            let stat_player2 = playerList.get(nextsocket.id)!.conteggio_punti();
                            io.to(socket.id).emit('finish_game', stat_player1, stat_player2);
                            io.to(nextsocket.id).emit('finish_game', stat_player2, stat_player1);
                        }
                    }
                }
            }
        })

        //evento di disconnessione
        socket.on('disconnect', (something:any) => {
            console.log('user disconnected');
        });
    });
}



function JSONroomMap(room_map:Map<string,Room>){
    //costruisco una map solo con le informazioni sulla stanza
    let temp_map = Array.from(room_map.entries()).map(([name_room, room]) => {
            return {
                name: name_room,
                roomsize: room.roomsize,
                host_name: room.creator_nickname
            };
        });

    return JSON.stringify(temp_map)
}