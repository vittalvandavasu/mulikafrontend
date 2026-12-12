import {useState} from 'react';

const sample = {name:'Sample ingredient pack', pack:'100 g', priceMinor:12000};

export default function DemoLab() {
  const [quantity, setQuantity] = useState(0);
  const [cartReview, setCartReview] = useState(false);
  const [slot, setSlot] = useState('');
  const [bookingReview, setBookingReview] = useState(false);
  const price = (minor: number) => new Intl.NumberFormat('en-IN', {style:'currency', currency:'INR'}).format(minor / 100);

  return <section className="experience-page">
    <header><h1>Development sandbox</h1><p>Demo data only. No purchases, payments or appointments.</p></header>
    <div className="experience-empty">
      <h2>Demo shop</h2>
      <p>{sample.name} · {sample.pack} · {price(sample.priceMinor)}</p>
      <button onClick={() => {setQuantity(quantity + 1);setCartReview(false);}}>Add sample pack</button>
      <p role="status">Basket: {quantity} · {price(quantity * sample.priceMinor)}</p>
      {quantity > 0 && <div className="button-row">
        <button onClick={() => {setQuantity(quantity - 1);setCartReview(false);}}>Remove one pack</button>
        <button className="primary-button" onClick={() => setCartReview(true)}>Review demo basket</button>
      </div>}
      {cartReview && <p role="status">Demo basket reviewed. Checkout and delivery are unavailable in this sandbox.</p>}
    </div>
    <form className="experience-empty" onSubmit={event => {event.preventDefault();setBookingReview(true);}}>
      <h2>Demo consultation</h2>
      <label>Sample appointment
        <select value={slot} onChange={event => {setSlot(event.target.value);setBookingReview(false);}}>
          <option value="">Choose a demo slot</option>
          <option>Sample morning slot</option>
          <option>Sample afternoon slot</option>
        </select>
      </label>
      <button className="primary-button" disabled={!slot}>Review demo appointment</button>
      {bookingReview && <p role="status">{slot} selected for review. No appointment has been made.</p>}
    </form>
  </section>;
}
