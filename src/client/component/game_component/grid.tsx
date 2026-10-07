import React from 'react';
import Card from './cards';

export default function Grid() {
  return (
  <div className='table-grid'>
      <div className='grid-container-enemy'>

        <div className='taken-cards2'>
          <p className='center'>Mazzetto(Avversario)</p>
          <Card/>
        </div>

        <div className='player-hands'>
          <div className='card-pos-a'>
            <Card/>
          </div>
          
          <div className='card-pos-b'>
            <Card/>
          </div>

          <div className='card-pos-c'>
            <Card/>
          </div>
        </div>
    
      </div>

      <div className='card-table'>
        <div className='all-cards'>
          <Card/>
          <Card/>
          <Card/>
          <Card/>
        </div>
        <div className='deck-pos'>
          <Card/>
        </div>
      </div> 
      
      <div className='grid-container-player'>

        <div className='player-hand'>
          <div className='card-pos-a'>
            <Card/>
          </div>
          
          <div className='card-pos-b'>
            <Card/>
          </div>

          <div className='card-pos-c'>
            <Card/>
          </div>
        </div>

          <div className='taken-cards1'>
            <p className='center'>Mazzetto(TU)</p>
            <Card/>
          </div>
      </div>
    </div>
  )
}