import React from 'react';
import NavigationBar from "../component/navbar"
import TableScoreBoard from "../component/tableScoreboard"
import { useNavigate } from 'react-router';
import { Nickname_From_Cookie, InfoScoreboard } from "../component/logic_component/control_info"

export default function Home() {
  const navigate = useNavigate();
  
  let [nickname,setNickname] = React.useState<String>();
  let [list_Scoreboard,set_list_Scoreboard] = React.useState<string>();

   React.useEffect(() => {
    async function load_info() {
        setNickname(await Nickname_From_Cookie());
        set_list_Scoreboard(await InfoScoreboard());
    }
     load_info();
  }
  ,[]);

  const SubmitEventHome = async (e: React.MouseEvent) => {
    e.preventDefault();
    
    const response = await fetch('http://localhost:3000/api/home', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include'
    })
    
    if(response.ok)
      navigate("/game");
    else
    {
      let text = await response.text();
      navigate("/auth");
      alert(text);
    }
  }

  return (
    <div className='temp-css'>
      <NavigationBar name = {nickname}/>
      <div className="menu">
        <div className='Scoreboard'>
          <table>
            <thead>
              <tr>
                <th>Pos.</th>
                <th>Nickname</th>
                <th>Num. Vittorie</th>
              </tr>
            </thead>
            <tbody>
              <TableScoreBoard infoWinner = {list_Scoreboard}/>
            </tbody>
            <tfoot></tfoot>
          </table>
        </div>
        <button className="create-button" onClick={SubmitEventHome}>Crea o entra in una stanza</button>
      </div>
    </div>
  )
}
