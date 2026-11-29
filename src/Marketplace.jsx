
import { useShipments } from "./ShipmentContext";
import { useState } from "react";
import "./Marketplace.css";


function isCargoAllowed(cargoType, restrictions) {
  const cargo = String(cargoType || "").trim().toLowerCase();
  const rule = String(restrictions || "").trim().toLowerCase();

  const cargoKeyword = cargo.replace(/s$/, "");

  if (
    !rule ||
    rule.includes("no restrictions") ||
    rule.includes("all cargo")
  ) {
    return true;
  }

  if (
    rule.startsWith("no ") ||
    rule.includes("not allowed") ||
    rule.includes("prohibited")
  ) {
    return !rule.includes(cargoKeyword);
  }

  if (rule.includes("allowed") || rule.includes("only")) {
    return rule.includes(cargoKeyword);
  }

  return true;
}

function getUnsuitableReasons(shipment, container) {
  const reasons = [];

  const shipmentOrigin = String(shipment.origin || "").trim().toLowerCase();
  const shipmentDestination = String(shipment.destination || "").trim().toLowerCase();

  const containerOrigin = String(container.origin || "").trim().toLowerCase();
  const containerDestination = String(container.destination || "").trim().toLowerCase();

  if (
    shipmentOrigin !== containerOrigin ||
    shipmentDestination !== containerDestination
  ) {
    reasons.push("Route mismatch");
  }

  if (!isCargoAllowed(shipment.cargoType, container.restrictions)) {
    reasons.push(`${shipment.cargoType} cargo is not allowed`);
  }

  if (Number(shipment.weight) > Number(container.availableWeight)) {
    reasons.push(
      `Insufficient weight: Required ${shipment.weight} KG, Available ${container.availableWeight} KG`
    );
  }

  if (Number(shipment.volume) > Number(container.availableVolume)) {
    reasons.push(
      `Insufficient volume: Required ${shipment.volume} CBM, Available ${container.availableVolume} CBM`
    );
  }

  return reasons;
}


function Marketplace() {
  const { shipments, containers } = useShipments();
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [requiredWeight, setRequiredWeight] = useState("");
  const [requiredVolume, setRequiredVolume] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [selectedListing, setSelectedListing] = useState(null);
  const [selectedShipmentId, setSelectedShipmentId] = useState("");
  const [message, setMessage] = useState("");
  const [bookingRequests, setBookingRequests] = useState([]); 
  
const selectedShipment = shipments.find(
  (shipment) => String(shipment.id) === String(selectedShipmentId)
);

const isCargoAllowedForSelected =
  selectedShipment && selectedListing
    ? isCargoAllowed(
        selectedShipment.cargoType,
        selectedListing.restrictions
      )
    : true;

const isVolumeMatched =
  selectedShipment && selectedListing
    ? Number(selectedShipment.volume) <=
      Number(selectedListing.availableVolume)
    : false;

const isWeightMatched =
  selectedShipment && selectedListing
    ? Number(selectedShipment.weight) <=
      Number(selectedListing.availableWeight)
    : false;

const isRouteMatched =
  selectedShipment &&
  selectedListing &&
  String(selectedShipment.origin).trim().toLowerCase() ===
    String(selectedListing.origin).trim().toLowerCase() &&
  String(selectedShipment.destination).trim().toLowerCase() ===
    String(selectedListing.destination).trim().toLowerCase();

const filteredListings = containers
  .filter((item) => {
    if (!selectedShipment) return false;

    const matchesOrigin = String(item.origin || "")
      .toLowerCase()
      .includes(origin.toLowerCase());

    const matchesDestination = String(item.destination || "")
      .toLowerCase()
      .includes(destination.toLowerCase());

    const matchesPrice =
      !maxPrice || Number(item.price) <= Number(maxPrice);

    const matchesWeight =
      !requiredWeight ||
      Number(item.availableWeight) >= Number(requiredWeight);

    const matchesVolume =
      !requiredVolume ||
      Number(item.availableVolume) >= Number(requiredVolume);

    const reasons = getUnsuitableReasons(selectedShipment, item);

    return (
      matchesOrigin &&
      matchesDestination &&
      matchesPrice &&
      matchesWeight &&
      matchesVolume &&
      reasons.length === 0
    );
  })
  .sort((a, b) => {
    if (Number(a.price) !== Number(b.price)) {
      return Number(a.price) - Number(b.price);
    }

    const shipmentWeight = Number(selectedShipment?.weight || 0);
    const shipmentVolume = Number(selectedShipment?.volume || 0);

    const extraCapacityA =
      Number(a.availableWeight) - shipmentWeight +
      Number(a.availableVolume) - shipmentVolume;

    const extraCapacityB =
      Number(b.availableWeight) - shipmentWeight +
      Number(b.availableVolume) - shipmentVolume;

    return extraCapacityA - extraCapacityB;
  });

const unsuitableListings = selectedShipment
  ? containers.filter((item) => {
      return getUnsuitableReasons(selectedShipment, item).length > 0;
    })
  : [];



  return (
    <div className="marketplace-page">
      <header className="marketplace-header">
        <h1>CargoShare AI</h1>
        <span>Explore Cargo Space</span>
      </header>

      <main className="marketplace-container">
        <section className="marketplace-heading">
          <h1>Find Shared Cargo Space</h1>
          <p>
            Discover available container space and make
            your shipping more affordable.
          </p>
        </section>

        <section className="marketplace-search">
          <h2>Search Available Space</h2>

          <div className="search-grid">
            <div>
              <label>Origin</label>
              <input
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                placeholder="Enter origin city"
              />
            </div>

            <div>
              <label>Destination</label>
              <input
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="Enter destination"
              />
            </div>

            <div>
              <label>Maximum Price (₹)</label>
              <input
                type="number"
                min="0"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="Enter budget"
              />
            </div>
            <div>
  <label>Required Weight (KG)</label>
  <input
    type="number"
    min="0"
    value={requiredWeight}
    onChange={(e) => setRequiredWeight(e.target.value)}
    placeholder="Enter required weight"
  />
</div>

<div>
  <label>Required Volume (CBM)</label>
  <input
    type="number"
    min="0"
    value={requiredVolume}
    onChange={(e) => setRequiredVolume(e.target.value)}
    placeholder="Enter required volume"
  />
</div>
          </div>
        </section>
        
<section className="marketplace-listings">
  <h2>Available Shipments</h2>

  {shipments.length === 0 ? (
    <p>No shipments available yet.</p>
  ) : (
    shipments.map((item) => (
      <div className="listing-card" key={item.id}>
        <p className="shipment-reference">
  Shipment ID: CS-{item.id}
</p>
        <h3>
          {item.origin} → {item.destination}
        </h3>

        <p>Cargo Type: {item.cargoType}</p>
        <p>Departure: {item.shippingDate}</p>
        <p>Weight: {item.weight} kg</p>
        <p>Volume: {item.volume} CBM</p>

        <span>{item.status}</span>
      </div>
    ))
  )}
</section>


{/* SELECT SHIPMENT FIRST */}
<div className="shipment-selection">
  <h2>Select Your Shipment First</h2>

  <select
    value={selectedShipmentId}
    onChange={(e) => {
      setSelectedShipmentId(e.target.value);
      setSelectedListing(null);
      setMessage("");
    }}
  >
    <option value="">Select shipment</option>

    {shipments.map((shipment) => (
      <option key={shipment.id} value={shipment.id}>
        {shipment.origin} → {shipment.destination}(CS-{shipment.id})
      </option>
    ))}
  </select>

  {!selectedShipmentId && (
    <p>Please select a shipment to find suitable containers.</p>
  )}
</div>


        <section className="marketplace-results">
          <h2>Available Containers</h2>

          <p>{filteredListings.length} listings found</p>

          <div className="listing-grid">
            {filteredListings.map((item,index) => (
              <div className="container-card" key={item.id}>
                <span className="available-label">Available</span>
                {index === 0 && (
  <span className="recommended-label">
    ⭐ Recommended
  </span>
)}

                <h3>
                  {item.origin} → {item.destination}
                </h3>

                <div className="container-info">
                  <p>Total Capacity: <strong>{item.totalCapacity} CBM</strong></p>
                  <p>Available Weight: <strong>{item.availableWeight} KG</strong></p>
                  <p>Available Volume: <strong>{item.availableVolume} CBM</strong></p>
      
                  <p>Departure: <strong>{item.departureDate}</strong></p>
                </div>

                <div className="container-price">
                  ₹{item.price.toLocaleString("en-IN")}
                </div>

                <button
                  className="marketplace-button"
                  onClick={() => {
                    setSelectedListing(item);
                    setMessage("");
                  }}
                >
                  View Details
                </button>
              </div>
            ))}
          </div>

          {filteredListings.length === 0 && (
            <p className="no-results">
              No matching cargo listings found.
              Try changing your search.
            </p>
          )}
          <section className="unsuitable-listings">
  <h2>Unsuitable Containers & Reasons</h2>

  <p>{unsuitableListings.length} unsuitable containers found</p>

  {unsuitableListings.map((item) => {
    const reasons = getUnsuitableReasons(
      selectedShipment,
      item
    );

    return (
      <div className="container-card" key={item.id}>
        <span className="available-label">
          Rejected
        </span>

        <h3>
          {item.origin} → {item.destination}
        </h3>

        <p>Available Weight: {item.availableWeight} KG</p>
        <p>Available Volume: {item.availableVolume} CBM</p>

        <h4>Why this container is unsuitable:</h4>

        {reasons.map((reason, index) => (
          <p key={index} style={{ color: "red" }}>
            ✗ {reason}
          </p>
        ))}
      </div>
    );
  })}

  {unsuitableListings.length === 0 && (
    <p>No unsuitable containers found.</p>
  )}
</section>
        </section>

        {selectedListing && (
          <div className="listing-details">
            <h2>Container Details</h2>
            <h3>Select Your Shipment</h3>

<select
  value={selectedShipmentId}
onChange={(e) => {
  setSelectedShipmentId(e.target.value);
setMessage("");

}}
>
  <option value="">Select shipment</option>

  {shipments.map((shipment) => (
    <option key={shipment.id} value={shipment.id}>
      {shipment.origin} → {shipment.destination}
    </option>
  ))}
  </select>
  {!selectedShipmentId && (
  <p>Please select a shipment to check its route.</p>
)}

{selectedShipment && (
  isRouteMatched ? (
    <p style={{ color: "green", fontWeight: "bold" }}>
      Route matched successfully! You can request cargo space.
    </p>
  ) : (
    <p style={{ color: "red", fontWeight: "bold" }}>
      Route mismatch! Your shipment route does not match this container.
    </p>
  )
)}
{selectedShipment && (
  isCargoAllowedForSelected ? (
    <p style={{ color: "green", fontWeight: "bold" }}>
      Cargo restriction matched! This cargo is allowed.
    </p>
  ) : (
    <p style={{ color: "red", fontWeight: "bold" }}>
      Cargo not allowed! This container has different cargo restrictions.
    </p>
  )
)}
 
            <p>
              Route: {selectedListing.origin} →
              {" "}{selectedListing.destination}
            </p>

            <p>Available capacity: {selectedListing.availableVolume} CBM</p>

            <p>Estimated price: ₹{selectedListing.price.toLocaleString("en-IN")}</p>

<h3>Why this container matches your shipment</h3>

{selectedShipment && (
  <div className="match-reasons">

    <p style={{ color: isRouteMatched ? "green" : "red" }}>
      {isRouteMatched ? "✓" : "✗"} Route: 
      {isRouteMatched
        ? " Shipment origin and destination match."
        : " Shipment route does not match."}
    </p>

    <p style={{ color: isCargoAllowedForSelected ? "green" : "red" }}>
      {isCargoAllowedForSelected ? "✓" : "✗"} Cargo:
      {isCargoAllowedForSelected
        ? ` ${selectedShipment.cargoType} is allowed.`
        : ` ${selectedShipment.cargoType} is not allowed.`}
    </p>
    <p style={{ color: isVolumeMatched ? "green" : "red" }}>
  {isVolumeMatched ? "✓" : "✗"} Volume:
  {isVolumeMatched
    ? " Sufficient available volume."
    : " Insufficient available volume."}
</p>


    <p>
      ✓ Required volume: {selectedShipment.volume} CBM
    </p>

    <p>
      ✓ Available volume: {selectedListing.availableVolume} CBM
    </p>
    <p style={{ color: isWeightMatched ? "green" : "red" }}>
  {isWeightMatched ? "✓" : "✗"} Weight:
  {isWeightMatched
    ? " Sufficient available weight."
    : " Insufficient available weight."}
</p>

<p>
  Required weight: {selectedShipment.weight} KG
</p>

<p>
  Available weight: {selectedListing.availableWeight} KG
</p>

  </div>
)}


           <button
  className="marketplace-button"
  onClick={() => {
    if (!selectedShipment) {
      setMessage("Please select a shipment first.");
      return;
    }

    if (!isRouteMatched) {
      setMessage("Cannot request cargo space. Shipment route does not match.");
      return;
    }
    if (!isCargoAllowedForSelected) {
  setMessage("Cannot request cargo space. Cargo type is not allowed.");
  return;
}
if (!isVolumeMatched) {
  setMessage("Cannot request cargo space. Insufficient available volume.");
  return;
}

if (!isWeightMatched) {
  setMessage("Cannot request cargo space. Insufficient available weight.");
  return;
}
 const newRequest = {
      id: Date.now(),
      origin: selectedListing.origin,
      destination: selectedListing.destination,
      cargoType: selectedShipment.cargoType,
volume: Number(selectedShipment.volume),
weight: Number(selectedShipment.weight),
      status: "Pending"
    };

    setBookingRequests((previous) => [
      ...previous,
      newRequest
    ]);

    setMessage("Route validated!Demo request submitted successfully. Status: Pending.");
  }}
>
  Request Cargo Space
</button> 

            {message && <p>{message}</p>}

            <button
              className="close-button"
              onClick={() => setSelectedListing(null)}
            >
              Close Details
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

export default Marketplace;
