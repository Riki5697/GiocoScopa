import React from 'react';
import { useNavigate } from "react-router"

interface InfoProp {
    name?: String;
}

export default function NavigationBar ({ name }:InfoProp) {
    let navigate = useNavigate();
    
    const pushLogout:any = async () => {
        const response = await fetch('http://localhost:3000/api/auth/logout', {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
        })

        if(response.ok && response !== null)
        {
            navigate('/auth');
            alert("Disconnesso");
        }
        else if(!response.ok && response !== null)
        {
            navigate('/auth');
            alert("Non autorizzato");
        }
        else
            alert(response.text)
    }

    return(
        <nav className="Topmenu">
            Ciao, {name || "ospite"}
            <ul>
                <li onClick={pushLogout}>Logout</li>
            </ul>
        </nav>
    )
}