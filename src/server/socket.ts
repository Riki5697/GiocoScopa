let roomSize = 0;
export default function connectionWebsocket(io:any){
    
    io.on('connect', (socket:any) => {
        
        console.log('a user connected: '+ socket.id);
        //trasmette l'evento "hello" a tutti i client
        //io.emit("hello", "world");

        //eventi
        socket.on('join_room', (something:any) => {
            //console.log('user salam: ' + something);
            if(roomSize < 2){
                socket.join("room1")
                console.log("eseguo: " + roomSize)
                socket.emit("messageinroom", "sei entrato nella stanza room1")
                roomSize++;
            }
            else
                console.log("Non puoi entrare")
        });

        socket.on('send_message_in_room', (something:any) => {
            socket.to("room1").emit("messageinroom", something)
        });

        socket.on('disconnect', (something:any) => {
            console.log('user disconnected');
            roomSize--;
        });
    }); 
}