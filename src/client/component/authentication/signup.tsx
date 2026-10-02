import React from "react";

export function Signupform () {

    /* const token = await createToken({
      userId: user.id,
      email: user.email,
      name: user.name,
    });*/

    const [nickname, setNickname]   = React.useState('');
    const [email, setEmail]         = React.useState('');
    const [password, setPassword]   = React.useState('');
    const [registration, setregistration] = React.useState(true);

    //gestisce l'evento quando si preme il submit
    const SendCredentialsSignup = async (e: React.SubmitEvent ) => {
        e.preventDefault(); // Impedisce al browser di ricaricare la pagina
        const response = await fetch('http://localhost:3000/api/auth', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ nickname, email, password, registration })
        });

        const testo = await response.text();
        alert(testo);
    }

    return(
        <div className="signup">
            <form method = "post" onSubmit={SendCredentialsSignup}>
                <label htmlFor="chk" aria-hidden="true">Sign-up</label>
                <input type="text" name="nickname" placeholder="Nickname" value={nickname} required onChange={(e) => setNickname(e.target.value)}/>
                <input type="email" name="email" placeholder="Email" value={email} required onChange={(e) => setEmail(e.target.value)}/>
                <input type="password" name="password" placeholder="Password" value={password} required onChange={(e) => setPassword(e.target.value)}/>
                <button type = "submit" className="button-signup"> Sign up </button>
            </form>
        </div>
    )
}


 /*useEffect(() => {
        // Viene eseguito al caricamento della pagina
        async function connetti() {
          let testo;
          try
          {
            //cerca connessione con localhost:4000 
          } 
          catch (err) {
            alert('Impossibile connettersi al server ' + err);
          }
        }
    
        connetti();
      },[]);*/ // [] lo esegue solo una volta