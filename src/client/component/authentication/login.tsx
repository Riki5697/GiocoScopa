import React from "react";
import { useNavigate } from "react-router";

export function Loginform () {

    const [nickname, setNickname]   = React.useState('');
    const [email, setEmail]         = React.useState('');
    const [password, setPassword]   = React.useState('');
    const [registration, setregistration] = React.useState(false);

    const navigate = useNavigate();
    
    //gestisce l'evento quando si preme il submit
    const SendCredentialsLogin = async (e: React.SubmitEvent ) => {
        e.preventDefault(); //Impedisce al browser di ricaricare la pagina
        const response = await fetch('http://localhost:3000/api/auth', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ nickname, email, password, registration})
        });
        //controllo se la risposta e' 200
        if(response.ok)
        {
            const testo = await response.text();
            alert(testo);
            navigate("/")
        }
        else
        {
            const testo = await response.text();
            alert(testo);
        }
    }

    return(
          <div className="login">
                <form method = "post" onSubmit={SendCredentialsLogin}>
                    <label htmlFor="chk" aria-hidden="true">Login</label>
                    <input type="email" name="email" placeholder="Email" value={email} required onChange={(e) => setEmail(e.target.value)} />
                    <input type="password" name="password" placeholder="Password" value={password} required onChange={(e) => setPassword(e.target.value)} />
                    <button type= "submit" className="button-login">Login</button>
                </form>
            </div>
    )
}
