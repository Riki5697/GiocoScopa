import { Player } from "./player";
import { gamestate } from "./game-state";

export class Room {
    public creator_nickname:string;
    public name: string; 
    public roomsize: number;
    public gamestate: gamestate;

    constructor(creator_nickname:string, name: string, roomsize:number, player1:Player) 
    {
        this.creator_nickname = creator_nickname;
        this.name = name; 
        this.roomsize = roomsize-1;
        this.gamestate = new gamestate(player1);
    }

    //modificare la dimensione della stanza nel caso di un altro player
    public modifysize(player2:Player){
        this.roomsize--;
        this.gamestate.add_player(player2);
    }
}