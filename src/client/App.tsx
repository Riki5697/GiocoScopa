import React from 'react';
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router';

export default function App() {
  return (
    <BrowserRouter>
        <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
        </Routes>
    </BrowserRouter>
  );
}

function Home(){
    let navigate = useNavigate();
    return (
        <>
            <h1>it's time to go HOME</h1>
            <button onClick={() => navigate("/login")}>Click me to go in Login</button>
        </>
     )
}

function Login(){
     return (
     <form>
        <input type="text" placeholder='Suck my dick'></input>
    </form>)
}

function Counter() {
  const [count, setCount] = React.useState(0);
  return (
    <button onClick={() => setCount(count + 1)}>
      You clicked me {count} times
    </button>
  );
}
