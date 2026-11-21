import { Player } from "./player";
import { gamestate } from "./game-state";
import { UpdateWonGame, UpdatePlayedGame } from "./lib/db_service.ts" 


interface endgame_stats{
    player_name:string,
    point_cards:number,
    point_gold:number,
    point_settebello:number,
    point_settanta:number,
    point_scopa:number
}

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
    public async modifysize(player2:Player){
        this.roomsize--;
        this.gamestate.add_player(player2);
        
        let player1_update_result = await UpdatePlayedGame(this.creator_nickname);
        let player2_update_result = await UpdatePlayedGame(player2.nickname);
         
        if(player1_update_result && player2_update_result)
            return true;

        return false;
    }

    public async confronto_punti(stat1:endgame_stats, stat2:endgame_stats){
        let array_stats_player1 = Object.values(stat1);
        let array_stats_player2 = Object.values(stat2);

        let final_points1 = 0;
        let final_points2 = 0;

        //parto da 1 perchè nello 0 ho il nickname del giocatores
        for(let i=1; i<array_stats_player1.length-1;i++){
            if(array_stats_player1[i]>array_stats_player2[i])
                final_points1++;
            else if(array_stats_player1[i]<array_stats_player2[i])
                final_points2++
        }

        final_points1+=array_stats_player1.at(-1);
        final_points2+=array_stats_player2.at(-1);

        if(final_points1 > final_points2)
        {
            await UpdateWonGame(array_stats_player1.at(0));
            return "Hai Vinto!";
        }
            
        if(final_points1 < final_points2)
            return "Hai Perso!";
        if(final_points1 == final_points2)
            return "Pareggio!";
    }
}