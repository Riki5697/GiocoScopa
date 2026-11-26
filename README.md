# SCOPA GAME
### A game based on the famous italian card game (Correggere)
The game consist in accumulate much points we can get through different type of point:
- Cards Point (we get this point when we take more cards than the opponent)
- Gold Point (called in game Denari, we can get this point get the number of Denari)
- Settanta Point (or Primiera, to get this point we need to accumulate the much number of points based on 4 suit of the taken cards, if we get much more points of opponent, we get the single point)
- Settebello Point (when we take the 7 of Gold)
- Scopa Points (we get this point taking every card in table, if that isn't the last turn)

Much Info here: https://en.wikipedia.org/wiki/Scopa

## How to get it and set up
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
- `src`: all source files.
  - `client`: source code for the frontend (React TypeScript).
  - `server`: source code for the HTTP and game servers (TypeScript).
  - `shared`: source code for handling specific types.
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
 
