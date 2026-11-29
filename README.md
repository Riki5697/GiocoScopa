# SCOPA GAME
### A game based on the famous italian card game (Correggere)
The game consists of accumulating as many points as possible, which can be earned through various scoring methods:
- Cards Point (we earn this point when we capture more cards than the opponent)
- Gold Point (called in game Denari, we earn this if we capture more Golds than the opponent)
- Settanta Point (or Primiera, to earn this point, we need to accumulate the highest number of points based on the 4 suit of the taken cards, if we score more points than the opponent, we get the point)
- Settebello Point (when we take the 7 of Gold)
- Scopa Points (To earn this point we need to capture every card in table, provided it isn't the last turn)

More info here: https://en.wikipedia.org/wiki/Scopa

## How to get it and set up
Use this command to download the repository: 
```
git clone https://github.com/BettoMuto/GiocoScopa
```
### After Cloning the Repository
> ***Important*** <br>
> Create a .env file and add:
> ```
> PORT=3000
> ```
> You can add your personal value too. Example:`BETTER_SECRET_AUTH=bettersecretauthmykey`.

## How to start the server and client

***Important*** <br>
See [DATABASE.md](https://github.com/BettoMuto/GiocoScopa/blob/main/DATABASE.md)

Use the command to build the server and client:
```
npm run build-all
```
then start the server:
```
node build/server.js
```
go to the browser and connect to:
```
http://localhost:3000/
```

## How to use
See [USAGE.md](https://github.com/BettoMuto/GiocoScopa/blob/main/USAGE.md)

## Project Structure
- `build` This file describes the esbuild environment required to compile the client and server.
- `static` Contains the files that the HTTP server will serve to the client.
  - `css` Style sheet files.
  - `html` HTML files.
  - `img` Images used by the cards.
- `src`: All source files.
  - `client`: Source code for the frontend (React TypeScript).
  - `server`: Source code for the HTTP and game servers (TypeScript).
  - `shared`: Source code for handling specific types.
- `package.json`: NPM project file.

## Framework and Packages
- `react`: Framework used for UI.
- `express`: Package for handling  HTTP request from client.
- `mysql2`: Package for updating the Database.
- `bcryptjs`: Package for hashing passwords
- `dotenv`: Package for implementing the environment variables.
- `cookie-parser`: Package for managing cookies.
- `cors`: Package for accepting connections from a single source only.
- `socket.io`: Package for managing game events.
- `motion`: Frame Motion Package to animate the game.
- `esbuild`:Package for building and compiling Server and Client.

## References
- Shuffle the deck ([GeeksforGeeks](https://www.geeksforgeeks.org/javascript/how-to-shuffle-the-elements-of-an-array-in-javascript/))
- Image cards ([Deviantart](https://www.deviantart.com/mauriziogrillo/art/Carte-Siciliane-625754565))
- Retro card ([Pinterest](https://it.pinterest.com/pin/1023935665301850562/))
 
