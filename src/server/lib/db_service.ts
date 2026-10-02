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

//TODO: Creazione Scoreboard
/*export async function ScoreBoard(email:string, password:string) { 
  let [rows]:any = await db_connection.query('SELECT nickname, Won_Game FROM users WHERE email = ? AND password = ?',
  [email, password])

  return rows[0] || null;
}*/