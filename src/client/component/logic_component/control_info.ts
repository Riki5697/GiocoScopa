export async function info_cookie() : Promise<string>{
    
    const response = await fetch('http://localhost:3000/api/info', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
    })

    const data_info = await response.json();
    console.log(data_info.nickname);
    return(data_info.nickname)
}