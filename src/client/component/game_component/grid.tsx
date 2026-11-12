import React from 'react';
import Card from './cards';

import { motion, AnimatePresence } from "motion/react"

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
    adversary_taken_cards : number,

    adversary_dealer: boolean,
    player_dealer: boolean,

    lastcardtaken:boolean,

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
  let [playedcard, setPlayedCard] = React.useState<Card_info>();
  
  const Handle_multiple_cards = (e:React.MouseEvent, info:Card_info) => {
    e.preventDefault();   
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
  
  //prendo i riferimenti delle singole carte, dividendole per key value
  let cardChoosenRef = React.useRef<HTMLDivElement>(null); 
  const tableCardRefs = React.useRef<{[key: string]:HTMLDivElement | null}>({});
  const tableCardMovementRefs = React.useRef<{[key: string]:number | null}>({});

  const calcolate_distance = (info:Card_info) => {
    const card_key = `${info.suit}-${info.number}`;
    const x_current_get_cards = tableCardRefs.current[card_key]?.getBoundingClientRect();
    let x_current_card_choosen = cardChoosenRef.current?.getBoundingClientRect();

    console.log("Operazioni: " + x_current_card_choosen?.left + "-" + x_current_get_cards?.left);
    if(x_current_get_cards && x_current_card_choosen)
      tableCardMovementRefs.current[card_key] = x_current_card_choosen.left - x_current_get_cards.left;

    if(tableCardMovementRefs.current[card_key])
      return tableCardMovementRefs.current[card_key];
    
    return 0;
  }

  //rimuovere la carta
  React.useEffect(() => {
    const card = table_card?.card_played;

    if (!card) {
        setPlayedCard(undefined);
        return;
    }

    setPlayedCard(card);

    const timer = setTimeout(() => {
        setPlayedCard(undefined);
    }, 1100);

    return () => clearTimeout(timer);

    }, [
      table_card?.card_played?.suit,
      table_card?.card_played?.number
  ]);
  
  return (
  <div className='table-grid'>
      <div className='grid-container-enemy'>

        <div className='taken-cards2'>
          {
            player_hand?.adversary_taken_cards! > 0 ? (
            <motion.div
                className='enemy-card'
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                layout>
              <Card/>
            </motion.div>
            ) 
            : <></>
          }

            <div className='scopa_adversary'>
            {
              player_hand?.adversary_scopa_cards!.slice(-1).map((single_card,id) =>
                <motion.div
                  className='enemy-card'
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  layout
                  key = {`${single_card.suit}-${single_card.number}`}>
                  <Card suit={single_card.suit} number={single_card.number}/>
                </motion.div> 
              )
            }
            </div>
            {
              player_hand?.adversary_taken_cards! > 0 ? (
                <div className='center'>
                  <span>Mazzetto(Avversario)</span>
                </div>
              ) 
              : <></>
            }
        </div>
        
        <div className='player-hands'>
          {
           Array(player_hand?.adversary_cards).fill(
            <div className="enemy-card">
              <Card/>
            </div>)
          }
        </div>
    
        <div className='deck-pos2 enemy-card'>
          <Deck_Viewer deck_length={table_card?.decks!} bool_dealer={player_hand?.adversary_dealer!}/>
        </div>
      </div>
        
      
        <div className='card-table' ref={cardChoosenRef}>
          <AnimatePresence >
            {
              playedcard !== undefined && !player_hand?.lastcardtaken ? 
              (
                <motion.div
                  key = {`${playedcard.suit}-${playedcard.number}`} 
                  initial={{ scale: 0, opacity: 0, x:5, y:5}}
                  animate={{ scale: 1, opacity: 1 }}
                  layout 
                  exit={{ 
                      y: player_hand?.lastcardtaken != false ?  0 : -400,
                      opacity: 0, 
                      transition:{duration: 0.5}
                    }}
                  transition={{ duration: 0.1, ease: "easeInOut" }}>
                  <Card suit = {playedcard.suit} number = {playedcard.number}/>
                </motion.div>
              )
             : (<></>)             
            }
          </AnimatePresence>

          <div className='all-cards'>
            <AnimatePresence>
            {
              table_card?.tables.map((info,id) => (
                <motion.div 
                key = {`${info.suit}-${info.number}`} 
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                whileHover={{ scale: 1.1 }}
                ref={(referrer) => {tableCardRefs.current[`${info.suit}-${info.number}`] = referrer}}
                layout
                className={`${card_selected.find((card) => card.number == info.number && card.suit == info.suit) ? 'card-selected' : ''}`} 
                onContextMenu={(e) => Handle_multiple_cards(e,info)}
                exit={{ 
                    y: player_hand?.lastcardtaken == true ? 300 : 0,
                    x: player_hand?.lastcardtaken != true ? calcolate_distance(info) : 0,
                    opacity: 0,
                    transition:{duration: 1.1}
                  }}
                transition={{ duration: 0.5, ease: "easeInOut" }}>
                  <Card suit = {info.suit} number = {info.number}/>
                </motion.div>
              ))
            }
            </AnimatePresence>
          </div>
        </div> 

      <div className='grid-container-player'>
        <div className='deck-pos1'>
          <Deck_Viewer deck_length={table_card?.decks!} bool_dealer={player_hand?.player_dealer!}/>
        </div>

        <div className='player-hand'>
        {
            player_hand?.hand_cards.map((info,id) => (
              <motion.div key = {`${info.suit}-${info.number}`} 
                initial={{ y: 10 }}
                animate={{ y: 0 }}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={(e:React.MouseEvent) => playcardCallback(e, infotoJSONstring(info.number, info.suit), JSON.stringify(card_selected))}>
                <Card suit = {info.suit} number = {info.number}/>
              </motion.div>
            ))
          }
        </div>

          <div className='taken-cards1'>

            <div className='scopa_player'>
              {
                player_hand?.player_scopa_cards!.slice(-1).map((single_card,id) =>
                  <motion.div 
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    layout
                    key = {`${single_card.suit}-${single_card.number}`}>
                    <Card suit={single_card.suit} number={single_card.number}/>
                  </motion.div>
                )
              }
            </div>
            {
              player_hand?.taken_cards! > 0 ? (
                <div className='center'>
                  <span>Mazzetto(TU)</span>
                </div>
              ) 
              : <></>
            }
            {
              player_hand?.taken_cards! > 0 ? 
              (
                <motion.div 
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  layout
                  >
                  <Card/>
                </motion.div>
              ) 
              : <></>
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
      <div style={{display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center'}}>
        <span style={{ color:'white', fontWeight:'bold', textAlign:'center' }}>Mazzo: {deck_length}</span>
        <Card/> 
      </div>
  ): <></>)
}