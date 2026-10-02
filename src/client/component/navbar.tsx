import React from 'react';
import { isCookie, useNavigate } from "react-router"
export function NavigationBar () {
    let navigate = useNavigate();
    
    const pushLogout = async () => {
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
            <ul>
                <li onClick={pushLogout}>Logout</li>
            </ul>
        </nav>
    )
}