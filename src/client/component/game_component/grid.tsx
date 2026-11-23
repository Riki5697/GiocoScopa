import React from 'react';
import Card from './cards';

import { motion, AnimatePresence } from "motion/react"

import type { Card_info, table_state, player_state } from '../../../shared/types';

interface deckProps{
  deck_length:number,
  bool_dealer:boolean
}

type status = "ongoing" | "last_card" | "finished_game" | null;

interface PropsGameState{
  table_card? : table_state,
  player_hand? : player_state,
  game_status? : status,
  playcardCallback:(e: React.MouseEvent, movement:string, selected_cards:string) => void;
  lastcardCallback:() => void;
}

type SwipeDirection = "local" | "opponent" | null;

interface ExitData {
  direction : SwipeDirection;
  distance : Record<string, number | null>;
}

export default function Grid({table_card, player_hand, game_status, playcardCallback, lastcardCallback}:PropsGameState) {
  
  let [card_selected, set_card_selected] = React.useState<Card_info[]>([]);
  let [playedcard, setPlayedCard] = React.useState<Card_info>();

  //Riferimenti per conoscere la posizione delle singole carte
  let cardChoosenRef = React.useRef<HTMLDivElement>(null); 
  const tableCardRefs = React.useRef<{[key: string]:HTMLDivElement | null}>({});
  const tableCardMovementRefs = React.useRef<{[key: string]:number | null}>({});

  let [is_animating, set_is_animating] = React.useState<boolean>(false);
  
  const [old_Scopa_Card, set_old_Scopa_Card] = React.useState<Card_info>();
  let new_Scopa_Card = player_hand?.adversary_scopa_cards.at(-1);
  
  //Per gestire le diverse carte 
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

  //Funzione che calcola le distanze dalle carte e la carta che l'avversario seleziona
  React.useLayoutEffect(() => { 
    table_card?.tables.forEach((info_card)=>
      {
        const card_key = `${info_card.suit}-${info_card.number}`;
        const x_current_get_cards = tableCardRefs.current[card_key]?.getBoundingClientRect();
        let x_current_card_choosen = cardChoosenRef.current?.getBoundingClientRect();
        
        if(x_current_get_cards && x_current_card_choosen)
          tableCardMovementRefs.current[card_key] = x_current_card_choosen.left - x_current_get_cards.left;
      }
  )}, [table_card?.tables]);

  const swipeDirection: SwipeDirection = player_hand?.isCapturedPlayer ? "local" : 
                                         player_hand?.isCapturedAdversary ? "opponent" :
                                         null;
  
  //Creo un fase di attesa per non sovrappore più eventi simultaneamente
  React.useEffect(() => {
    const card = table_card?.card_played;

    if (!card) {
        setPlayedCard(undefined);
        return;
    }

    setPlayedCard(card);
    set_is_animating(true);

    const timer = setTimeout(() => {
        setPlayedCard(undefined);
        set_is_animating(false);
    }, 1600);

    return () => clearTimeout(timer);

    }, [
      table_card?.card_played?.suit,
      table_card?.card_played?.number
  ]);

   const exitData: ExitData = {
    direction: swipeDirection,
    distance: tableCardMovementRefs.current
  };
  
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
              <Card suit={''} number={0}/>
            </motion.div>
            ) 
            : <></>
          }

            <div className='scopa_adversary'>
            {
              old_Scopa_Card  && 
                (
                <motion.div
                  className='enemy-card'
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  layout
                  key = {`${old_Scopa_Card.suit}-${old_Scopa_Card.number}`}>
                  <Card suit={old_Scopa_Card.suit} number={old_Scopa_Card.number}/>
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
              <Card suit={''} number={0}/>
            </div>)
          }
        </div>
    
        <div className='deck-pos2 enemy-card'>
          <Deck_Viewer deck_length={table_card?.decks!} bool_dealer={player_hand?.adversary_dealer!}/>
        </div>
      </div>
        
        <div className='card-table' ref={cardChoosenRef}>
          <AnimatePresence onExitComplete={() => {
             if(new_Scopa_Card && new_Scopa_Card !== old_Scopa_Card && !playedcard)
             {
                setTimeout(() => {
                  set_old_Scopa_Card(new_Scopa_Card);
                }
                  ,300);
             }
            }}>
            {
              playedcard !== undefined && player_hand?.isCapturedAdversary ? 
              (
                <motion.div
                  key = {`${playedcard.suit}-${playedcard.number}`} 
                  initial={{ scale: 0, opacity: 0}}
                  animate={{ scale: 1, opacity: 1 }}
                  layout 
                  exit={{ 
                      y: player_hand?.isCapturedPlayer != false ?  0 : -400,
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
            <AnimatePresence custom={exitData} onExitComplete={() => {
              if(game_status === "last_card")
                {
                  setTimeout(()=>{
                    lastcardCallback(); 
                  },2000);
                };
              }
            }>
            {
              table_card?.tables.map((info_card,_) => {
                return (
                <motion.div 
                  key = {`${info_card.suit}-${info_card.number}`} 
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  whileHover={{ scale: 1.1 }}
                  ref={(referrer) => {
                    if(referrer)
                      tableCardRefs.current[`${info_card.suit}-${info_card.number}`] = referrer;
                    else
                      delete tableCardRefs.current[`${info_card.suit}-${info_card.number}`];
                    }}
                  layout
                  className={`${card_selected.find((card) => card.number == info_card.number && card.suit == info_card.suit) ? 'card-selected' : ''}`} 
                  onContextMenu={(e) => Handle_multiple_cards(e,info_card)}
                  variants={{ 
                    exit: (exitinfo: ExitData) => {
                      const distance = exitinfo.distance[`${info_card.suit}-${info_card.number}`] ?? 0;
                      return {
                        y: exitinfo.direction === "local" ? 425 : 0,
                        x: exitinfo.direction === "opponent" ? distance : 0,
                        opacity: 0,
                        transition: {
                          duration: 1.1,
                          ease: "easeInOut"
                          }
                      }
                      }
                    }}
                  exit="exit"
                  transition={{ duration: 0.5, ease: "easeInOut" }}>
                  <Card suit = {info_card.suit} number = {info_card.number}/>
                </motion.div>
              )})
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
            player_hand?.hand_cards.map((info_card,_) => (
              <motion.div key = {`${info_card.suit}-${info_card.number}`} 
                initial={{ y: 10 }}
                animate={{ y: 0 }}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={(e:React.MouseEvent) => {if(is_animating) return; playcardCallback(e, CardtoJSONstring(info_card.number, info_card.suit), JSON.stringify(card_selected))}}>
                <Card suit = {info_card.suit} number = {info_card.number}/>
              </motion.div>
            ))
          }
        </div>

          <div className='taken-cards1'>
            <div className='scopa_player'>
              {
                player_hand?.player_scopa_cards!.slice(-1).map((scopa_card,_) =>
                  <motion.div 
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    layout
                    key = {`${scopa_card.suit}-${scopa_card.number}`}>
                    <Card suit={scopa_card.suit} number={scopa_card.number}/>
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
                  <Card suit={''} number={0}/>
                </motion.div>
              ) 
              : <></>
            }
          </div>
      </div>
    </div>
  )
}

function CardtoJSONstring(number:number,suit:string):string{
    let jsonString: string = `{
      "suit": "${suit}", "number": ${number}
    }`;

    return jsonString;
}

function Deck_Viewer({ deck_length, bool_dealer }:deckProps) {
  return (
    bool_dealer == true && deck_length > 0 ? (
      <div style={{display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center'}}>
        <span style={{ color:'white', fontWeight:'bold', textAlign:'center' }}>Mazzo: {deck_length}</span>
        <Card suit={''} number={0}/> 
      </div>
  ): <></>)
}