import React from 'react';
import { Signupform } from '../component/auth_component/signup'
import { Loginform } from '../component/auth_component/login'

//Pagina di autenticazione
export default function Authentication() {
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