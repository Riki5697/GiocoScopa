interface Card_info{
    suit:string;
    number:number;
}

interface endgame_stats{
    player_name:string,
    point_cards:number,
    point_gold:number,
    point_settebello:boolean,
    point_settanta:boolean,
    point_scopa:number
}

export class Player{
    public id_player = "";
    public nickname = "";
    public player_hand : Card_info[] = [];
    
    public player_taken_cards : Card_info[]= [];
    public scopa_point = 0;

    public last_card_taken = false;
    public turn = false;

    constructor(id_player:string, nickname:string){
        this.id_player= id_player;
        this.nickname = nickname;
    }

        //controllare se tutti i punteggi vengono contati
    public conteggio_punti(){

        //punto di denari
        let number_gold_player = 0;
        for(let i=0; i < this.player_taken_cards.length; i++)
            if(this.player_taken_cards[i].suit == "Denari")
                number_gold_player++;

        //punto sette bello 
        let settebello_player = false;
        if(this.player_taken_cards.find((card)=> card.suit == "Denari" && card.number == 7))
            settebello_player = true;

        //Settanta => controllo delle carte con il numero sette, se sono pari si controlla fino agli assi
        let settanta_player = false, card_found_settanta = 0;
        for(let cardnumber_to_control = 7; cardnumber_to_control > 1 && settanta_player == false;cardnumber_to_control--)
        {
            for(let i = 0;i<this.player_taken_cards.length; i++)
            {
                if(this.player_taken_cards[i].number == cardnumber_to_control)
                {
                    card_found_settanta++;
                }    
            }
            if(card_found_settanta > 2)
            {
                settanta_player = true;
                break;
            }               
        }

        let stats:endgame_stats = {
            player_name:this.nickname,
            point_cards: this.player_taken_cards.length,
            point_gold: number_gold_player,
            point_settebello: settebello_player,
            point_settanta: settanta_player,
            point_scopa: this.scopa_point
        }

        return stats;
    }

    //confronto punteggio restituisce testo (Hai Vinto! , Hai perso!, Pareggio!)
    public confronto_punti(stat1:endgame_stats, stat2:endgame_stats){}
}