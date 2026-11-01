import { Player } from "./player";

interface Card_info{
    suit:string;
    number:number;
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
    point_cards:number,
    point_gold:number,
    point_settebello:boolean,
    point_settanta:boolean,
    point_scopa:number
}

export class gamestate{
    public player1:Player;
    public player2?:Player;
    
    public deck  : Card_info[] = [];
    public table : Card_info[] = [];

    public info_game = "In attesa di un giocatore";

    constructor(player1:Player)
    {
        this.player1 = player1;
        this.deck = this.createDeck();
    }

    public add_player(player2:Player){
        this.player2=player2;
    }

    public createDeck() : Card_info[]{
        const card_suits = ["Bastoni", "Coppe", "Denari", "Spade"];
        let temp_card:Card_info[] = [];

        for (const temp_suit of card_suits){
             for(let i=1; i<=10; i++){
                temp_card.push({suit:temp_suit, number:i})
             }
            }
            return this.fisherYatesShuffle(temp_card);
        }

    //Mischio le carte. Fonte:https://www.geeksforgeeks.org/javascript/how-to-shuffle-the-elements-of-an-array-in-javascript/
    public fisherYatesShuffle(deck_card: Card_info[]) : Card_info[]{
        for (let i = deck_card.length - 1; i > 0; i--) 
        {
            const j = Math.floor(Math.random() * (i + 1));
            [deck_card[i], deck_card[j]] = [deck_card[j], deck_card[i]];
        }
        return deck_card;
    }

    public init(){
        for(let i = 0; i < 4; i++){
            let shifted_card = this.deck.shift()
            if(shifted_card)
                this.table.push(shifted_card)
        }
        
        this.player1.turn=true;
        this.give_cards_to_player();
        /**
         * COMANDO DI TESTING
         */
        this.deck = [];
        /**
         * COMANDO DI TESTING
         */
        this.info_game = "in corso";
    }

    //ogni qualvolta finiscono le carte nelle mani dei giocatori richiamo questa funzione
    public give_cards_to_player(){
        if(this.deck.length > 0)
        {
            for(let i = 0; i < 3; i++)
            {
                let shifted_card_player1 = this.deck.shift()
                if(shifted_card_player1)
                    this.player1.player_hand.push(shifted_card_player1)
                
                let shifted_card_player2 = this.deck.shift()
                if(shifted_card_player2)
                    this.player2!.player_hand.push(shifted_card_player2)
            }
        }
    }

    //Gestisce il tavolo e lo svolgersi della partita
    public table_state() : table_state{
        let info:table_state = {
            tables : this.table,
            decks  : this.deck.length
        }

        if(this.deck.length>0 && this.player1.player_hand.length == 0 && this.player2!.player_hand.length == 0)
            this.give_cards_to_player();

        if(this.deck.length == 0 && this.player1.player_hand.length == 0 && this.player2!.player_hand.length == 0)
        {
            //devo mettere in conto chi ha preso per ultimo le carte (ho inserito una variabile nei giocatori)
            this.info_game = "Finita"

            //this.conteggio_punti();
        }

        return info;
    }

    private geninfo(player1:Player, player2:Player) {
        return {
            taken_cards : player1.player_taken_cards.length,
            hand_cards : player1.player_hand,
            adversary_cards: player2.player_hand.length
        }
    }

    public newstate(nickname:string) : player_state{
        let playerupdate = this.searchplayerbynickname(nickname);
        let otherplayer = (playerupdate === this.player1) ? this.player2! : this.player1;
        return this.geninfo(playerupdate, otherplayer);
    }

    public otherstate(nickname:string) : player_state{
        let playerupdate = this.searchplayerbynickname(nickname);
        let otherplayer = (playerupdate === this.player1) ? this.player2! : this.player1;
        return this.geninfo(otherplayer, playerupdate);
    }

    public searchplayerbynickname(nickname:string):Player{

        if(this.player1.nickname == nickname)
            return this.player1;

        if(this.player2 != null && this.player2!.nickname == nickname)
            return this.player2;
        
        throw new Error("invalid player");
    }

    //gestisce la mossa
    public dothemove(nickname:string, movement:string, selected_cards:string){
        let playermove:Player|undefined = this.searchplayerbynickname(nickname);
        let otherplayer:Player|undefined = (playermove === this.player1) ? this.player2 : this.player1;
        //devo controllare il turno e se la carta appartiene alla mano del giocatore
        if(playermove && otherplayer && playermove?.turn == true)
        {
            const newJSONmove = JSON.parse(movement);
            
            //poi si estra dalla mano del giocatore la carta scelta e la si sistema
            const result = playermove.player_hand.find(card => card.number === newJSONmove.number && card.suit === newJSONmove.suit)
            if(result){
                //prendo le carte oppure metto la carta sul tavolo
                this.controlmove_takecard(result,playermove,otherplayer, selected_cards)
            }
        }
        else
            console.log("NON E' IL TUO TURNO");
    }

    public controlmove_takecard(result:Card_info, player:Player,otherplayer:Player, selected_cards?:string){
        const take_card = this.table.find(card => card.number === result.number);
        let valori_possibili = this.all_possible_move().find(card => card === result.number);
        
        /*
            TODO: ultimo caso non preso in considerazione: quando a terra ci sono due carte 
            con lo stesso numero, devo far scegliere all'utente quale vuole prendere.
        */
        if(take_card)
        {
            player.player_hand = player.player_hand.filter((card) => card != result);
            player.player_taken_cards.push(result,take_card);
            this.table = this.table.filter((card) => card != take_card);

            otherplayer.turn= true;
            otherplayer.last_card_taken = false;

            player.turn = false;          
            player.last_card_taken = true;
        }
        else if(valori_possibili && selected_cards)
        {
            let newselectedcards = this.stringtocards(selected_cards);

            let somma = 0
            for(let i=0; i<newselectedcards.length;i++)
                somma += newselectedcards[i].number;

            //devo controllare la presenza di ogni carta selezionata se si trova sul tavolo
            if(result.number == somma && this.verify_tablecard(newselectedcards))
            {
                player.player_hand = player.player_hand.filter((card) => card != result);
                player.player_taken_cards.push(result);

                for(let j=0; j<newselectedcards.length; j++)
                {
                    player.player_taken_cards.push(newselectedcards[j]);
                    this.table = this.table.filter((card) => card.number != newselectedcards[j].number || card.suit != newselectedcards[j].suit);                 
                }

                otherplayer.turn= true;
                otherplayer.last_card_taken = false;

                player.turn = false;          
                player.last_card_taken = true;
            }
            else 
                console.log("Mossa non valida")

        }
        else if(valori_possibili && !selected_cards)
        {
            console.log("Con questa carta puoi prendere una combo: seleziona le carte")
        }
        else
        {   
            player.player_hand = player.player_hand.filter((card) => card != result);
            this.table.push(result);    

            //buttando solo una carta c'è solo il cambio di turno
            otherplayer.turn = true;
            player.turn = false;
        }
    }

    public all_possible_move()
    {
        let somma = 0;

        let valori_possibili:number[] = [];
        let valori_tavolo = this.table.map((card) => card.number).sort();

        for(let i = 0; i < valori_tavolo.length; i++)
        {
            somma =  valori_tavolo[i];
            if(somma < 10) 
            {
                for(let j=i+1; j < valori_tavolo.length; j++)
                {
                    somma += valori_tavolo[j];

                    if(somma <= 10)
                    {
                        valori_possibili.push(somma)

                        for(let k = j+1; k < valori_tavolo.length; k++)
                        {
                            if(somma + valori_tavolo[k] <= 10){
                                somma += valori_tavolo[k];
                                valori_possibili.push(somma)
                            }
                            else break;
                        }
                    }
                    
                    somma = valori_tavolo[i];
                }
            }
        }
        
        return valori_possibili;
    }

    public verify_tablecard(selected_cards:Card_info[]){
        let temp_cards:Card_info[] = [];

        for(let j=0; j<selected_cards.length; j++)
        {
            if(this.table.find((card) => card.number == selected_cards[j].number && card.suit == selected_cards[j].suit))
                temp_cards.push(selected_cards[j])
        }

        if(temp_cards.length == selected_cards.length)
            return true;
        
        return false;
    }

    public stringtocards(cards:string){

        let temp_card = JSON.parse(cards);
        let cardselected:Card_info[] = [];

        for(let i=0; i < temp_card.length; i++)
            cardselected[i] = temp_card[i];  

        return cardselected;
    }

    //controllare se tutti i punteggi vengono contati
    public conteggio_punti(player_count:Player){

        //punto di denari
        let number_gold_player = 0;
        for(let i=0; i < player_count.player_taken_cards.length; i++)
            if(player_count.player_taken_cards[i].suit == "Denari")
                number_gold_player++;

        //punto sette bello 
        let settebello_player = false;
        if(player_count.player_taken_cards.find((card)=> card.suit == "Denari" && card.number == 7))
            settebello_player = true;

        //Settanta => controllo delle carte con il numero sette, se sono pari si controlla fino agli assi
        let settanta_player = false, card_found_settanta = 0;
        for(let cardnumber_to_control = 7; cardnumber_to_control > 1 && settanta_player == false;cardnumber_to_control--)
        {
            for(let i = 0;i<player_count.player_taken_cards.length; i++)
            {
                if(player_count.player_taken_cards[i].number == cardnumber_to_control)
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
            point_cards: player_count.player_taken_cards.length,
            point_gold: number_gold_player,
            point_settebello: settebello_player,
            point_settanta: settanta_player,
            point_scopa: player_count.scopa_point
        }

        return stats;
    }
}