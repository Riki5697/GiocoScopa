import express, { Request, Response, NextFunction, response } from 'express';
import "dotenv/config"  //per importare il file .env per le variabili d'ambiente
import cors from "cors";
import {randomBytes} from "node:crypto"

//Moduli per l'accesso e la registrazione
import { db_connection, SearchPasswordLogin, EmailSearch, Registration, GetNicknameFromEmail, isNicknameExist, ScoreBoard } from "./lib/db_service.ts" 
import cookieParser from "cookie-parser"

import { createServer } from 'node:http';
import { Server } from 'socket.io';
import connectionWebsocket from './socket.ts';

const app = express();
const port = parseInt(process.env.PORT!);
const origin = `http://localhost:${port}`;
const httpserver = createServer(app);
const io = new Server(httpserver);

//Avvio il socket
connectionWebsocket(io);

app.use(cors({
  origin: origin,
  credentials: true
}));
app.use("/static", express.static("static"));
app.use(express.json());

const secret = process.env.BETTER_AUTH_SECRET || randomBytes(32).toString("hex")
app.use(cookieParser(secret));

//Se la connessione al database fallisce il server chiude
db_connection.getConnection().then((conn:any) => {
    console.log("Database connesso");
    conn.release();   //rilascia (ma non chiude) la connessione per eseguire altre query
    httpserver.listen(port, () => {
      console.log(`Example app listening on port ${port}`);
    });
  }).catch((err:any) => {
    console.error("Error: " , err);
    process.exit(1);
  });

//Manda la pagina index.html al client alla connessione
app.get('/', (_, res: Response) => {
  res.sendFile("index.html",{root:"static"});
});

//middleware
function cookieValidator(req: Request, res: Response, next: NextFunction) {
  const cookie = req.signedCookies?.Login_token;

  if(cookie)
    next();
  else
    res.status(401).send("Accesso non valido");
}

//Gestione Autenticazione

//Registrazione
app.post('/api/auth/registration', async (req: Request, res: Response) => {
  const { nickname, email, password } = req.body;
   
  let existingUser = await EmailSearch(email);
  if(existingUser  == null && await isNicknameExist(nickname))
  {
    let resultinsert = await Registration(nickname, email, password);
    if(resultinsert != null)
        res.status(201).send('Utente registrato con successo, adesso puoi procedere con il login');
  }
  else
    res.status(500).send("Email o Nickname gia' in uso");
  })

//Login
app.post('/api/auth/login', async (req:Request, res:Response) => {
  const { email, password } = req.body;

  let resultsearchPassword = await SearchPasswordLogin(email,password);

  if(resultsearchPassword == null)
    res.status(403).send('Utente Non Trovato')
  else if (resultsearchPassword == true)
  {        
    const token = {
      nickname: await GetNicknameFromEmail(email),
      email   : email
    }

    res.cookie('Login_token', token, {
      httpOnly: true,              //impedisce l'accesso da JavaScript nel frontend
      sameSite: 'lax',             //protezione attacco CSRF
      maxAge: 1000 * 60 * 60 * 12, //durata del token: 12 ore 
      path:"/",
      signed:true,
    });

    res.status(200).send("Login accettato")
  }
  else
    res.status(401).send("Email o Password sbagliata")
});

//Logout
app.get("/api/auth/logout", cookieValidator, async (_, res:Response) => {
  try{
    res.cookie('Login_token', '', {
      maxAge: 0,
      path: "/"
    });
    res.status(200).send();
  }
  catch(err){
    console.log(err);
    res.status(500).send(err);
  }
})

//Home => serve solo a validare che effettivamente l'utente abbia fatto l'accesso
app.post("/api/home", cookieValidator, async (_, res:Response) => {
  res.status(200).send()
})

//Scoreboard
app.post("/api/home/scoreboard", cookieValidator, async (_, res:Response) => {
  let scoreboard_list = await ScoreBoard();
  res.status(200).send(scoreboard_list);
})

//Mandare il Nickname al client estraendolo dal cookie
app.post("/api/info", cookieValidator, async (req:Request, res:Response) => {
  const tokenData = req.signedCookies.Login_token;
    res.status(200).json({
      nickname: tokenData.nickname,
    });
})