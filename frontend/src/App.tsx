
import { useState } from "react";
import type { FormEvent } from "react";

type Flight = {
  id: number;
  flightNumber: string;
  airline: string;
  source: string;
  destination: string;
  departureDate: string;
  departureTime: string;
  arrivalTime: string;
  price: number;
  availableSeats: number;
  bookedSeats?: number;
  remainingSeats?: number;
};

function App() {
  const [source, setSource] = useState("Hyderabad");
  const [destination, setDestination] = useState("Delhi");
  const [departureDate, setDepartureDate] = useState("2027-01-15");

  const [flights, setFlights] = useState<Flight[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [selectedFlightId, setSelectedFlightId] = useState<number | null>(null);
  const [passengerName, setPassengerName] = useState("");
  const [passengerEmail, setPassengerEmail] = useState("");
  const [seats, setSeats] = useState(1);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [bookingMessage, setBookingMessage] = useState("");

  const getSeats = (flight: Flight) =>
    flight.remainingSeats ??
    Math.max(0, flight.availableSeats - (flight.bookedSeats ?? 0));

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(price);

  async function searchFlights(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setError("");
    setFlights([]);
    setBookingMessage("");
    setBookingError("");
    setSelectedFlightId(null);

    try {
      const params = new URLSearchParams({
        source,
        destination,
        departureDate,
      });

      const response = await fetch(
        "http://localhost:8080/api/flights/search?" + params.toString()
      );

      if (!response.ok) {
        throw new Error("Unable to search flights. Please try again.");
      }

      const data: Flight[] = await response.json();
      setFlights(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  async function bookFlight(
    e: FormEvent<HTMLFormElement>,
    flight: Flight
  ) {
    e.preventDefault();

    setBookingLoading(true);
    setBookingError("");
    setBookingMessage("");

    try {
      const response = await fetch("http://localhost:8080/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          flightId: flight.id,
          passengerName,
          passengerEmail,
          seats,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message || data.detail || "Booking failed. Please try again."
        );
      }

      setFlights((previous) =>
        previous.map((item) =>
          item.id === flight.id
            ? {
                ...item,
                remainingSeats: Math.max(0, getSeats(item) - seats),
              }
            : item
        )
      );

      setBookingMessage("Your booking has been confirmed successfully!");
      setPassengerName("");
      setPassengerEmail("");
      setSeats(1);
      setSelectedFlightId(null);
    } catch (err) {
      setBookingError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setBookingLoading(false);
    }
  }

  return (
    <main className="page">
      <style>{`
        * { box-sizing: border-box; }
        html { scroll-behavior: smooth; }
        body { margin: 0; }
        button, input { font: inherit; }
        button { transition: .25s ease; }
        button:hover { transform: translateY(-2px); }
        a { transition: .2s ease; }

        .navbar {
          min-height: 76px;
          padding: 0 7%;
          background: #071a35;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          color: white;
          position: sticky;
          top: 0;
          z-index: 10;
        }
        .logo {
          font-size: 21px;
          font-weight: 800;
          letter-spacing: 1px;
          white-space: nowrap;
        }
        .logo span { color: #e7b957; }
        .navlinks { display: flex; gap: 32px; }
        .navlinks a {
          color: #e3eaf3;
          text-decoration: none;
          font-size: 14px;
        }
        .navlinks a:hover { color: #e7b957; }
        .gold-button {
          border: 0;
          border-radius: 6px;
          background: #e7b957;
          color: #071a35;
          font-weight: 700;
          padding: 13px 22px;
          cursor: pointer;
        }

        .hero {
          min-height: 490px;
          position: relative;
          display: flex;
          align-items: center;
          padding: 65px 9%;
          color: white;
          background:
            linear-gradient(90deg, rgba(5,20,43,.93), rgba(5,20,43,.55) 55%, rgba(5,20,43,.05)),
            url("https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=2000&q=85");
          background-position: center;
          background-size: cover;
        }
        .hero-content { max-width: 610px; position: relative; z-index: 1; }
        .eyebrow {
          color: #e7b957;
          font-size: 12px;
          letter-spacing: 3px;
          font-weight: 800;
          text-transform: uppercase;
        }
        .hero h1 {
          font-size: clamp(43px, 6vw, 70px);
          line-height: 1.08;
          margin: 20px 0;
          letter-spacing: -2px;
        }
        .hero h1 span { color: #e7b957; }
        .hero-description {
          max-width: 490px;
          color: #e1e8f0;
          line-height: 1.8;
          font-size: 16px;
        }
        .hero .gold-button { margin-top: 20px; padding: 15px 27px; }

        .search-section {
          max-width: 1250px;
          padding: 65px 7%;
          margin: auto;
        }
        .heading { text-align: center; margin-bottom: 30px; }
        .heading h2 {
          color: #102747;
          font-size: 32px;
          margin: 10px 0;
        }
        .subtitle { color: #7b8798; font-size: 14px; }
        .search-card {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(175px, 1fr));
          gap: 18px;
          padding: 27px;
          background: white;
          border: 1px solid #e5eaf0;
          border-radius: 12px;
          box-shadow: 0 12px 35px rgba(16,39,71,.09);
        }
        .field { display: flex; flex-direction: column; gap: 10px; min-width: 0; }
        .field label, .field-label {
          color: #78869a;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.4px;
        }
        .field input {
          width: 100%;
          min-width: 0;
          padding: 14px;
          border: 1px solid #dce3eb;
          border-radius: 6px;
          outline: none;
          background: #fbfcfe;
          color: #14233f;
        }
        .field input:focus {
          border-color: #b08e50;
          box-shadow: 0 0 0 3px rgba(198,169,107,.12);
        }
        .search-button {
          align-self: end;
          min-height: 47px;
          border: 0;
          border-radius: 6px;
          background: #102747;
          color: white;
          font-weight: 700;
          cursor: pointer;
          padding: 12px 18px;
        }
        .search-button:hover, .book-button:hover { background: #1b4266; }

        .results { margin-top: 55px; }
        .results-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          flex-wrap: wrap;
          margin-bottom: 20px;
        }
        .results-heading h2 {
          color: #102747;
          font-size: 27px;
          margin: 8px 0;
        }
        .count {
          color: #98733c;
          border: 1px solid #d8bd87;
          border-radius: 20px;
          padding: 8px 14px;
          font-size: 11px;
          font-weight: 800;
        }
        .flight-card {
          background: white;
          border: 1px solid #e3e8ef;
          border-radius: 11px;
          padding: 25px;
          margin-bottom: 20px;
          box-shadow: 0 6px 22px rgba(16,39,71,.055);
        }
        .airline-header {
          display: flex;
          align-items: center;
          gap: 13px;
          padding-bottom: 20px;
          border-bottom: 1px solid #edf0f4;
        }
        .airline-icon {
          width: 45px;
          height: 45px;
          border-radius: 50%;
          display: grid;
          place-items: center;
          background: #f1f4f8;
          color: #102747;
          font-size: 21px;
        }
        .airline-header h3 { margin: 0 0 5px; color: #102747; font-size: 16px; }
        .flight-number { color: #8b97a8; font-size: 12px; }
        .status {
          margin-left: auto;
          color: #28764b;
          background: #eaf6ef;
          border-radius: 20px;
          padding: 7px 11px;
          font-size: 10px;
          font-weight: 800;
        }
        .status.sold { color: #a52b2b; background: #fff0ee; }
        .route {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          align-items: center;
          gap: 15px;
          padding: 27px 5px;
        }
        .time { font-size: 25px; font-weight: 800; color: #102747; }
        .city { display: block; color: #77869a; margin-top: 7px; font-size: 14px; }
        .route-middle { display: flex; align-items: center; gap: 8px; color: #b08e50; }
        .route-line { flex: 1; border-top: 1px dashed #bdc8d5; }
        .flight-footer {
          border-top: 1px solid #edf0f4;
          padding-top: 20px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          flex-wrap: wrap;
        }
        .small-label {
          display: block;
          color: #8b97a8;
          font-size: 9px;
          letter-spacing: 1px;
          margin-bottom: 8px;
        }
        .price { color: #98733c; font-size: 19px; }
        .book-button {
          border: 0;
          border-radius: 5px;
          background: #102747;
          color: white;
          padding: 13px 21px;
          font-weight: 700;
          cursor: pointer;
        }
        .booking-form {
          margin-top: 25px;
          padding: 25px;
          background: #f7f9fc;
          border: 1px solid #e1e7ef;
          border-radius: 9px;
        }
        .booking-form h3 { color: #102747; margin: 8px 0 22px; }
        .booking-fields {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
          gap: 18px;
        }
        .booking-fields input {
          width: 100%;
          padding: 13px;
          border: 1px solid #dce3eb;
          border-radius: 6px;
          background: white;
          color: #14233f;
          outline: none;
        }
        .booking-fields input:focus { border-color: #b08e50; }
        .total {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
          padding: 18px;
          margin-top: 22px;
          background: #edf2f8;
          color: #102747;
          border-radius: 6px;
        }
        .total strong { color: #98733c; font-size: 20px; }
        .note { color: #7b8798; font-size: 12px; }
        .actions { display: flex; gap: 12px; flex-wrap: wrap; }
        .cancel-button {
          border: 0;
          border-radius: 5px;
          background: #e2e7ee;
          color: #34445c;
          padding: 13px 20px;
          cursor: pointer;
        }
        .message {
          margin-top: 20px;
          padding: 16px;
          border-radius: 7px;
          line-height: 1.6;
        }
        .success { color: #176b39; background: #e9f8ef; border: 1px solid #b5e4c6; }
        .error { color: #a52b2b; background: #fff0ee; padding: 12px; border-radius: 6px; }
        .empty {
          background: white;
          text-align: center;
          padding: 45px 20px;
          border: 1px solid #e5eaf0;
          border-radius: 10px;
          color: #718096;
          margin-top: 25px;
        }
        .empty h3 { color: #102747; }

        .about {
          padding: 65px 8%;
          background: #f5f7fa;
          border-top: 1px solid #e9edf2;
        }
        .about-heading { text-align: center; color: #102747; }
        .about-heading h2 { font-size: 30px; margin: 10px 0 35px; }
        .features {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
          gap: 22px;
          max-width: 1150px;
          margin: auto;
        }
        .feature {
          padding: 24px;
          background: white;
          border: 1px solid #e5eaf0;
          border-radius: 9px;
        }
        .feature-icon {
          width: 42px;
          height: 42px;
          display: grid;
          place-items: center;
          background: #102747;
          color: #e7b957;
          border-radius: 50%;
          font-size: 20px;
        }
        .feature h3 { color: #102747; font-size: 16px; }
        .feature p { color: #77869a; line-height: 1.7; font-size: 13px; }
        .footer {
          background: #071a35;
          color: #d1dbe7;
          padding: 28px 7%;
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 15px;
          font-size: 13px;
        }
        .footer-logo { color: white; font-size: 19px; font-weight: 800; }
        .footer-logo span { color: #e7b957; }

        @media (max-width: 700px) {
          .navbar { padding: 16px 5%; }
          .navlinks { order: 3; width: 100%; justify-content: center; gap: 22px; }
          .navbar .gold-button { padding: 10px 13px; font-size: 12px; }
          .hero { min-height: 440px; padding: 55px 7%; background-position: 60% center; }
          .hero h1 { font-size: 43px; }
          .search-section { padding: 45px 5%; }
          .search-card { padding: 19px; }
          .route { gap: 8px; }
          .time { font-size: 19px; }
          .flight-card { padding: 17px; }
          .booking-form { padding: 17px; }
          .footer { justify-content: center; text-align: center; }
        }
      `}</style>

      <header className="navbar">
        <div className="logo">✈ AERO<span>RESERVE</span></div>

        <nav className="navlinks">
          <a href="#home">Home</a>
          <a href="#search">Flights</a>
          <a href="#about">About</a>
        </nav>

        <button
          className="gold-button"
          onClick={() =>
            document.getElementById("search")?.scrollIntoView({ behavior: "smooth" })
          }
        >
          Book a Flight
        </button>
      </header>

      <section className="hero" id="home">
        <div className="hero-content">
          <p className="eyebrow">YOUR JOURNEY, OUR PRIORITY</p>
          <h1>
            Travel Beyond
            <br />
            <span>Expectations.</span>
          </h1>
          <p className="hero-description">
            Discover destinations, explore flights and make every journey
            memorable with AERO-RESERVE.
          </p>
          <button
            className="gold-button"
            onClick={() =>
              document.getElementById("search")?.scrollIntoView({ behavior: "smooth" })
            }
          >
            Explore Flights &nbsp; →
          </button>
        </div>
      </section>

      <section className="search-section" id="search">
        <div className="heading">
          <p className="eyebrow">PLAN YOUR JOURNEY</p>
          <h2>Where would you like to go?</h2>
          <p className="subtitle">
            Find your flight and book your next journey with ease.
          </p>
        </div>

        <form className="search-card" onSubmit={searchFlights}>
          <div className="field">
            <label>FROM</label>
            <input
              required
              value={source}
              onChange={(e) => setSource(e.target.value)}
              placeholder="Departure city"
            />
          </div>

          <div className="field">
            <label>TO</label>
            <input
              required
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="Destination city"
            />
          </div>

          <div className="field">
            <label>DEPARTURE DATE</label>
            <input
              type="date"
              required
              value={departureDate}
              onChange={(e) => setDepartureDate(e.target.value)}
            />
          </div>

          <button className="search-button" type="submit" disabled={loading}>
            {loading ? "Searching..." : "Search Flights  ✈"}
          </button>
        </form>

        {error && <p className="error">{error}</p>}
        {loading && <p className="subtitle">Finding available flights...</p>}

        {bookingMessage && (
          <div className="message success">
            <strong>✓ Booking Confirmed!</strong>
            <br />
            {bookingMessage}
          </div>
        )}

        {!loading && flights.length > 0 && (
          <div className="results">
            <div className="results-heading">
              <div>
                <p className="eyebrow">YOUR SEARCH RESULTS</p>
                <h2>Available Flights</h2>
              </div>
              <span className="count">
                {flights.length} FLIGHT{flights.length !== 1 ? "S" : ""}
              </span>
            </div>

            {flights.map((flight) => (
              <article className="flight-card" key={flight.id}>
                <div className="airline-header">
                  <div className="airline-icon">✈</div>
                  <div>
                    <h3>{flight.airline}</h3>
                    <span className="flight-number">{flight.flightNumber}</span>
                  </div>
                  <span className={`status ${getSeats(flight) <= 0 ? "sold" : ""}`}>
                    {getSeats(flight) > 0 ? "AVAILABLE" : "SOLD OUT"}
                  </span>
                </div>

                <div className="route">
                  <div>
                    <div className="time">{flight.departureTime}</div>
                    <span className="city">{flight.source}</span>
                  </div>

                  <div className="route-middle">
                    <div className="route-line"></div>
                    ✈
                    <div className="route-line"></div>
                  </div>

                  <div style={{ textAlign: "right" }}>
                    <div className="time">{flight.arrivalTime}</div>
                    <span className="city">{flight.destination}</span>
                  </div>
                </div>

                <div className="flight-footer">
                  <div>
                    <span className="small-label">DEPARTURE DATE</span>
                    <strong>{flight.departureDate}</strong>
                  </div>
                  <div>
                    <span className="small-label">SEATS LEFT</span>
                    <strong>{getSeats(flight)}</strong>
                  </div>
                  <div>
                    <span className="small-label">PRICE PER SEAT</span>
                    <strong className="price">{formatPrice(flight.price)}</strong>
                  </div>
                  <button
                    className="book-button"
                    disabled={getSeats(flight) <= 0}
                    onClick={() => {
                      setSelectedFlightId(flight.id);
                      setBookingError("");
                      setBookingMessage("");
                      setSeats(1);
                    }}
                  >
                    {getSeats(flight) > 0 ? "Book Now →" : "Sold Out"}
                  </button>
                </div>

                {selectedFlightId === flight.id && (
                  <form
                    className="booking-form"
                    onSubmit={(e) => bookFlight(e, flight)}
                  >
                    <p className="eyebrow">COMPLETE YOUR RESERVATION</p>
                    <h3>Passenger Details</h3>

                    <div className="booking-fields">
                      <label className="field">
                        <span className="field-label">FULL NAME</span>
                        <input
                          required
                          value={passengerName}
                          onChange={(e) => setPassengerName(e.target.value)}
                          placeholder="Enter passenger name"
                        />
                      </label>

                      <label className="field">
                        <span className="field-label">EMAIL ADDRESS</span>
                        <input
                          required
                          type="email"
                          value={passengerEmail}
                          onChange={(e) => setPassengerEmail(e.target.value)}
                          placeholder="Enter email address"
                        />
                      </label>

                      <label className="field">
                        <span className="field-label">NUMBER OF SEATS</span>
                        <input
                          required
                          type="number"
                          min="1"
                          max={getSeats(flight)}
                          value={seats}
                          onChange={(e) =>
                            setSeats(
                              Math.min(
                                getSeats(flight),
                                Math.max(1, Number(e.target.value))
                              )
                            )
                          }
                        />
                      </label>
                    </div>

                    <div className="total">
                      <span>Total Booking Amount</span>
                      <strong>{formatPrice(flight.price * seats)}</strong>
                    </div>

                    <p className="note">
                      Payment gateway integration will be added later.
                    </p>

                    {bookingError && <p className="error">{bookingError}</p>}

                    <div className="actions">
                      <button
                        className="book-button"
                        type="submit"
                        disabled={bookingLoading}
                      >
                        {bookingLoading ? "Confirming..." : "Confirm Booking"}
                      </button>
                      <button
                        className="cancel-button"
                        type="button"
                        onClick={() => {
                          setSelectedFlightId(null);
                          setBookingError("");
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}
              </article>
            ))}
          </div>
        )}

        {!loading && !error && flights.length === 0 && (
          <div className="empty">
            <h3>Ready for your next journey?</h3>
            <p>Enter your departure city, destination and date to find flights.</p>
          </div>
        )}
      </section>

      <section className="about" id="about">
        <div className="about-heading">
          <p className="eyebrow">THE AERO-RESERVE EXPERIENCE</p>
          <h2>Travel made simple.</h2>
        </div>

        <div className="features">
          <div className="feature">
            <div className="feature-icon">⌕</div>
            <h3>Easy Flight Search</h3>
            <p>Find available flights using your preferred route and date.</p>
          </div>

          <div className="feature">
            <div className="feature-icon">▣</div>
            <h3>Simple Reservations</h3>
            <p>Reserve seats and enter passenger details with ease.</p>
          </div>

          <div className="feature">
            <div className="feature-icon">✓</div>
            <h3>Quick Confirmation</h3>
            <p>Receive confirmation after your booking is successful.</p>
          </div>
        </div>
      </section>

      <footer className="footer">
        <div className="footer-logo">✈ AERO<span>RESERVE</span></div>
        <p>© 2026 AERO-RESERVE. Your journey begins here.</p>
      </footer>
    </main>
  );
}

export default App;
