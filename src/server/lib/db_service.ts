import mysql from 'mysql2/promise';
import BcryptUtils from "./bcrypt"

//createPool per mantenere la connessione
export const db_connection = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "users_db",
  waitForConnections: true,
  queueLimit: 0,
});


//CREAZIONE ACCOUNT
export async function Inserimento (nickname:string, email:string, password:string) {
  const hashedPassword = await BcryptUtils.hashPassword(password);
  
  const result = await db_connection.execute("INSERT INTO users (Nickname, Email, Password, Won_Game, Played_Game) VALUES (?, ?, ?, 0, 0);",
    [nickname,email,hashedPassword])
  
    return result;
  }

//questa funzione serve per eliminare la possibiita' che un utente abbia la stessa password
export async function CercaEmail(email:string) { 
  let [rows]:any = await db_connection.query('SELECT * FROM users WHERE email = ?',
  [email])

  return rows[0] || null;
}

export async function CercaPasswordLogin(email:string, password:string): Promise<Boolean | null> { 
  let [rows]:any = await db_connection.query('SELECT Password FROM users WHERE email = ?',
  [email])
  
  if(rows != null)
  {
    let bcryptcontrol:any = await BcryptUtils.comparePassword(password, rows[0]?.Password);
    return bcryptcontrol ? true : false;
  }
  else
    return false;
}

export async function GetNicknameFromEmail(email:string): Promise<string | null> { 
  let [rows]:any = await db_connection.query('SELECT Nickname FROM users WHERE email = ?',
  [email])

  return rows[0]?.Nickname || null;
}

export async function isNicknameExist(nickname:string): Promise<boolean | null> { 
  let [rows]:any = await db_connection.query('SELECT * FROM users WHERE Nickname = ?',
  [nickname])

  if(rows)
    return true;
  else
    return null;
}


//TODO: Creazione Scoreboard

export async function UpdatePlayedGame(nickname:string): Promise<boolean | null>{
  let [rows]:any = await db_connection.query(
    'UPDATE users SET Played_Game = Played_Game + 1  WHERE Nickname = ?',
  [nickname])

  if(rows)
    return true;
  else
    return null;
}

export async function UpdateWonGame(nickname:string): Promise<boolean | null>{
  let [rows]:any = await db_connection.query(
    'UPDATE users SET Won_Game = Won_Game + 1 WHERE Nickname = ?',
  [nickname])

  if(rows)
    return true;
  else
    return null;
}


export async function ScoreBoard() { 
  let [rows]:any = await db_connection.query(
    'SELECT Nickname, Won_Game AS vittorie FROM users Order By vittorie desc LIMIT 10;'
  ,[]);

  return rows;
}