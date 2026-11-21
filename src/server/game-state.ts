import { Player } from "./player";

interface Card_info{
    suit:string;
    number:number;
}

interface table_state{
    tables : Card_info[],
    decks  : number,
    card_played?: Card_info
}

interface player_state{
    taken_cards : number,
    hand_cards : Card_info[],

    adversary_cards : number,
    adversary_taken_cards:number,

    adversary_dealer: boolean,
    player_dealer :boolean,

    isCapturedPlayer: boolean,
    isCapturedAdversary: boolean,

    adversary_scopa_cards:Card_info[],
    player_scopa_cards:Card_info[]
}

export class gamestate{
    public player1:Player;
    public player2?:Player;
    
    public deck  : Card_info[] = [];
    public table : Card_info[] = [];

    public card_played : Card_info|undefined = undefined;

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

        //devo randomizzare il dealer
        let randomnumber = Math.floor(Math.random() * 10 + 1)
        if(randomnumber % 2 == 0)
        {
            this.player1!.card_dealer = true;
            this.player1!.turn = false;
            this.player2!.card_dealer = false;
            this.player2!.turn = true;
        }
        else
        {
            this.player1!.card_dealer = false;
            this.player1!.turn = true;
            this.player2!.card_dealer = true;
            this.player2!.turn = false;
        }

        this.give_cards_to_player();
        /**
         * COMANDO DI TESTING */
            this.deck = [];
         /**/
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
        if(this.deck.length>0 && this.player1.player_hand.length == 0 && this.player2!.player_hand.length == 0)
            this.give_cards_to_player();

        let info:table_state = {
            tables : this.table,
            decks  : this.deck.length,
            card_played:this.card_played
        }
        
        if(this.deck.length == 0 && this.player1.player_hand.length == 0 && this.player2!.player_hand.length == 0)
            this.info_game = "Finita";

        return info;
    }

    public last_card_played (){  

        //TODO: Sistemare la presa delle ultime carte
        if(this.deck.length == 0 && this.player1.player_hand.length == 0 && this.player2!.player_hand.length == 0)
        {
            if(this.table.length > 0)
            {
                if(this.player1.last_card_taken == true)
                {
                    this.player1.player_taken_cards = [...this.player1.player_taken_cards, ...this.table];
                    this.player1.isCaptured = true;
                    this.player2!.isCaptured = false;
                }
                
                if(this.player2?.last_card_taken == true)
                {
                    this.player2.player_taken_cards = [...this.player2?.player_taken_cards, ...this.table];
                    this.player1.isCaptured = false;
                    this.player2!.isCaptured = true;
                }

                this.table = [];
            }
        }
    }

    private geninfo(choosenplayer:Player, otherplayer:Player) {
        return {
            taken_cards : choosenplayer.player_taken_cards.length,
            hand_cards : choosenplayer.player_hand,

            adversary_cards: otherplayer.player_hand.length,
            adversary_taken_cards: otherplayer.player_taken_cards.length,

            adversary_dealer: otherplayer.card_dealer,
            player_dealer: choosenplayer.card_dealer,

            isCapturedPlayer: choosenplayer.isCaptured,
            isCapturedAdversary: otherplayer.isCaptured,

            adversary_scopa_cards: otherplayer.scopa_cardpoint,
            player_scopa_cards :choosenplayer.scopa_cardpoint
        }
    }

    public newstate(id_player:string) : player_state{
        let playerupdate = this.searchplayerbyID(id_player);
        let otherplayer = (playerupdate === this.player1) ? this.player2! : this.player1;
        return this.geninfo(playerupdate, otherplayer);
    }

    public otherstate(id_player:string) : player_state{
        let playerupdate = this.searchplayerbyID(id_player);
        let otherplayer = (playerupdate === this.player1) ? this.player2! : this.player1;
        return this.geninfo(otherplayer, playerupdate);
    }

    public searchplayerbyID(id_player:string):Player{

        if(this.player1.id_player == id_player)
            return this.player1;

        if(this.player2 != null && this.player2!.id_player == id_player)
            return this.player2;
        
        throw new Error("invalid player");
    }

    //gestisce la mossa
    public dothemove(id_player:string, movement:string, selected_cards:string){
        let playermove:Player|undefined = this.searchplayerbyID(id_player);
        let otherplayer:Player|undefined = (playermove === this.player1) ? this.player2 : this.player1;
        //devo controllare il turno e se la carta appartiene alla mano del giocatore
        if(playermove && otherplayer && playermove?.turn == true)
        {
            const newJSONmove = JSON.parse(movement);
            
            //poi si estra dalla mano del giocatore la carta scelta e la si sistema
            const result = playermove.player_hand.find(card => card.number === newJSONmove.number && card.suit === newJSONmove.suit)
            if(result){
                //prendo le carte oppure metto la carta sul tavolo
                return this.controlmove_takecard(result,playermove,otherplayer, selected_cards)
            }
            else
                return "Carta non Valida!"
            
        }
        else
            return("NON E' IL TUO TURNO");
    }

    public controlmove_takecard(result:Card_info, player:Player,otherplayer:Player, selected_cards?:string){
        const take_card = this.table.find(card => card.number === result.number);
        let valori_possibili = this.all_possible_move().find(card => card === result.number);
        let num_cards = 0;

        for(let i=0; i<this.table.length;i++)
        { 
            if(this.table[i].number === result.number)
                num_cards++;
        }
        
        if(take_card && num_cards == 1)
        {
            player.player_hand = player.player_hand.filter((card) => card != result);
            player.player_taken_cards.push(result,take_card);
            this.card_played = result; //per animazione
            this.table = this.table.filter((card) => card != take_card);

            otherplayer.turn = true;
            otherplayer.last_card_taken = false;

            player.turn = false;
            player.last_card_taken = true;

            player.isCaptured = true;
            otherplayer.isCaptured = false;
        }
        else if(num_cards>1 && selected_cards)
        {
            let newselectedcards = this.stringtocards(selected_cards);
            if(this.verify_tablecard(newselectedcards))
            {
                player.player_hand = player.player_hand.filter((card) => card != result);
                player.player_taken_cards.push(result);
                this.card_played = result; //per animazione

                for(let j=0; j<newselectedcards.length; j++)
                {
                    player.player_taken_cards.push(newselectedcards[j]);
                    this.table = this.table.filter((card) => card.number != newselectedcards[j].number || card.suit != newselectedcards[j].suit);                 
                }

                otherplayer.turn = true;
                otherplayer.last_card_taken = false;

                player.turn = false;          
                player.last_card_taken = true;

                player.isCaptured = true;
                otherplayer.isCaptured = false;
            }
            else
                return("Mossa non valida")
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
                this.card_played = result; //per animazione

                for(let j=0; j<newselectedcards.length; j++)
                {
                    player.player_taken_cards.push(newselectedcards[j]);
                    this.table = this.table.filter((card) => card.number != newselectedcards[j].number || card.suit != newselectedcards[j].suit);                 
                }

                otherplayer.turn= true;
                otherplayer.last_card_taken = false;

                player.turn = false;
                player.last_card_taken = true;

                player.isCaptured = true;
                otherplayer.isCaptured = false;
            }
            else 
                return("Mossa non valida")

        }
        else if((valori_possibili || num_cards>1) && !selected_cards)
        {
            return("Con questa carta puoi prendere una o piu' carte: seleziona le carta/e")
        }
        else
        {   
            player.player_hand = player.player_hand.filter((card) => card != result);
            this.table.push(result);
            this.card_played = undefined; //per animazione

            //buttando solo una carta c'è solo il cambio di turno
            otherplayer.turn = true;
            player.turn = false;

            player.isCaptured = false;
            otherplayer.isCaptured = false;
        }

        if(this.table.length == 0)
            player.scopa_cardpoint.push(result);

        return null;
    }

    public all_possible_move()
    {
        let somma = 0;

        let valori_possibili:number[] = [];
        let valori_tavolo = this.table.map((card) => card.number).sort((a,b) => a - b);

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
                        let somma_prec = somma;

                        for(let k = j+1; k < valori_tavolo.length; k++)
                        {
                             if(somma + valori_tavolo[k] > 10)
                                somma = somma_prec;
                            if(somma + valori_tavolo[k] <= 10){
                                somma += valori_tavolo[k];
                                valori_possibili.push(somma)
                            }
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

        if(selected_cards.length != 0)
        {
            for(let j=0; j<selected_cards.length; j++)
            {
                if(this.table.find((card) => card.number == selected_cards[j].number && card.suit == selected_cards[j].suit))
                    temp_cards.push(selected_cards[j])
            }

            if(temp_cards.length == selected_cards.length)
                return true;
        }
        
        return false;
    }

    public stringtocards(cards:string){

        let temp_card = JSON.parse(cards);
        let cardselected:Card_info[] = [];

        for(let i=0; i < temp_card.length; i++)
            cardselected[i] = temp_card[i];

        return cardselected;
    }

}