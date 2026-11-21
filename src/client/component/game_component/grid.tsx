import React from 'react';
import Card from './cards';

import { motion, AnimatePresence } from "motion/react"

interface Card_info{
    suit:string;
    number:number;
}

type status = "ongoing" | "last_card" | "finished_game" | null;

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

    isCapturedPlayer:boolean,
    isCapturedAdversary:boolean,

    adversary_scopa_cards:Card_info[],
    player_scopa_cards:Card_info[]
}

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
  
  // This holds the selected values
  let [card_selected, set_card_selected] = React.useState<Card_info[]>([]);
  let [playedcard, setPlayedCard] = React.useState<Card_info>();

  let cardChoosenRef = React.useRef<HTMLDivElement>(null); 
  const tableCardRefs = React.useRef<{[key: string]:HTMLDivElement | null}>({});
  const tableCardMovementRefs = React.useRef<{[key: string]:number | null}>({});

  let [is_animating, set_is_animating] = React.useState<boolean>(false);
  
  const [oldScopaCard, setoldScopaCard] = React.useState<Card_info>();
  let newScopaCard = player_hand?.adversary_scopa_cards.at(-1);
  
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
  
  //dopo che viene costruito il DOM parte questa funzione che calcola le distanze dal div in cui metto le carte
  //dopo che finisce questa funzione la pagina viene renderizzata all'utente con tutte le distanze gia calcolate
  React.useLayoutEffect(()=>{
  table_card?.tables.forEach((info)=>
    {
      const card_key = `${info.suit}-${info.number}`;
      const x_current_get_cards = tableCardRefs.current[card_key]?.getBoundingClientRect();
      let x_current_card_choosen = cardChoosenRef.current?.getBoundingClientRect();
      
      if(x_current_get_cards && x_current_card_choosen)
        tableCardMovementRefs.current[card_key] = x_current_card_choosen.left - x_current_get_cards.left;
    }
  )}, [table_card?.tables]);

  const swipeDirection: SwipeDirection = player_hand?.isCapturedPlayer ? "local" : 
                                         player_hand?.isCapturedAdversary ? "opponent" :
                                         null;
  //rimuovere la carta giocata dall'avversario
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

  /**
   * Per fare l'animazione di posizionamteno della carta di scopa devo individuare 
   * il momento in cui la carta va nell'array delle scope.
   * Quando questa cosa accade, imposto che l'animazione può partire nel momento
   * in cui la exit animation finisce
   * prendo tutte le carte con cui l'avversario ha fatto scopa 
   * e salvo il valore dell'ultima
   */
  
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
              <Card/>
            </motion.div>
            ) 
            : <></>
          }

            <div className='scopa_adversary'>
            {
              oldScopaCard  && 
                (
                <motion.div
                  className='enemy-card'
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  layout
                  key = {`${oldScopaCard.suit}-${oldScopaCard.number}`}>
                  <Card suit={oldScopaCard.suit} number={oldScopaCard.number}/>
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
          <AnimatePresence onExitComplete={() => {
             if(newScopaCard && newScopaCard !== oldScopaCard && !playedcard)
             {
                setTimeout(() => {
                  setoldScopaCard(newScopaCard);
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
              table_card?.tables.map((info,id) => {
                return (
                <motion.div 
                  key = {`${info.suit}-${info.number}`} 
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  whileHover={{ scale: 1.1 }}
                  ref={(referrer) => {
                    if(referrer)
                      tableCardRefs.current[`${info.suit}-${info.number}`] = referrer;
                    else
                      delete tableCardRefs.current[`${info.suit}-${info.number}`];
                    }}
                  layout
                  className={`${card_selected.find((card) => card.number == info.number && card.suit == info.suit) ? 'card-selected' : ''}`} 
                  onContextMenu={(e) => Handle_multiple_cards(e,info)}
                  variants={{ 
                    exit: (exitinfo: ExitData) => {
                      const distance = exitinfo.distance[`${info.suit}-${info.number}`] ?? 0;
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
                  <Card suit = {info.suit} number = {info.number}/>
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
            player_hand?.hand_cards.map((info,id) => (
              <motion.div key = {`${info.suit}-${info.number}`} 
                initial={{ y: 10 }}
                animate={{ y: 0 }}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={(e:React.MouseEvent) => {if(is_animating) return; playcardCallback(e, infotoJSONstring(info.number, info.suit), JSON.stringify(card_selected))}}>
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