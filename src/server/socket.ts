import { Socket } from "socket.io";

import { Room } from "./room_handler";
import { Player } from "./player";

let roomList = new Map<string, Room>();
let playerList = new Map<string, Player>();

interface endgame_stats{
    player_name:string,
    point_cards:number,
    point_gold:number,
    point_settebello:number,
    point_settanta:number,
    point_scopa:number
}

export default function connectionWebsocket(io:any){
    
    io.once('connect', (socket:Socket) => {
       console.log('a user connected: '+ socket.id);
       
        //eventi creazione e join rooom
        socket.on('create_room', (name_room:string, nickname:string) => { 
            let choicedRoom = roomList.get(name_room);
            if(!(choicedRoom || isEmptyString(name_room) || isRoomExist(nickname)))
            {
                const player = new Player(socket.id, nickname);
                playerList.set(socket.id, player);
                let createdRoom = new Room (nickname, name_room, 2, player);
                roomList.set(name_room,createdRoom);
                socket.join(name_room);
            }
            else{
                socket.emit("throw_exception", "Non puoi creare una stanza con quel nome")
            }
        });

        socket.on('join_room', async (name_room:string, nickname:string) => {
            let choicedRoom = roomList.get(name_room);
            let control_join_id = true;
            
           let all_inforoom = await io.in(choicedRoom?.name).fetchSockets();
            let count_socket = 0;
            for (const nextsocket of all_inforoom) {
                count_socket++;
                if(nextsocket.id == socket.id)
                    control_join_id = false;
            }

            if(choicedRoom && choicedRoom.name == name_room && choicedRoom.roomsize > 0 && control_join_id ){
                const player = new Player(socket.id, nickname);
                playerList.set(socket.id, player);
                socket.join(choicedRoom.name);
                choicedRoom.modifysize(player);
                socket.emit("join_event_complete", "sei entrato nella stanza: " + choicedRoom.name);
                socket.to(choicedRoom.name).emit("messageinroom_adversary",  "Nuovo sfidante entrato in stanza: "+ nickname);
                
                //la partita inizia quando si connette l'altro giocatore e arriva il messaggio di avvenuta entrata
                choicedRoom.gamestate.init();
                //aggiorna lo stato del tavolo
                io.to(choicedRoom.name).emit('update_game_table', (choicedRoom.gamestate.table_state()))
                //player1, do le sue carte e lo stato dell'avversario player2
                socket.to(choicedRoom.name).emit('update_game_hand', (choicedRoom.gamestate.otherstate(socket.id)))
                //player2, do le sue carte e lo stato dell'avversario player1
                socket.emit('update_game_hand', (choicedRoom.gamestate.newstate(socket.id)))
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

        socket.on('play_card',async (room_name:string, movement:string, selected_cards:string) =>{
            let choicedRoom = roomList.get(room_name);
            let player=playerList.get(socket.id);
            
            if(choicedRoom && player)
            {
                let all_inforoom = await io.in(choicedRoom.name).fetchSockets();
                let count_socket = 0;
                for (const nextsocket of all_inforoom) {
                    count_socket++;
                }

                if(count_socket == 2)
                {
                    let response = choicedRoom.gamestate.dothemove(socket.id,movement,selected_cards);
                    if(!response)
                    {
                        const newTableState = choicedRoom.gamestate.table_state();
                        const adversaryState = choicedRoom.gamestate.otherstate(socket.id);
                        const playerState = choicedRoom.gamestate.newstate(socket.id);

                        //devo aggiornare gli stati in modo da prendere i player corretti
                        socket.to(choicedRoom.name).emit('update_game_hand', (adversaryState));
                        //player2, do le sue carte e lo stato dell'avversario player1
                        socket.emit('update_game_hand', (playerState));
                        io.to(choicedRoom.name).emit('update_game_table', (newTableState));
                        
                        if(choicedRoom.gamestate.table.length == 0)
                        {
                            io.to(choicedRoom.name).emit("messageinroom", "SCOPA!")
                        }

                        //non e' conteggio_punti ma devo restituire le info su chi ha vinto/perso o pareggiato
                        if(choicedRoom.gamestate.info_game === "Finita")
                        {                    
                            for (const nextsocket of all_inforoom) {
                                if(nextsocket.id !== socket.id)
                                {
                                    let stat_player1 = playerList.get(socket.id)!.conteggio_punti();
                                    let stat_player2 = playerList.get(nextsocket.id)!.conteggio_punti();
                                    
                                    let player1_final_result = confronto_punti(stat_player1,stat_player2);
                                    let player2_final_result = confronto_punti(stat_player2,stat_player1);
                                    
                                    io.to(socket.id).emit('finish_game', stat_player1, stat_player2, player1_final_result,player2_final_result);
                                    io.to(nextsocket.id).emit('finish_game', stat_player2, stat_player1, player2_final_result, player1_final_result);

                                    io.socketsLeave(choicedRoom.name);
                                    roomList.delete(choicedRoom.name);
                                    playerList.delete(socket.id);
                                    playerList.delete(nextsocket.id);
                                }
                            }
                        }
                    }
                    else
                    {
                        socket.emit("throw_exception", response);
                    }
                }
                else
                {
                    io.to(choicedRoom.name).emit("game_disconnection", "Giocatore avversario disconnesso, partita annullata");
                    io.socketsLeave(choicedRoom.name);
                    roomList.delete(choicedRoom.name);
                    playerList.delete(socket.id);
                }
            }
        })

        //evento di disconnessione
        socket.on('disconnect', (something:any) => {
            playerList.delete(socket.id);
            console.log('user disconnected');
        });
    });
}

function isEmptyString(str: string){
    if(str && str.length > 0)
        return false

    return true;
}

function isRoomExist(nickname: string) {
    for(let rooms of Array.from(roomList.values()))
    {
        if(rooms.creator_nickname == nickname)
        {
            //console.log("esiste: " + rooms.creator_nickname);
            return true;
        }
    }

    return false;
}

function JSONroomMap(room_map:Map<string,Room>){
    //costruisco una map solo con le informazioni sulla stanza
    let temp_map = Array.from(room_map.entries()).map(([name_room, room]) => {
            return {
                name: name_room,
                roomsize: room.roomsize,
                host_name: room.creator_nickname
            }
        });

    return JSON.stringify(temp_map);
}

function confronto_punti(stat1:endgame_stats, stat2:endgame_stats){
    let temp_array1 = Object.values(stat1);
    let temp_array2 = Object.values(stat2);

    let final_points1 = 0;
    let final_points2 = 0;

    if(temp_array1[1] > temp_array2[1])
        final_points1++;

    if(temp_array1[1] < temp_array2[1])
        final_points2++;
    
    for(let i=2; i<temp_array1.length;i++){
        final_points1 += temp_array1[i];
    }

    for(let i=2; i<temp_array2.length;i++){
        final_points2 += temp_array2[i];
    }

    if(final_points1 > final_points2)
        return "Hai Vinto!";
    if(final_points1 < final_points2)
        return "Hai Perso!";
    if(final_points1 == final_points2)
        return "Pareggio!";
}



