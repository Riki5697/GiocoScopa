import React from 'react';

interface Props{
    infoWinner?:string
}
//passo una funzione dal componente padre al componente figlio

export default function TableScoreBoard({ infoWinner: infonickliststring }: Props) {

    if(infonickliststring != null)
    {
        const rows = Array.from({ length: 10 }, (_, index) => {
            return infonickliststring[index] ?? { Nickname: "", vittorie: 0 };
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