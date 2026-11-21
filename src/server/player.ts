interface Card_info{
    suit:string;
    number:number;
}

interface endgame_stats{
    player_name:string,
    point_cards:number,
    point_gold:number,
    point_settebello:number,
    point_settanta:number,
    point_scopa:number
}

export class Player{
    public id_player = "";
    public nickname = "";
    public player_hand : Card_info[] = [];
    
    public player_taken_cards : Card_info[]= [];
    public scopa_cardpoint :Card_info[] = [];

    public last_card_taken = false;
    public turn = false;
    public card_dealer = false; 

    //identificare chi sta prendendo la mano 
    public isCaptured = false;

    constructor(id_player:string, nickname:string){
        this.id_player= id_player;
        this.nickname = nickname;
    }

    //controllare se tutti i punteggi vengono contati
    public conteggio_punti():endgame_stats{

        //punto di denari
        let number_gold_player = 0;
        for(let i=0; i < this.player_taken_cards.length; i++)
            if(this.player_taken_cards[i].suit == "Denari")
                number_gold_player++;

        //punto sette bello 
        let settebello_player = 0;
        if(this.player_taken_cards.find((card)=> card.suit == "Denari" && card.number == 7))
            settebello_player++;

        //Settanta o Primiera, si controllano tutti i semi e si prendono per ogni seme la carta con il punteggio più alto (es. 7 = 21 punti)
        let settanta_player = this.settanta_point_counter();

        let stats:endgame_stats = {
            player_name:this.nickname,
            point_cards: this.player_taken_cards.length,
            point_gold: number_gold_player,
            point_settebello: settebello_player,
            point_settanta: settanta_player,
            point_scopa: this.scopa_cardpoint.length
        }

        return stats;
    }
    
    public settanta_point_counter(){
        let combo_settanta:Card_info[] = [];
        let settanta_player = 0;
        const card_suits = ["Bastoni", "Coppe", "Denari", "Spade"];

        let cardnumber_to_control:Record<number,number> = {
                7:21,
                6:18,
                1:16,
                5:15,
                4:14,
                3:13,
                2:12,
                10:10,
                9:10,
                8:10,
            }
        
        for(let i = 0; i < card_suits.length; i++)
        {
            let temp_card:Card_info = {suit:"", number:8};
            for(let j=0; j < this.player_taken_cards.length; j++)
            {
                if(this.player_taken_cards[j].suit == card_suits[i])
                {
                    if(cardnumber_to_control[this.player_taken_cards[j].number] >= cardnumber_to_control[temp_card.number])
                        temp_card = this.player_taken_cards[j];
                }
            }
            
            if(!(temp_card.suit === "" && temp_card.number === 8))
                combo_settanta.push(temp_card);
        }

        console.log("Carte Scelte: " + JSON.stringify(combo_settanta));

        let total_point_settanta = 0;
        for(let k = 0; k<combo_settanta.length;k++)
        {
            total_point_settanta += cardnumber_to_control[combo_settanta[k].number]
        }

        return total_point_settanta;
    }
}