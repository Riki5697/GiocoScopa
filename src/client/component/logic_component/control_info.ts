export async function Nickname_From_Cookie() : Promise<string>{
    
    const response = await fetch('http://localhost:3000/api/info', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
    })

    const data_info = await response.json();
    return(data_info.nickname);
}

export async function InfoScoreboard() {

  const response = await fetch('http://localhost:3000/api/home/scoreboard', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
    })

    const winner_info = await response.json();
    return(winner_info);
}