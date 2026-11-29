

import { useState } from "react";
import { useShipments } from "./ShipmentContext";
import { useState, useEffect } from "react";
import { useShipments } from "./ShipmentContext.jsx";
import { useBookings } from "./BookingContext.jsx";

import ShipmentForm from "./ShipmentForm.jsx";
import Marketplace from "./Marketplace.jsx";
import "./Dashboard.css";


function ExporterDashboard({ onLogout }) {
  const { shipments } = useShipments();

  const [showShipmentForm, setShowShipmentForm] = useState(false);
  const [selectedShipment, setSelectedShipment] = useState(null);

return (

import { auth, db } from "./firebase.js";
import { onAuthStateChanged } from "firebase/auth";
import AICargoAssistant from "./AICargoAssistant.jsx";
import {
  collection,
  addDoc,
  query,
  where,
  onSnapshot,
  serverTimestamp,
  updateDoc,
  deleteDoc,
  doc
} from "firebase/firestore";


function ExporterDashboard({ onNavigate }) {
  const { shipments, addShipment, deleteShipment } = useShipments();


  const {
    bookings,
    updatePaymentStatus,
    feedbackMessages,
    sendFeedback,
  } = useBookings();

  const [showShipmentForm, setShowShipmentForm] = useState(false);


  
const [containers, setContainers] = useState([]);
const [bookingRequests, setBookingRequests] = useState([]);
const [showContainers, setShowContainers] = useState(false);
  

  const [currentUser, setCurrentUser] = useState( auth.currentUser || null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

const [showAIChat, setShowAIChat] = useState(false);

  // Get logged-in exporter
  useEffect(() => {

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
    setCurrentUser(firebaseUser);
      if (!activeUser) {
        setShipments([]);
        setLoading(false);
      }

    });

    return () => unsubscribe();

  }, []);

  
  const [reminderBooking, setReminderBooking] = useState(null);
  const [feedbackDrafts, setFeedbackDrafts] = useState({});


  
 
// Load booking requests for logged-in exporter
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
      console.error("Exporter booking error:", error);
    }
  );

  return () => unsubscribe();

}, [currentUser]);


  // Submit shipment
  function handleShipmentSubmit(newShipment) {
    const shipmentWithDetails = {
      ...newShipment,
      id: Date.now(),
      status: "Pending",
    };

    addShipment(shipmentWithDetails);
    setShowShipmentForm(false);
  }

  // Submit a booking request
  async function handleBookingRequest(container) {
    if (!currentUser) {
      alert("Please login first!");
      return;
    }

    const alreadyRequested = bookingRequests.some(
      (request) =>
        request.containerId === container.id &&
        request.status !== "Rejected"
    );

    if (alreadyRequested) {
      alert("You have already requested this container!");
      return;
    }

    try {
      await addDoc(collection(db, "bookingRequests"), {
        containerId: container.id,
        providerId: container.providerId,
        exporterId: currentUser.uid,
        origin: container.origin,
        destination: container.destination,
        departureDate: container.departureDate,
        volume: container.availableVolume,
        weight: container.availableWeight,
        price: container.price,
        status: "Pending",
        createdAt: serverTimestamp(),
      });

      alert("Booking request sent successfully!");
    } catch (error) {
      console.error("Booking request error:", error);
      alert("Failed to send booking request: " + error.message);
    }
  }

  // Update an existing shipment
  function handleUpdateShipment(updatedShipment) {
    if (!selectedShipment) return;

    const updatedData = {
      ...updatedShipment,
      id: selectedShipment.id,
      status: selectedShipment.status || "Pending",
    };

    deleteShipment(selectedShipment.id);
    addShipment(updatedData);

    setSelectedShipment(null);
    setShowEditForm(false);

    alert("Shipment updated successfully!");
  }

  // Delete a shipment
  function handleDeleteShipment(shipmentId) {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this shipment?"
    );

    if (!confirmDelete) return;

    deleteShipment(shipmentId);
    setSelectedShipment(null);
    setShowEditForm(false);

    alert("Shipment deleted successfully!");
  }



  // Send feedback to a logistics provider.
  function handleSendFeedback(bookingId) {
    const message = feedbackDrafts[bookingId] || "";

    if (!message.trim()) return;

    sendFeedback(
      bookingId,
      "Exporter",
      "Provider",
      message
    );

    setFeedbackDrafts((previous) => ({
      ...previous,
      [bookingId]: "",
    }));
  }

  const acceptedBookings = bookings.filter(
    (booking) =>
      booking.bookingStatus === "Accepted" ||
      booking.bookingStatus === "Shipped"
  );

  const pendingBookings = bookings.filter(
    (booking) => booking.bookingStatus === "Pending"
  );


  return (

    <div className="dashboard">

      {/* Navigation */}
      <nav className="dashboard-nav">
        <h2>CargoShare AI</h2>
        <span>Exporter Dashboard</span>

        <button type="button" onClick={onLogout}>
          Logout
        </button>
      </nav>

      <div className="dashboard-content">

        {/* Welcome */}
        <div className="dashboard-welcome">
          <h1>Welcome, Exporter!</h1>
          <p>
            Manage your shipments and discover affordable cargo space.
          </p>
        </div>


        {/* Dashboard Statistics */}

        {/* Statistics */}
 
        <div className="dashboard-stats">

          <div className="dashboard-card">
            <h3>My Shipments</h3>
            <h2>{shipments.length}</h2>
            <p>Total shipments</p>
          </div>

          <div className="dashboard-card">
            <h3>Booking Requests</h3>
            <h2>0</h2>
            <p>Pending requests</p>
          </div>

          <div className="dashboard-card">
            <h3>Potential Savings</h3>
            <h2>₹0</h2>
            <p>Estimated savings</p>
          </div>

        </div>

        {/* Dashboard Actions */}
        <div className="dashboard-actions">

          <div className="action-card">
            <h2>Find Cargo Space</h2>
            <p>
              Search for available container space matching
              your shipping route and cargo requirements.
            </p>

            <button
              type="button"
              onClick={() => setShowShipmentForm(true)}
            >
              Find Cargo Space
            </button>
          </div>

          <div className="action-card">
            <h2>Add a Shipment</h2>
            <p>
              Enter your cargo details to find suitable
              shipping opportunities.
            </p>

            <button
              type="button"
              onClick={() => setShowShipmentForm(true)}
            >
              Add Shipment
            </button>
          </div>

          <div className="action-card">
            <h2>AI Cargo Assistant</h2>
            <p>
              Describe your cargo in simple language and
              let AI help organise your shipment details.
            </p>


            <button type="button">
              Try AI Assistant
            </button>

          <div className="action-card">

  <h2>AI Cargo Assistant</h2>

  <p>
    Get intelligent assistance with cargo,
    shipping routes and logistics.
  </p>

  <button
    type="button"
    onClick={() => setShowAIAssistant(true)}
  >
    AI Cargo Description
  </button>

  <button
    type="button"
    onClick={() => setShowAIChat(true)}
  >
    Chat with AI
  </button>

</div>
    </div>
</div>        

{/* Available Container Listings */}
{showContainers && (
  <div className="recent-activity">

    <h2>Available Container Space</h2>

    <button
      type="button"
      onClick={() => setShowContainers(false)}
    >
      Close
    </button>

    {containers.length === 0 ? (
      <p>No container listings available right now.</p>
    ) : (
      <div className="shipment-list">

        {containers.map((container) => (
          <div className="shipment-card" key={container.id}>

            <h3>
              {container.origin} → {container.destination}
            </h3>

            <p>
              <strong>Departure Date:</strong>{" "}
              {container.departureDate}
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
              <strong>Price:</strong> ₹{container.price}
            </p>

            <p>
              <strong>Restrictions:</strong>{" "}
              {container.restrictions || "None"}
            </p>

            <button
              type="button"
              onClick={() => handleBookingRequest(container)}
              >
              Request Booking
            </button>

<button
  type="button"
  onClick={() => setShowAIAssistant(true)}
>
  AI Assistant
</button>

          </div>


        </div>

  </div>
)}

          </div>
      


        {/* Recent Shipments */}

        <div className="recent-activity">

          <h2>My Shipments</h2>

        <section className="recent-activity">
          <h2>Recent Shipments</h2>


          {shipments.length === 0 ? (
            <div>
              <p>You don't have any shipments yet.</p>
              <p>Your shipment activity will appear here.</p>
            </div>

          ) : (

            <div className="shipment-list">


              {shipments.map((shipment, index) => (

                <div className="shipment-card" key={shipment.id}>

                  <p className="shipment-reference">
                    Shipment ID: CS-{shipment.id}

              {shipments.map((shipment, index) => (
                <div className="shipment-card" key={shipment.id || index}>
                  <p className="shipment-reference">
                    Shipment ID: {shipment.id || `CS-${1001 + index}`}

                  </p>

                  <h3>
                    {shipment.origin} → {shipment.destination}
                  </h3>

                  <p>
                    <strong>Shipping Date:</strong>{" "}
                    {shipment.shippingDate}
                  </p>

                  <p>
                    <strong>Cargo Type:</strong>{" "}
                    {shipment.cargoType}
                  </p>

                  <p>
                    <strong>Description:</strong>{" "}
                    {shipment.description}
                  </p>

                  <p>
                    <strong>Volume:</strong>{" "}
                    {shipment.volume} CBM
                  </p>

                  <p>
                    <strong>Weight:</strong>{" "}
                    {shipment.weight} KG
                  </p>

                  <p>
                    <strong>Special Requirements:</strong>{" "}

                    {shipment.specialRequirements || "None"}

                    {shipment.specialRequirements ||
                      shipment.specialHandling || "None"}

                  </p>

                  <span className="shipment-status">
                    {shipment.status || "Submitted"}
                  </span>


                  <button
                    type="button"
                    onClick={() => setSelectedShipment(shipment)}
                    style={{
                      backgroundColor: "#087c76",
                      color: "#ffffff",
                      border: "none",
                      padding: "10px 18px",
                      borderRadius: "8px",
                      fontWeight: "bold",
                      cursor: "pointer",
                      marginTop: "12px"
                    }}
                  >
                    View Details
                  </button>

                </div>

                  <div className="shipment-actions">
                    <button
                      type="button"
                      onClick={() => setSelectedShipment(shipment)}
                    >
                      View Details
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedShipment(shipment);
                        setShowEditForm(true);
                      }}
                    >
                      Edit Shipment
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteShipment(shipment.id)}
                    >
                      Delete Shipment
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* My Booking Requests */}
        <section className="recent-activity">
          <h2>My Booking Requests</h2>

          {bookingRequests.length === 0 ? (
            <p>You have not made any booking requests yet.</p>
          ) : (
            <div className="shipment-list">
              {bookingRequests.map((request) => (
                <div className="shipment-card" key={request.id}>
                  <h3>
                    {request.origin} → {request.destination}
                  </h3>

                  <p>
                    <strong>Booking ID:</strong> {request.id}
                  </p>

                  <p>
                    <strong>Booking Status:</strong>{" "}
                    <span className="shipment-status">
                      {request.status === "Accepted"
                        ? "Booking Accepted ✅"
                        : request.status === "Rejected"
                        ? "Booking Rejected ❌"
                        : "Waiting for Provider ⏳"}
                    </span>
                  </p>

                  <p>
                    <strong>Departure Date:</strong>{" "}
                    {request.departureDate || "Not specified"}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>


        {/* Booking Feedback */}
        <section className="dashboard-card">
          <h2>Booking Feedback</h2>


              ))}

            </div>


          )}

        </div>

        {/* Shipment Form */}
        {showShipmentForm && (
          <ShipmentForm
            onCancel={() => setShowShipmentForm(false)}
          />
        )}

        {/* Marketplace */}
        <section>
          <Marketplace />
        </section>

                  <button
                    type="button"
                    disabled={
                      !(feedbackDrafts[booking.id] || "").trim()
                    }
                    onClick={() => handleSendFeedback(booking.id)}
                  >
                    Send Feedback
                  </button>

                  <h4>Messages from Provider</h4>

                  {feedbackMessages
                    .filter(
                      (message) =>
                        message.bookingId === booking.id &&
                        message.receiver === "Exporter"
                    )
                    .map((message) => (
                      <p key={message.id}>
                        <strong>Provider:</strong>{" "}
                        {message.message}
                        <br />
                        <small>{message.date}</small>
                      </p>
                    ))}
                </div>
            
            ))
          )}
        </section>
        
      


      </div>

      {/* Shipment Details Modal */}
      {selectedShipment && (

        <div className="shipment-modal-overlay">

          <div className="shipment-modal">

            <h2>Shipment Details</h2>

            <p>
              <strong>Origin:</strong>{" "}
              {selectedShipment.origin}
            </p>

            <p>
              <strong>Destination:</strong>{" "}
              {selectedShipment.destination}
            </p>

            <p>
              <strong>Cargo Type:</strong>{" "}
              {selectedShipment.cargoType}
            </p>

            <p>
              <strong>Description:</strong>{" "}
              {selectedShipment.description}
            </p>

            <p>
              <strong>Volume:</strong>{" "}
              {selectedShipment.volume} CBM
            </p>

            <p>
              <strong>Weight:</strong>{" "}
              {selectedShipment.weight} KG
            </p>

            <p>
              <strong>Shipping Date:</strong>{" "}
              {selectedShipment.shippingDate}
            </p>

            <p>
              <strong>Special Requirements:</strong>{" "}
              {selectedShipment.specialRequirements || "None"}
            </p>


            <button
              type="button"
              onClick={() => setSelectedShipment(null)}
            >
              Close
            </button>
           
<button
  type="button"
  onClick={() => handleDeleteShipment(selectedShipment.id)}
  style={{
    backgroundColor: "#dc3545",
    color: "white",
    padding: "10px 18px",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    marginRight: "10px"
  }}
>
  Delete Shipment
</button>

<button
  type="button"
  onClick={() => setSelectedShipment(null)}
>
  Close
</button>
 </div>
 </div>
      )}

      {/* Edit Shipment */}
      {showEditForm && selectedShipment && (
        <ShipmentForm
          initialData={selectedShipment}
          submitLabel="Update Shipment"
          onSubmit={handleUpdateShipment}
          onCancel={() => setShowEditForm(false)}
        />
      )}

      {/* AI Cargo Assistant */}
      {showAIAssistant && (
        <div className="shipment-modal-overlay">
          <div className="shipment-modal">
            <h2>AI Cargo Assistant</h2>

            <p>
              Describe your cargo in simple language. The assistant
              will help organise your shipment details.
            </p>



          </div>

        </div>


      )}

    </div>
  );
}


      )}
     {showAIChat && (
  <AICargoAssistant
    onClose={() => setShowAIChat(false)}
  />
)} 
</div>
  );
}

export default ExporterDashboard;
