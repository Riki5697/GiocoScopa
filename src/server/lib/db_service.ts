import mysql from 'mysql2/promise';
import BcryptUtils from "./bcrypt"
import "dotenv/config"

//createPool per ricevere piu' richieste
export const db_connection = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "users_db",
  waitForConnections: true,
  queueLimit: 0,
});


//Creazione Account
export async function Registration (nickname:string, email:string, password:string) {
  const hashedPassword = await BcryptUtils.hashPassword(password);
  
  const result = await db_connection.execute("INSERT INTO users (Nickname, Email, Password, Won_Game, Played_Game) VALUES (?, ?, ?, 0, 0);",
    [nickname,email,hashedPassword]);
  
    return result;
  }

export async function EmailSearch(email:string) { 
  let [rows]:any = await db_connection.query('SELECT * FROM users WHERE email = ?',
  [email]);

  return rows[0] || null;
}

export async function SearchPasswordLogin(email:string, password:string): Promise<Boolean | null> { 
  let [rows]:any = await db_connection.query('SELECT Password FROM users WHERE email = ?',
  [email]);
  
  if(rows[0] != undefined)
  {
    let bcryptcontrol:any = await BcryptUtils.comparePassword(password, rows[0]?.Password);
    return bcryptcontrol ? true : false;
  }
  else
    return null;
}

export async function GetNicknameFromEmail(email:string): Promise<string | null> { 
  let [rows]:any = await db_connection.query('SELECT Nickname FROM users WHERE email = ?',
  [email]);

  return rows[0]?.Nickname || null;
}

export async function isNicknameExist(nickname:string): Promise<boolean | null> { 
  let [rows]:any = await db_connection.query('SELECT * FROM users WHERE Nickname = ?',
  [nickname]);

  return rows ? true : null;
}

export async function UpdatePlayedGame(nickname:string): Promise<boolean | null>{
  let [rows]:any = await db_connection.query(
    'UPDATE users SET Played_Game = Played_Game + 1  WHERE Nickname = ?',
  [nickname]);

  return rows ? true : null;
}

export async function UpdateWonGame(nickname:string): Promise<boolean | null>{
  let [rows]:any = await db_connection.query(
    'UPDATE users SET Won_Game = Won_Game + 1 WHERE Nickname = ?',
  [nickname]);

  return rows ? true : null;
}

//Restituisco la lista dei giocatori in ordine di vittorie
export async function ScoreBoard() { 
  let [rows]:any = await db_connection.query(
    'SELECT Nickname, Won_Game AS vittorie FROM users Order By vittorie desc LIMIT 10;'
  ,[]);

  return rows;
}