import React from 'react';
import Card from './cards';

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

    adversary_cards : number,
    adversary_taken_cards : number,

    adversary_dealer: boolean,
    player_dealer: boolean,

    adversary_scopa_cards:Card_info[],
    player_scopa_cards:Card_info[]
}

interface PropsGameState{
  table_card? : table_state,
  player_hand? : player_state,
  playcardCallback:(e: React.MouseEvent, movement:string, selected_cards:string) => void;
}

export default function Grid({table_card, player_hand, playcardCallback}:PropsGameState) {
  
  // This holds the selected values
  let [card_selected, set_card_selected] = React.useState<Card_info[]>([]);
  
  const Handle_multiple_cards = (e:React.MouseEvent, info:Card_info) => {
    e.preventDefault();
    //TODO: devo pulire le carte selezionate quando sul tavolo non ci sono piu' le carte precedenti
    set_card_selected((prevselected) => {
      return prevselected.filter((cardSelected) => 
        table_card?.tables.find(
          (tableCard) => tableCard.number === cardSelected.number && tableCard.suit === cardSelected.suit));
    });


    const exist = card_selected.find((card) => card === info);
    set_card_selected((prevselected) => {
      if(!exist)
          return [...prevselected, info];
      else
          return prevselected.filter((card) => !(card.number == info.number && card.suit == info.suit));
    }
   );
  }
  
  return (
  <div className='table-grid'>
      <div className='grid-container-enemy'>

        <div className='taken-cards2'>
          {
            player_hand?.adversary_taken_cards! > 0 ? <Card/> : <></>
          }

          <div className='scopa_adversary'>
          {
            player_hand?.adversary_scopa_cards!.slice(-1).map((single_card,id) =>
              <div key = {id}>
                <Card suit={single_card.suit} number={single_card.number}/>
              </div> 
            )
          }
          </div>
          <p className='center'>Mazzetto(Avversario)</p>
        </div>
        
        <div className='player-hands'>
          {
           Array(player_hand?.adversary_cards).fill(<Card/>)
          }
        </div>
    
        <div className='deck-pos2'>
          <Deck_Viewer deck_length={table_card?.decks!} bool_dealer={player_hand?.adversary_dealer!}/>
        </div>
      </div>

      <div className='card-table'>
        <div className='all-cards'>
        {
          table_card?.tables.map((info,id) => (
            <div key = {id} className={`${card_selected.find((card) => card.number == info.number && card.suit == info.suit) ? 'card-selected' : ''}`} onContextMenu={(e) => Handle_multiple_cards(e,info)}>
              <Card suit = {info.suit} number = {info.number}/>
            </div>
          ))
        }
        </div>
      </div> 
      
      <div className='grid-container-player'>
        <div className='deck-pos1'>
          <Deck_Viewer deck_length={table_card?.decks!} bool_dealer={player_hand?.player_dealer!}/>
        </div>

        <div className='player-hand'>
        {
            player_hand?.hand_cards.map((info,id) => (
              <div key = {id} onClick={(e:React.MouseEvent) => playcardCallback(e, infotoJSONstring(info.number, info.suit), JSON.stringify(card_selected))}>
                <Card suit = {info.suit} number = {info.number}/>
              </div>
            ))
          }
        </div>

          <div className='taken-cards1'>

          <div className='scopa_player'>
            {
              player_hand?.player_scopa_cards!.slice(-1).map((single_card,id) =>
                <div key = {id}>
                  <Card suit={single_card.suit} number={single_card.number}/>
                </div> 
              )
            }
          </div>

            <p className='center'>Mazzetto(TU)</p>
            {
              player_hand?.taken_cards! > 0 ? <Card/> : <></>
            }
          </div>
      </div>
    </div>
  )
}

function infotoJSONstring(number:number,suit:string):string{
    let jsonString: string = `{
      "suit": "${suit}", "number": ${number}
    }`;

    return jsonString;
}

interface deckProps{
  deck_length:number,
  bool_dealer:boolean
}

function Deck_Viewer({ deck_length, bool_dealer }:deckProps) {
  return (
    bool_dealer == true && deck_length > 0 ? (
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
        <span style={{ color: 'white', fontWeight: 'bold', textAlign: 'center' }}>Mazzo: {deck_length}</span>
        <Card/> 
      </div>
  ): <></>)
}