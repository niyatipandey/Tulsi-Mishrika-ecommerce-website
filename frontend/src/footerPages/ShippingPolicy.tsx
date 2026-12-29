import { Link } from "react-router-dom";
import LegalPage from "./LegalPage";

export default function ShippingPolicy() {
  return (
    <LegalPage title="Shipping Information">
      <section>
        <h2>1. Dispatch and Delivery Time</h2>
        <ul>
          <li>We ship orders within 1-2 business days.</li>
          <li>
            Delivery typically takes 3-5 business days, depending on your
            location.
          </li>
        </ul>
      </section>

      <section>
        <h2>2. Shipping Charges</h2>
        <ul>
          <li>Orders of ₹500 or more ship free.</li>
          <li>Orders below ₹500 carry a shipping charge of ₹50.</li>
        </ul>
      </section>

      <section>
        <h2>3. Where We Deliver</h2>
        <p>
          We ship only to locations and PIN codes served by our couriers.
        </p>
      </section>

      <section>
        <h2>4. Delays</h2>
        <p>
          Delivery times are estimates, not guarantees. We are not liable
          for delays caused by couriers, weather, strikes, holidays or
          events outside our control.
        </p>
      </section>

      <section>
        <h2>5. Failed Deliveries</h2>
        <p>
          Please provide a correct, complete address and a reachable phone
          number. If delivery fails because of incorrect details or nobody
          being available, the order may be returned to us. Re-delivery
          charges may apply.
        </p>
      </section>

      <section>
        <h2>6. When Your Parcel Arrives</h2>
        <p>
          Please check the parcel on receipt. For claim steps and deadlines,
          see our <Link to="/returns">Returns &amp; Refunds Policy</Link>.
        </p>
      </section>
    </LegalPage>
  );
}