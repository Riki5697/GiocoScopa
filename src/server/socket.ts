export default function connectionWebsocket(io:any){

    io.on('connect', (socket:any) => {
        console.log('a user connected: '+socket.id);
    }); 

    io.on('disconnect', (socket:any) => {
            console.log('user disconnected');
    });

    

}