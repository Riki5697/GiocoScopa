# Database
The site uses a database, with only 1 entity, to manage user information:
- Username
- Email address
- Password
- Games played
- Games won

## E-R diagram
<img width="2027" height="851" alt="DBImage" src="https://github.com/user-attachments/assets/cdd6932b-bb7f-4a3d-a12b-eda9b7ef0299" />

## Logical schema
*users*(***Id_User***, Nickname, Email, Password, Won_Game, Played_Game)

## Set Up the Database
***Important*** <br>
You can add the following parameters to the `.env` file to connect to your database:
- `DB_HOST` (by default is *localhost*)
- `DB_PORT` (by default is *3306*)
- `DB_USER` (by default is *root*)
- `DB_PASSWORD` (by default is a empty string)
- `DB_NAME` (by default is *users*)

Create the Database using this query:
```
CREATE TABLE IF NOT EXISTS `users` (
  `Id_User` int(11) NOT NULL,
  `Nickname` varchar(255) NOT NULL,
  `Email` varchar(255) NOT NULL,
  `Password` varchar(255) NOT NULL,
  `Won_Game` int(10) UNSIGNED NOT NULL,
  `Played_Game` int(10) UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
```
## More information about Queries

Register a new User:
```
INSERT INTO users (Nickname, Email, Password, Won_Game, Played_Game) VALUES (?, ?, ?, 0, 0);
```

Search for an email address to avoid duplicates during register:
```
SELECT * FROM users WHERE email = ?
```

Search password to compare the hash during login:
```
SELECT Password FROM users WHERE email = ?
```

Search Nickname for Cookie:
```
SELECT Password FROM users WHERE email = ?
```

Search for a Nickname to avoid duplicates:
```
SELECT * FROM users WHERE Nickname = ?
```

Update `Played_Game` to count the number of games the user has played:
```
UPDATE users SET Played_Game = Played_Game + 1  WHERE Nickname = ?
```

Update `Won_Game` to count the number of games the user has winned:
```
UPDATE users SET Won_Game = Won_Game + 1 WHERE Nickname = ?
```

Search the users sorted by number of wins:
```
SELECT Nickname, Won_Game AS vittorie FROM users Order By vittorie desc LIMIT 10;
```

More info in `db_service.ts`.
