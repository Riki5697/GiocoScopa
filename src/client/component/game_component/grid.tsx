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
    adversary_cards : number
}

interface PropsGameState{
  table_card? : table_state,
  player_hand? : player_state,
  playcardCallback:(e: React.MouseEvent, movement:string) => void;
}

export default function Grid({table_card, player_hand, playcardCallback}:PropsGameState) {
  
  // This holds the selected values
  const [selectedcards, setColors] = React.useState<Card_info[]>();

  let div = document.getElementById("all-cards");

  if(div)
  div.addEventListener('contextmenu', () => {
    console.log('Right clicked!');
  });
  
  const Handle_multiple_cards = async(e:React.MouseEvent) => {

  }

  
  return (
  <div className='table-grid'>
      <div className='grid-container-enemy'>

        <div className='taken-cards2'>
          <p className='center'>Mazzetto(Avversario)</p>
          <Card/>
        </div>
        
        <div className='player-hands'>
          {
           Array(player_hand?.adversary_cards).fill(<Card/>)
          }
        </div>
    
      </div>

      <div className='card-table'>
        <div id='all-cards' className='all-cards' onClick={handleClick}>
        {
          table_card?.tables.map((info,id) => (
            <div key = {id} onClick={Handle_multiple_cards}>
              <Card suit = {info.suit} number = {info.number}/>
            </div>
          ))
        }
        </div>
        <div className='deck-pos'>
          <Card/>
        </div>
      </div> 
      
      <div className='grid-container-player'>

        <div className='player-hand'>
        {
            player_hand?.hand_cards.map((info,id) => (
              <div key = {id} onClick={(e:React.MouseEvent) => playcardCallback(e,infotoJSONstring(info.number, info.suit))}>
                <Card suit = {info.suit} number = {info.number}/>
              </div>
            ))
          }
        </div>

          <div className='taken-cards1'>
            <p className='center'>Mazzetto(TU)</p>
            <Card/>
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