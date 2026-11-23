import React from "react";

export function Signupform () {

    const [nickname, setNickname] = React.useState('');
    const [email, setEmail] = React.useState('');
    const [password, setPassword] = React.useState('');

    //Evento alla premuta del tasto
    const SendCredentialsSignup = async (e: React.SubmitEvent ) => {
        e.preventDefault();
        const response = await fetch('http://localhost:3000/api/auth/registration', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ nickname, email, password })
        });

        const text = await response.text();
        alert(text);
    }

    return(
        <div className="signup">
            <form method = "post" onSubmit={SendCredentialsSignup}>
                <label htmlFor="chk" aria-hidden="true">Registrazione</label>
                <input type="text" name="nickname" placeholder="Nickname" value={nickname} required onChange={(e) => setNickname(e.target.value)}/>
                <input type="email" name="email" placeholder="Email" value={email} required onChange={(e) => setEmail(e.target.value)}/>
                <input type="password" name="password" placeholder="Password" value={password} required onChange={(e) => setPassword(e.target.value)}/>
                <button type = "submit" className="button-signup">Registrazione</button>
            </form>
        </div>
    )
}