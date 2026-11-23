import React from "react";
import { useNavigate } from "react-router";

export function Loginform () {

    const [email, setEmail] = React.useState('');
    const [password, setPassword] = React.useState('');
    const navigate = useNavigate();

    const SendCredentialsLogin = async (e: React.SubmitEvent) => {
        e.preventDefault(); //Impedisce al browser di ricaricare la pagina
        const response = await fetch('http://localhost:3000/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ email, password })
        });

        let text = "";

        //controllo se la risposta e' 200
        if(response.ok)
        {
            text = await response.text();
            alert(text);
            navigate("/");
        }
        else
        {
            text = await response.text();
            alert(text);
        }
    }

    return(
        <div className="login">
            <form method = "post" onSubmit={SendCredentialsLogin}>
                <label htmlFor="chk" aria-hidden="true">Login</label>
                <input type="email" name="email" placeholder="Email" value={email} required onChange={(e) => setEmail(e.target.value)} />
                <input type="password" name="password" placeholder="Password" value={password} required onChange={(e) => setPassword(e.target.value)} />
                <button type="submit" className="button-login">Login</button>
            </form>
        </div>
    )
}