import React from 'react';

import type { RoomData } from '../../shared/types';

interface Props{
    roomslist?:RoomData[]
    joinCallback:(e: React.MouseEvent, room_name:string) => void;
}

export default function ListItem({ roomslist, joinCallback }: Props) {
    
    if(roomslist != null)
    {
        return (
        <>
            {
                roomslist.map((temp_room,id) => (
                    <tr key = {id}>
                        <td>{temp_room.name}</td>
                        <td>{temp_room.host_name}</td>
                        <td>{temp_room.roomsize}/2</td>
                        <td>
                            <button className='all-buttons' onClick={(e:React.MouseEvent) => joinCallback(e,temp_room.name)}>
                                Entra in questa Stanza
                            </button>
                        </td>
                    </tr>
                    )
                )
            }
        </>
        )
    }
    else 
    { 
        return (
        <tr>
            <td>
                Nessuna stanza disponibile
            </td>
        </tr>
        )
    }
}