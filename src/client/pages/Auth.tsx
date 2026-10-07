import React from 'react';
import { Signupform } from '../component/authentication/signup'
import { Loginform } from '../component/authentication/login'


export default function Authentication() {
//CONNESSIONE
//TODO: fare controllo Cookie con app.get su express, cioe' ti colleghi ad express
//e il server controlla se ti sei gia' loggato, tutto il resto dell'accesso lo controllo
//dalle pagine principali
  return (
    <div className='temp-css'>
      <div className="main">
        <input type="checkbox" id="chk" aria-hidden="true"/>  
        <Loginform />
        <Signupform />
      </div>
    </div>
  )
}