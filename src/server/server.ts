import express, { Request, Response, NextFunction, response } from 'express';
import "dotenv/config"  //per importare il file .env per le variabili d'ambiente
import cors from "cors";
import {randomBytes} from "node:crypto"

//Moduli per l'accesso e la registrazione
import { db_connection, CercaPasswordLogin, CercaEmail, Inserimento, GetNicknameFromEmail, isNicknameExist, ScoreBoard } from "./lib/db_service.ts" 
import cookieParser from "cookie-parser"

import { createServer } from 'node:http';
import { Server } from 'socket.io';
import connectionWebsocket from './socket.ts';

const app = express();
const port = parseInt(process.env.PORT!!); //converto il numero di porta in INT e dico che non è mai nullo
const origin = 'http://localhost:${port}';
const httpserver = createServer(app);
const io = new Server (httpserver)
connectionWebsocket(io);

app.use(cors({
  origin: origin,
  credentials: true
}));
app.use("/static", express.static("static"));
app.use(express.json());

const secret =  process.env.BETTER_AUTH_SECRET || randomBytes(32).toString("hex")

app.use(cookieParser(secret))

//connessione al database 
db_connection.getConnection().then((conn:any) => {
    console.log("Database connesso");
    conn.release();   //rilascia (ma non chiude) la connessione per eseguire altre query
    httpserver.listen(port, () => {
      console.log(`Example app listening on port ${port}`);
    });
    //il server rimane in ascolto sulla porta 3000 dopo che ha controllato che la connessione al database sia effettuata
  }).catch((err:any) => {
    console.error("PROBLEMI PROBLEMI: " , err);
    process.exit(1);
  });

app.get('/', (_, res: Response) => {
  res.sendFile("index.html",{root:"static"});
});

//middleware
function cookieValidator(req: Request, res: Response, next: NextFunction) {
  const cookie = req.signedCookies.Login_token

  if(cookie === undefined)
    res.status(401).send("Accesso non valido")
  else
    next();
    
}

app.post('/api/auth', async (req: Request, res: Response) => {
  const { nickname, email, password, registration } = req.body;
 //Handle registration
  if(registration == true)
    {    
    let existingUser = await CercaEmail(email)
    if(existingUser  == null && !isNicknameExist(nickname))
    {
      let resultinsert = await Inserimento(nickname, email, password)
      if(resultinsert != null)
          res.status(201).send('User registered successfully')
    }
    else
      res.status(500).send("Email already used")
    }
  //Handle login
  else if (registration == false)
    {
    let resultsearchPassword = await CercaPasswordLogin(email,password)

    if(resultsearchPassword == null)
        res.status(403).send('User Not Found')
    else if (resultsearchPassword == true)
      {        
        const token = {
          nickname: await GetNicknameFromEmail(email),
          email   : email
        }

        res.cookie('Login_token', token, {
          httpOnly: true,                     //impedisce l'accesso da JavaScript nel frontend
          sameSite: 'lax',                    //protezione attacco CSRF
          maxAge: 1000 * 60 * 60 * 12,        //durata del token: 12 ore (espresso in millisecondi!)
          path:"/",
          signed:true,
        });

        res.status(200).send("Login accettato")
      }
    else
        res.status(401).send("Email o Password sbagliata")
    }
    //if something goes wrong
  else
    {
      res.status(401).send("Something Went Wrong")
      console.log("\nRegistration value: " + registration)
    }
});

//Handle Logout
app.get("/api/auth/logout", cookieValidator, async (req:Request, res:Response) => {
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

//Home
app.post("/api/home", cookieValidator, async (req:Request, res:Response) => {
  res.status(200).send()
})

app.post("/api/home/scoreboard", cookieValidator, async (req:Request, res:Response) => {
  let result = await ScoreBoard();
  res.status(200).send(result);
})

app.post("/api/info", cookieValidator, async (req:Request, res:Response) => {
  const tokenData = req.signedCookies.Login_token;
    
    res.status(200).json({
      nickname: tokenData.nickname,
    });

})
