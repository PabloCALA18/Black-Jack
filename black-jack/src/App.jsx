import { useState, useEffect } from "react";

export default function App() {
  const [deckId, setDeckId] = useState(null);
  const [jugador, setJugador] = useState([]);
  const [casa, setCasa] = useState([]);
  const [turnoFinal, setTurnoFinal] = useState(false);
  const [resultado, setResultado] = useState("");

  useEffect(() => {
    fetch("https://deckofcardsapi.com/api/deck/new/shuffle/?deck_count=1")
      .then((res) => res.json())
      .then((data) => {
        setDeckId(data.deck_id);
        return fetch(
          `https://deckofcardsapi.com/api/deck/${data.deck_id}/draw/?count=4`
        );
      })
      .then((res) => res.json())
      .then((data) => {
        setJugador([data.cards[0], data.cards[1]]);
        setCasa([data.cards[2], data.cards[3]]);
      })
      .catch(console.error);
  }, []);

  const calcularPuntaje = (cartas) => {
    let total = 0;
    let ases = 0;

    cartas.forEach((carta) => {
      if (["KING", "QUEEN", "JACK"].includes(carta.value)) total += 10;
      else if (carta.value === "ACE") {
        ases += 1;
        total += 11;
      } else total += parseInt(carta.value);
    });

    while (total > 21 && ases > 0) {
      total -= 10;
      ases -= 1;
    }

    return total;
  };

  const pedirCarta = () => {
    fetch(`https://deckofcardsapi.com/api/deck/${deckId}/draw/?count=1`)
      .then((res) => res.json())
      .then((data) => {
        setJugador((prev) => [...prev, data.cards[0]]);
      });
  };

  const turnoCasa = async () => {
    let cartasCasa = [...casa];
    let puntaje = calcularPuntaje(cartasCasa);

    while (puntaje < 17) {
      const res = await fetch(
        `https://deckofcardsapi.com/api/deck/${deckId}/draw/?count=1`
      );
      const data = await res.json();
      cartasCasa.push(data.cards[0]);
      puntaje = calcularPuntaje(cartasCasa);
    }

    setCasa(cartasCasa);
    determinarGanador(cartasCasa);
  };

  const plantarse = () => {
    setTurnoFinal(true);
    turnoCasa();
  };

  const determinarGanador = (cartasCasa) => {
    const puntajeJugador = calcularPuntaje(jugador);
    const puntajeCasa = calcularPuntaje(cartasCasa);

    if (puntajeJugador > 21) setResultado("💥 El jugador se pasó, gana la casa.");
    else if (puntajeCasa > 21) setResultado("🏆 La casa se pasó, gana el jugador.");
    else if (puntajeJugador > puntajeCasa)
      setResultado("🏆 Gana el jugador.");
    else if (puntajeJugador < puntajeCasa)
      setResultado("🏠 Gana la casa.");
    else setResultado("🤝 Empate.");
  };

  return (
    <div style={{ textAlign: "center", color: "white", background: "#222", minHeight: "100vh", padding: "20px" }}>
      <h1>🃏 Blackjack React</h1>
      <p>Mazo: {deckId || "Cargando..."}</p>

      <div style={{ marginBottom: "40px" }}>
        <h2>Jugador</h2>
        <div style={{ display: "flex", justifyContent: "center" }}>
          {jugador.map((carta) => (
            <img
              key={carta.code}
              src={carta.image}
              alt={carta.value}
              style={{ width: "100px", margin: "5px" }}
            />
          ))}
        </div>
        <h3>Puntaje: {calcularPuntaje(jugador)}</h3>
        {!turnoFinal && (
          <div>
            <button onClick={pedirCarta} style={btn}>Hit</button>
            <button onClick={plantarse} style={btn}>Stand</button>
          </div>
        )}
      </div>

      <div>
        <h2>Casa</h2>
        <div style={{ display: "flex", justifyContent: "center" }}>
          {casa.map((carta, i) => (
            <img
              key={carta.code}
              src={
                !turnoFinal && i === 0
                  ? "https://upload.wikimedia.org/wikipedia/commons/5/54/Card_back_01.svg"
                  : carta.image
              }
              alt={carta.value}
              style={{ width: "100px", margin: "5px" }}
            />
          ))}
        </div>
        {turnoFinal && <h3>Puntaje: {calcularPuntaje(casa)}</h3>}
      </div>

      {resultado && (
        <h2 style={{ marginTop: "30px", color: "#f4d35e" }}>{resultado}</h2>
      )}
    </div>
  );
}

const btn = {
  padding: "10px 20px",
  margin: "10px",
  fontSize: "16px",
  cursor: "pointer",
  borderRadius: "8px",
  border: "none",
  background: "#4CAF50",
  color: "white",
};
