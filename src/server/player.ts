interface Card_info{
    suit:string;
    number:number;
}

export class Player{
    public id_player = ""
    public nickname = ""
    public player_taken_cards : Card_info[]= []
    public player_hand : Card_info[] = []
    public turn = false;

    constructor(id_player:string, nickname:string){
        this.id_player= id_player;
        this.nickname = nickname;
    }
}