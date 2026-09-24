import express, { Request, Response } from 'express';

const app = express();
const port = 3000;

app.use("/static", express.static("static"));


app.get('/', (req: Request, res: Response) => {
  res.sendFile("index.html",{root:"static"});
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});