import React from 'react';

interface Props{
    infoWinner?:string
}

export default function TableScoreBoard({ infoWinner: winnerlist }: Props) {

    if(winnerlist != null)
    {
        const rows = Array.from({ length: 10 }, (_, index) => {
            return winnerlist[index] ?? { Nickname: "", vittorie: 0 };
        });

        return (
            <>
                {
                    rows.map((infoplayer:any,id:number) => (
                            <tr key = {id+1}>
                                <td>{id+1}</td>
                                <td>{infoplayer.Nickname}</td>
                                <td>{infoplayer.vittorie}</td>
                            </tr>
                        )
                    )
                }
            </>
        )
    }
}