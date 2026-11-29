
import { useState, useEffect } from "react";
import "./Marketplace.css";

import { auth, db } from "./firebase.js";
import { onAuthStateChanged } from "firebase/auth";

import {
  collection,
  addDoc,
  query,
  where,
  onSnapshot,
  serverTimestamp
} from "firebase/firestore";

function Marketplace() {
  const [currentUser, setCurrentUser] = useState(auth.currentUser);
  const [containers, setContainers] = useState([]);
  const [bookingRequests, setBookingRequests] = useState([]);

  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState("");
  const [error, setError] = useState("");

  // Listen for authentication changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });

    return () => unsubscribe();
  }, []);

  // Load available containers from Firestore
  useEffect(() => {
    if (!currentUser) {
      setContainers([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    const containerQuery = query(
      collection(db, "containers"),
      where("status", "==", "Available")
    );

    const unsubscribe = onSnapshot(
      containerQuery,
      (snapshot) => {
        const containerData = snapshot.docs.map((document) => ({
          id: document.id,
          ...document.data()
        }));

        setContainers(
          containerData.filter(
            (container) => Number(container.availableVolume) > 0
          )
        );

        setLoading(false);
      },
      (error) => {
        console.error("Marketplace loading error:", error);
        setError("Unable to load available containers.");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [currentUser]);

  // Load this exporter's existing booking requests
  useEffect(() => {
    if (!currentUser) {
      setBookingRequests([]);
      return;
    }

    const bookingQuery = query(
      collection(db, "bookingRequests"),
      where("exporterId", "==", currentUser.uid)
    );

    const unsubscribe = onSnapshot(
      bookingQuery,
      (snapshot) => {
        const requests = snapshot.docs.map((document) => ({
          id: document.id,
          ...document.data()
        }));

        setBookingRequests(requests);
      },
      (error) => {
        console.error("Booking loading error:", error);
      }
    );

    return () => unsubscribe();
  }, [currentUser]);

  // Find an existing non-rejected request for a container
  function getBookingStatus(containerId) {
    return bookingRequests.find(
      (request) =>
        request.containerId === containerId &&
        request.status !== "Rejected"
    );
  }

  // Send a booking request to Firestore
  async function handleBookingRequest(container) {
    if (!currentUser) {
      alert("Please login first!");
      return;
    }

    if (!container.providerId) {
      alert("This container does not have a provider assigned.");
      return;
    }

    const existingRequest = getBookingStatus(container.id);

    if (existingRequest) {
      alert("You have already requested this container!");
      return;
    }

    try {
      setBookingLoading(container.id);

      await addDoc(collection(db, "bookingRequests"), {
        containerId: container.id,
        providerId: container.providerId,
        exporterId: currentUser.uid,

        origin: container.origin,
        destination: container.destination,
        departureDate: container.departureDate,

        volume: Number(container.availableVolume),
        weight: Number(container.availableWeight),
        price: Number(container.price),

        status: "Pending",
        createdAt: serverTimestamp()
      });

      alert("Booking request sent successfully!");
    } catch (error) {
      console.error("Booking request error:", error);
      alert("Failed to send booking request: " + error.message);
    } finally {
      setBookingLoading("");
    }
  }

  // Filter available containers
  const filteredContainers = containers.filter((container) => {
    const matchesOrigin = container.origin
      ?.toLowerCase()
      .includes(origin.trim().toLowerCase());

    const matchesDestination = container.destination
      ?.toLowerCase()
      .includes(destination.trim().toLowerCase());

    const matchesPrice =
      maxPrice === "" || Number(container.price) <= Number(maxPrice);

    return matchesOrigin && matchesDestination && matchesPrice;
  });

  return (
    <div className="marketplace-page">
      <main className="marketplace-container">
        <section className="marketplace-heading">
          <h1>Find Shared Cargo Space</h1>
          <p>
            Discover available container space and connect with logistics
            providers.
          </p>
        </section>

        {!currentUser && (
          <p>Please login as an exporter to view and request cargo space.</p>
        )}

        <section className="marketplace-search">
          <h2>Search Available Space</h2>

          <div className="search-grid">
            <div>
              <label htmlFor="marketplace-origin">Origin</label>
              <input
                id="marketplace-origin"
                value={origin}
                onChange={(event) => setOrigin(event.target.value)}
                placeholder="Enter origin city"
              />
            </div>

            <div>
              <label htmlFor="marketplace-destination">Destination</label>
              <input
                id="marketplace-destination"
                value={destination}
                onChange={(event) => setDestination(event.target.value)}
                placeholder="Enter destination city"
              />
            </div>

            <div>
              <label htmlFor="marketplace-price">Maximum Price (₹)</label>
              <input
                id="marketplace-price"
                type="number"
                min="0"
                value={maxPrice}
                onChange={(event) => setMaxPrice(event.target.value)}
                placeholder="Enter budget"
              />
            </div>
          </div>
        </section>

        <section className="marketplace-listings">
          <h2>Available Container Listings</h2>

          {loading && <p>Loading available containers...</p>}

          {error && <p className="marketplace-error">{error}</p>}

          {!loading &&
            !error &&
            currentUser &&
            filteredContainers.length === 0 && (
              <p className="no-results">
                No matching cargo listings found. Try changing your search.
              </p>
            )}

          <div className="marketplace-list">
            {filteredContainers.map((container) => {
              const existingRequest = getBookingStatus(container.id);

              return (
                <div className="listing-card" key={container.id}>
                  <h3>
                    {container.origin} → {container.destination}
                  </h3>

                  <p>
                    <strong>Departure Date:</strong>{" "}
                    {container.departureDate || "Not specified"}
                  </p>

                  <p>
                    <strong>Total Capacity:</strong>{" "}
                    {container.totalCapacity} CBM
                  </p>

                  <p>
                    <strong>Available Volume:</strong>{" "}
                    {container.availableVolume} CBM
                  </p>

                  <p>
                    <strong>Available Weight:</strong>{" "}
                    {container.availableWeight} KG
                  </p>

                  <p>
                    <strong>Estimated Price:</strong>{" "}
                    ₹{Number(container.price).toLocaleString("en-IN")}
                  </p>

                  <p>
                    <strong>Restrictions:</strong>{" "}
                    {container.restrictions || "None"}
                  </p>

                  {existingRequest ? (
                    <p className="booking-status">
                      Booking Status: {existingRequest.status}
                    </p>
                  ) : (
                    <button
                      type="button"
                      className="marketplace-button"
                      disabled={
                        !currentUser || bookingLoading === container.id
                      }
                      onClick={() => handleBookingRequest(container)}
                    >
                      {bookingLoading === container.id
                        ? "Sending..."
                        : "Request Booking"}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}

export default Marketplace;
