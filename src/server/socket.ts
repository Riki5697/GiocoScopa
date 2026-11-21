import { Socket } from "socket.io";

import { Room } from "./room_handler";
import { Player } from "./player";

let roomList = new Map<string, Room>();
let playerList = new Map<string, Player>();

export default function connectionWebsocket(io:any){
    
    io.on('connect', (socket:Socket) => {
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
                if(await choicedRoom.modifysize(player))
                { 
                    socket.join(choicedRoom.name);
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
                    playerList.delete(socket.id);        
            }
            else
                socket.emit("throw_exception", "Accesso alla stanza non consentito")
        });

        socket.on('delete_room', () => {
            let choicedplayer = playerList.get(socket.id);
            if(choicedplayer){
                let name_room = isRoomExist(choicedplayer.nickname);
                if(name_room)
                { 
                    roomList.delete(name_room);
                    playerList.delete(socket.id);
                    socket.emit('throw_exception', "Stanza Eliminata");
                }
                else
                    socket.emit('throw_exception', "Non hai creato nessuna Stanza!");
            }
            else
                socket.emit('throw_exception', "Non hai creato nessuna stanza!");
        })

        socket.on('update_list', () => {
            socket.emit("updated_list", JSONroomMap(roomList));
        })

        socket.on('play_card', async (room_name:string, movement:string, selected_cards:string) =>{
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
                        let newTableState = choicedRoom.gamestate.table_state();
                        let adversaryState = choicedRoom.gamestate.otherstate(socket.id);
                        let playerState = choicedRoom.gamestate.newstate(socket.id);

                        //devo aggiornare gli stati in modo da prendere i player corretti
                        socket.to(choicedRoom.name).emit('update_game_hand', (adversaryState));
                        //player2, do le sue carte e lo stato dell'avversario player1
                        socket.emit('update_game_hand', (playerState));
                        io.to(choicedRoom.name).emit('update_game_table', (newTableState));

                        console.log("Stato_tavolo: " + JSON.stringify(newTableState))
                        console.log("Stato_giocatore che tira la carta: " + JSON.stringify({
                                        isCapturedPlayer: playerState.isCapturedPlayer,
                                        isCapturedAdversary: playerState.isCapturedAdversary
                                    }))
                        console.log("Stato_giocatore che vede la mossa: " + JSON.stringify({
                                        isCapturedPlayer: adversaryState.isCapturedPlayer,
                                        isCapturedAdversary: adversaryState.isCapturedAdversary,
                                        player_taken_cards: playerState.taken_cards
                                    }))

                        console.log("---------------------------------------------------------------------------")
                        
                        //per gestire un evento di scopa
                        if(choicedRoom.gamestate.table.length == 0 && choicedRoom.gamestate.info_game !== "Finita")
                        {
                            io.to(choicedRoom.name).emit("popup_event", "SCOPA!");
                        }

                        //non e' conteggio_punti ma devo restituire le info su chi ha vinto/perso o pareggiato
                        if(choicedRoom.gamestate.info_game === "Finita")
                        {   
                            choicedRoom.gamestate.last_card_played();

                            socket.to(choicedRoom.name).emit('update_game_hand', (choicedRoom.gamestate.otherstate(socket.id)));
                            socket.emit('update_game_hand', (choicedRoom.gamestate.newstate(socket.id)));
                            
                            io.to(choicedRoom.name).emit("last_state", choicedRoom.gamestate.table_state());
                            io.to(choicedRoom.name).emit("popup_event", "Partita Finita!");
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

        socket.on('finished_game', async (room_name:string) => {
            let choicedRoom = roomList.get(room_name);
            if(choicedRoom)
            { 
                let all_inforoom = await io.in(choicedRoom.name).fetchSockets();
                for (const nextsocket of all_inforoom) {
                    if(nextsocket.id !== socket.id)
                    {
                        let stat_player1 = playerList.get(socket.id)!.conteggio_punti();
                        let stat_player2 = playerList.get(nextsocket.id)!.conteggio_punti();
                        
                        let player1_final_result = await choicedRoom.confronto_punti(stat_player1,stat_player2);
                        let player2_final_result = await choicedRoom.confronto_punti(stat_player2,stat_player1);
                        
                        io.to(socket.id).emit('finish_game', stat_player1, stat_player2, player1_final_result,player2_final_result);
                        io.to(nextsocket.id).emit('finish_game', stat_player2, stat_player1, player2_final_result, player1_final_result);
                    
                        io.in(choicedRoom.name).disconnectSockets(true);
                        roomList.delete(choicedRoom.name);
                        playerList.delete(socket.id);
                        playerList.delete(nextsocket.id);
                    }
                }
            }
        });

        //disconnessione singolo utente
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

function isRoomExist(nickname: string):string|null {
    for(let rooms of Array.from(roomList.values()))
    {
        if(rooms.creator_nickname == nickname)
        {
            //console.log("esiste: " + rooms.creator_nickname);
            return rooms.name;
        }
    }
    return null;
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
