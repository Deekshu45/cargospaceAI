



import { useState } from "react";
import { useShipments } from "./ShipmentContext";
import "./ShipmentForm.css";

function ShipmentForm({ onCancel }) {
  const { addShipment } = useShipments();

  const [shipment, setShipment] = useState({
    origin: "",
    destination: "",
    shippingDate: "",
    cargoType: "",
    description: "",
    volume: "",
    weight: "",
    specialRequirements: ""
  });


import { useState, useEffect } from "react";
import "./ShipmentForm.css";

function ShipmentForm({
  onSubmit,
  onCancel,
  initialData = null,
  submitLabel = "Submit Shipment",
}) {

  const [formData, setFormData] = useState({
  origin: "",
  destination: "",
  shippingDate: "",
  cargoType: "",
  description: "",
  volume: "",
  weight: "",
  specialRequirements: "",
});
  
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (initialData) {
      setFormData({
        origin: initialData.origin || "",
        destination: initialData.destination || "",
        shippingDate: initialData.shippingDate || "",
        cargoType: initialData.cargoType || "",
        description:
          initialData.description ||
          initialData.cargoDescription ||
          "",
        volume: initialData.volume ?? "",
        weight: initialData.weight ?? "",
        specialRequirements:
          initialData.specialRequirements ||
          initialData.specialHandling ||
          "",
      });
    }
  }, [initialData]);


  



  
const [formData, setFormData] = useState({
  origin: initialData?.origin || "",
  destination: initialData?.destination || "",
  shippingDate: initialData?.shippingDate || "",
  cargoType: initialData?.cargoType || "",
  description:
    initialData?.description ||
    initialData?.cargoDescription || "",
  volume: initialData?.volume ?? "",
  weight: initialData?.weight ?? "",
  specialRequirements:
    initialData?.specialRequirements ||
    initialData?.specialHandling || "",
});



  const [message, setMessage] = useState("");


  function handleChange(event) {
    const { name, value } = event.target;

    setShipment((previous) => ({
      ...previous,
      [name]: value
    }));
  }

  
function handleSubmit(event) {
  event.preventDefault();

  console.log("Entered weight:", shipment.weight);
  console.log("Entered volume:", shipment.volume);

  const origin = shipment.origin.trim();
  const destination = shipment.destination.trim();

  if (!origin || !destination) {
    setMessage("Please enter both origin and destination.");
    return;
  }


  if (origin.toLowerCase() === destination.toLowerCase()) {
    setMessage("Invalid route! Origin and destination cannot be the same.");
    return;
  }
   if (Number(shipment.weight) <= 0 || Number(shipment.volume) <= 0) {
    setMessage("Weight and volume must be greater than zero.");
    return;
  }

  addShipment({
    ...shipment,
    origin,
    destination,
    status: "Submitted"
  });

  setMessage(" Shipment submitted successfully!.");

    setShipment({
      origin: "",
      destination: "",
      shippingDate: "",
      cargoType: "",
      description: "",
      volume: "",
      weight: "",
      specialRequirements: ""
    });

async function handleSubmit(event) {
  event.preventDefault();

  if (
    !formData.origin.trim() ||
    !formData.destination.trim() ||
    !formData.shippingDate ||
    !formData.cargoType ||
    !formData.volume ||
    !formData.weight
  ) {
    setMessage("Please complete all required fields.");
    return;
  }

  if (
    Number(formData.volume) <= 0 ||
    Number(formData.weight) <= 0
  ) {
    setMessage("Volume and weight must be greater than zero.");
    return;
  }


  
  async function handleSubmit(event) {
  event.preventDefault();
  setMessage("");

  // 1. Validate required fields first
  if (
    !formData.origin.trim() ||
    !formData.destination.trim() ||
    !formData.shippingDate ||
    !formData.cargoType ||
    !formData.volume ||
    !formData.weight
  ) {
    setMessage("Please complete all required fields.");
    return;
  }

  // 2. Validate numeric fields
  if (
    Number(formData.volume) <= 0 ||
    Number(formData.weight) <= 0
  ) {
    setMessage("Volume and weight must be greater than zero.");
    return;
  }

  // 3. Submit once

  try {
    await onSubmit({
      ...formData,
      volume: Number(formData.volume),
      weight: Number(formData.weight),
    });

    setMessage("Shipment submitted successfully!");
  } catch (error) {
    console.error("Shipment form error:", error);
    setMessage("Failed to submit shipment.");

  }
}


  }
}



return(
    <div className="shipment-overlay">
      <div className="shipment-form">

        <h2>Enter Your Shipment Details</h2>
        <p>Tell us what you need to ship.</p>

        <form onSubmit={handleSubmit}>

          <label>Origin</label>
          <input
            name="origin"
            value={shipment.origin}
            onChange={handleChange}
            placeholder="e.g. Mumbai"
            required
          />

          <label>Destination</label>
          <input
            name="destination"
            value={shipment.destination}
            onChange={handleChange}
            placeholder="e.g. Singapore"
            required
          />

          <label>Preferred Shipping Date</label>
          <input
            type="date"
            name="shippingDate"
            value={shipment.shippingDate}
            onChange={handleChange}
            required
          />

          <label>Cargo Type</label>
          <select
            name="cargoType"
            value={shipment.cargoType}
            onChange={handleChange}
            required
          >
            <option value="">Select cargo type</option>
            <option value="Electronics">Electronics</option>
            <option value="Textiles">Textiles</option>
            <option value="Food Products">Food Products</option>
            <option value="Machinery">Machinery</option>
            <option value="Other">Other</option>
          </select>

          <label>Cargo Description</label>
          <textarea
            name="description"
            value={shipment.description}
            onChange={handleChange}
            placeholder="Describe your cargo..."
            required
          />

          <label>Volume (CBM)</label>
          <input
            type="number"
            min="0.01"
            step="0.01"
            name="volume"
            value={shipment.volume}
            onChange={handleChange}
            placeholder="e.g. 5"
            required
          />

          <label>Weight (KG)</label>
          <input
            type="number"
            min="0.01"
            step="0.01"
            name="weight"
            value={shipment.weight}
            onChange={handleChange}
            placeholder="e.g. 500"
            required
          />
<label>Special Handling Requirements</label>


<textarea
  name="specialRequirements"
  value={formData.specialRequirements}
  onChange={handleChange}
  placeholder="e.g. Fragile, refrigerated, or none"
  rows={3}
/>

          <label>Special Handling Requirements</label>
          <textarea
            name="specialRequirements"
            value={shipment.specialRequirements}
            onChange={handleChange}
            placeholder="e.g. Fragile, refrigerated, or none"

          />
         { message && (
  <p style={{
    color: message.includes("successfully") ? "green" : "red",
    fontWeight: "bold"
  }}>
    {message}
  </p>
)}
          
    <div className="shipment-buttons">

            rows={3}
          


{message && <p>{message}</p>}

<div className="shipment-buttons"></div>
 
          <div className="shipment-buttons">


            <button type="submit">
              Submit Shipment
            </button>

            <button type="button" onClick={onCancel}>
              Cancel
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}



export default ShipmentForm;
  export default ShipmentForm;
