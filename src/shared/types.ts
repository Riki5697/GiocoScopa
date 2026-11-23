export interface Card_info{
    suit:string;
    number:number;
}

export interface table_state{
    tables : Card_info[],
    decks  : number,
    card_played?: Card_info
}

export interface player_state{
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

export interface endgame_stats{
    player_name:string,
    point_cards:number,
    point_gold:number,
    point_settebello:number,
    point_settanta:number,
    point_scopa:number
}

export interface RoomData {
  name: string;
  roomsize: number;
  host_name: string;
}