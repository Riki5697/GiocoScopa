import React from 'react';

export default function Card() {
  return (
    <div className='card-container'>
      <div className='card-inner'>
        <div className='card-front' id='card-front'>
            <img src="/static/img/1Bastoni.png" className='card-img' />
        </div>
        
        <div className='card-back' id='card-back'>
            <img src="/static/img/retro.jpg" className='card-img' />
        </div>
      </div>
    </div> 
  )
}