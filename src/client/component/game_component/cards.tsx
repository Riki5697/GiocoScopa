import React from 'react';

import type { Card_info } from '../../../shared/types';

export default function Card({suit,number}:Card_info) {

  if(suit && number !==0)
  {
    const last_card = number + suit;
    return (
      <div className='card-container'>
        <div className='card-inner'>

          <div className='card-front' id='card-front'>
              <img src={`/static/img/${last_card}.png`} className='card-img' />
          </div>
        </div>
      </div> 
    
    )
  }
  else
  {
    return (
      <div className='card-container'>
        <div className='card-inner'>
         
          <div className='card-back' id='card-back'>
              <img src="/static/img/retro.jpg" className='card-img' />
          </div>
        </div>
      </div>
    )
  }
}