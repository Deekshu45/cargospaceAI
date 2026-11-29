

import { useState } from "react";
import { useShipments } from "./ShipmentContext";
import ContainerForm from "./ContainerForm.jsx";
import "./ProviderDashboard.css";

function ProviderDashboard({ onLogout }) {
  const [showContainerForm, setShowContainerForm] = useState(false);
  const { containers, addContainer, deleteContainer } = useShipments();

  // Calculate total available volume

import { useState, useEffect } from "react";
import ContainerForm from "./ContainerForm.jsx";
import "./ProviderDashboard.css";

import { auth, db } from "./firebase.js";
import { onAuthStateChanged } from "firebase/auth";

import {
  collection,
  addDoc,
  query,
  where,
  onSnapshot,
  serverTimestamp,
  deleteDoc,
  doc,
  updateDoc
} from "firebase/firestore";

import { useBookings } from "./BookingContext.jsx";

function ProviderDashboard({ onLogout, user }) {
  const [activeTab, setActiveTab] = useState("Overview");

  const [showContainerForm, setShowContainerForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [selectedContainer, setSelectedContainer] = useState(null);

  const [containers, setContainers] = useState([]);
  const [bookingRequests, setBookingRequests] = useState([]);
  const [currentUser, setCurrentUser] = useState(auth.currentUser);

  const [loadingContainers, setLoadingContainers] = useState(true);
  const [loadingRequests, setLoadingRequests] = useState(true);

  const [feedbackDrafts, setFeedbackDrafts] = useState({});

  // Existing local demo payment and feedback data
  const {
    bookings,
    feedbackMessages,
    sendFeedback
  } = useBookings();

  const formatCurrency = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN")}`;

  // Listen for Firebase authentication changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setCurrentUser(firebaseUser);
    });

    return () => unsubscribe();
  }, []);

  // Load containers published by this provider
  useEffect(() => {
    if (!currentUser) {
      setContainers([]);
      setLoadingContainers(false);
      return;
    }

    setLoadingContainers(true);

    const containerQuery = query(
      collection(db, "containers"),
      where("providerId", "==", currentUser.uid)
    );

    const unsubscribe = onSnapshot(
      containerQuery,
      (snapshot) => {
        const containerList = snapshot.docs.map((document) => ({
          id: document.id,
          ...document.data()
        }));

        setContainers(containerList);
        setLoadingContainers(false);
      },
      (error) => {
        console.error("Error fetching containers:", error);
        setLoadingContainers(false);
      }
    );

    return () => unsubscribe();
  }, [currentUser]);

  // Load booking requests received by this provider
  useEffect(() => {
    if (!currentUser) {
      setBookingRequests([]);
      setLoadingRequests(false);
      return;
    }

    setLoadingRequests(true);

    const bookingQuery = query(
      collection(db, "bookingRequests"),
      where("providerId", "==", currentUser.uid)
    );

    const unsubscribe = onSnapshot(
      bookingQuery,
      (snapshot) => {
        const requests = snapshot.docs.map((document) => ({
          id: document.id,
          ...document.data()
        }));

        setBookingRequests(requests);
        setLoadingRequests(false);
      },
      (error) => {
        console.error("Booking requests error:", error);
        setLoadingRequests(false);
      }
    );

    return () => unsubscribe();
  }, [currentUser]);

  // Calculate dashboard values

  const totalAvailableVolume = containers.reduce(
    (total, container) =>
      total + Number(container.availableVolume || 0),
    0
  );


  // Calculate total available weight

  const totalAvailableWeight = containers.reduce(
    (total, container) =>
      total + Number(container.availableWeight || 0),
    0
  );


  // Publish a new container
  const handlePublish = (newContainer) => {
  addContainer(newContainer);
  setShowContainerForm(false);
};


  // Delete a container
  const handleDelete = (id) => {

  const pendingRequests = bookingRequests.filter(
    (request) => request.status === "Pending"
  ).length;

  // These payment figures come from the existing local demo context.
  const paidBookings = bookings.filter(
    (booking) => booking.paymentStatus === "Paid (Demo)"
  );

  const pendingPayments = bookings.filter(
    (booking) =>
      booking.bookingStatus === "Accepted" &&
      booking.paymentStatus !== "Paid (Demo)"
  );

  const totalEarnings = paidBookings.reduce(
    (total, booking) =>
      total + Number(booking.agreedPrice || 0),
    0
  );

  const totalPendingAmount = pendingPayments.reduce(
    (total, booking) =>
      total + Number(booking.agreedPrice || 0),
    0
  );

  // Publish a new container to Firestore
  async function handlePublishContainer(newContainer) {
    try {
      if (!currentUser) {
        alert("Please login first!");
        return;
      }

      const totalCapacity = Number(newContainer.totalCapacity);
      const availableVolume = Number(newContainer.availableVolume);
      const availableWeight = Number(newContainer.availableWeight);
      const price = Number(newContainer.price);

      if (
        totalCapacity <= 0 ||
        availableVolume <= 0 ||
        availableVolume > totalCapacity ||
        availableWeight <= 0 ||
        price < 0
      ) {
        alert("Please enter valid container capacity, volume, weight and price. Available volume cannot exceed total capacity.");
        return;
      }

      const containerData = {
        providerId: currentUser.uid,
        origin: newContainer.origin.trim(),
        destination: newContainer.destination.trim(),
        departureDate: newContainer.departureDate,
        totalCapacity,
        availableVolume,
        availableWeight,
        price,
        restrictions: newContainer.restrictions || "",
        status: "Available",
        createdAt: serverTimestamp()
      };

      await addDoc(collection(db, "containers"), containerData);

      alert("Container published successfully!");
      setShowContainerForm(false);
    } catch (error) {
      console.error("Container publish error:", error);
      alert("Failed to publish container: " + error.message);
    }
  }

  // Update an existing container
  async function handleUpdateContainer(updatedContainer) {
    try {
      if (!selectedContainer || !currentUser) {
        alert("Please select a container first!");
        return;
      }

      const totalCapacity = Number(updatedContainer.totalCapacity);
      const availableVolume = Number(updatedContainer.availableVolume);
      const availableWeight = Number(updatedContainer.availableWeight);
      const price = Number(updatedContainer.price);

      if (
        totalCapacity <= 0 ||
        availableVolume <= 0 ||
        availableVolume > totalCapacity ||
        availableWeight <= 0 ||
        price < 0
      ) {
        alert("Please enter valid container capacity, volume, weight and price. Available volume cannot exceed total capacity.");
        return;
      }

      await updateDoc(
        doc(db, "containers", selectedContainer.id),
        {
          origin: updatedContainer.origin.trim(),
          destination: updatedContainer.destination.trim(),
          departureDate: updatedContainer.departureDate,
          totalCapacity,
          availableVolume,
          availableWeight,
          price,
          restrictions: updatedContainer.restrictions || ""
        }
      );

      alert("Container updated successfully!");
      setShowEditForm(false);
      setSelectedContainer(null);
    } catch (error) {
      console.error("Container update error:", error);
      alert("Failed to update container: " + error.message);
    }
  }

  // Delete a container
  async function handleDeleteContainer(containerId) {

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this container listing?"
    );

    if (confirmDelete) {
      deleteContainer(id);
    }
  };

  // Scroll to published containers
  const handleViewContainers = () => {
    document
      .getElementById("published-containers")
      ?.scrollIntoView({ behavior: "smooth" });
  };

    if (!confirmDelete) return;

    try {
      await deleteDoc(doc(db, "containers", containerId));
      alert("Container deleted successfully!");
    } catch (error) {
      console.error("Container delete error:", error);
      alert("Failed to delete container: " + error.message);
    }
  }

  // Accept or reject a Firestore booking request
  async function handleBookingStatus(requestId, newStatus) {
    try {
      await updateDoc(
        doc(db, "bookingRequests", requestId),
        {
          status: newStatus,
          updatedAt: serverTimestamp()
        }
      );

      alert("Booking request " + newStatus.toLowerCase() + "!");
    } catch (error) {
      console.error("Booking update error:", error);
      alert("Failed to update booking: " + error.message);
    }
  }

  // Send a reply using the existing local demo feedback context
  function handleSendFeedback(bookingId) {
    const message = feedbackDrafts[bookingId] || "";

    if (!message.trim()) return;

    sendFeedback(
      bookingId,
      "Provider",
      "Exporter",
      message
    );

    setFeedbackDrafts((previous) => ({
      ...previous,
      [bookingId]: ""
    }));
  }

  const displayName =
    user?.displayName ||
    currentUser?.displayName ||
    "Logistics Provider";


  return (
    <div className="provider-dashboard">


      {/* Navigation */}
      <nav className="provider-navbar">
        <button type="button" onClick={onLogout}>
          Logout
        </button>

        <h2>CargoShare AI</h2>
        <span>Logistics Provider Dashboard</span>

      <nav className="provider-navbar">
        <h2>CargoShare AI</h2>

        <span>
          {displayName}
          {onLogout && (
            <button type="button" onClick={onLogout}>
              Logout
            </button>
          )}
        </span>

      </nav>

      <main className="provider-content">

        {/* Welcome Section */}
        <section className="provider-welcome">

          <h1>Welcome, Logistics Provider!</h1>


          <h1>Welcome, {displayName}!</h1>

          <p>
            Manage your container capacity, publish available
            cargo space and connect with exporters.
          </p>
        </section>


        {/* Statistics */}
        <section className="provider-stats">

          <div className="provider-stat-card">
            <h3>Total Containers</h3>
            <h2>{containers.length}</h2>
            <p>Published containers</p>
          </div>

          <div className="provider-stat-card">
            <h3>Available Capacity</h3>
            <h2>{totalAvailableVolume} CBM</h2>
            <p>{totalAvailableWeight} KG Available</p>
            <p>Space available to share</p>
          </div>

          <div className="provider-stat-card">
            <h3>Booking Requests</h3>
            <h2>0</h2>
            <p>Requests to review</p>
          </div>

        </section>

        {/* Provider Actions */}
        <section className="provider-actions">

          {/* Publish Container */}
          <div className="provider-action-card">
            <h2>Publish Container Space</h2>

            <p>
              List your unused container capacity and connect
              with exporters looking for cargo space.
            </p>

            <button
              type="button"
              onClick={() => setShowContainerForm(true)}
              style={{
                backgroundColor: "#B8794E",
                color: "#FFFFFF",
                border: "none",
                padding: "14px 24px",
                borderRadius: "8px",
                fontSize: "15px",
                fontWeight: "bold",
                cursor: "pointer"
              }}
            >
              Add Container Listing
            </button>
          </div>

          {/* Manage Containers */}
          <div className="provider-action-card">
            <h2>Manage Containers</h2>

            <p>
              View your published containers and update their
              available capacity.
            </p>

            <button
              type="button"
              onClick={handleViewContainers}
            >
              View My Containers
            </button>
          </div>

        </section>

        {/* Container Form */}
        {showContainerForm && (
          <ContainerForm
            onClose={() => setShowContainerForm(false)}
            onPublish={handlePublish}
          />
        )}

        {/* Published Containers */}
        <section
          className="provider-bookings"
          id="published-containers"
        >
          <h2>My Published Containers</h2>

          {containers.length === 0 ? (
            <p>No containers published yet.</p>
          ) : (
            containers.map((container) => (
              <div
                key={container.id}
                className="listing-card"
              >
                <h3>
                  {container.origin} → {container.destination}
                </h3>

                <span
                  style={{
                    backgroundColor: "#D1FAE5",
                    color: "#065F46",
                    padding: "6px 12px",
                    borderRadius: "20px",
                    fontSize: "12px",
                    fontWeight: "bold",
                    display: "inline-block",
                    marginBottom: "12px"
                  }}
                >
                  ● Available
                </span>

                <p>
                  Departure: {container.departureDate}
                </p>

                <p>
                  Total Capacity: {container.totalCapacity} CBM
                </p>

                <p>
                  Available Volume: {container.availableVolume} CBM
                </p>

                <p>
                  Available Weight: {container.availableWeight} KG
                </p>

                <p>
                  Estimated Price: ₹{container.price}
                </p>

                <p>
                  Restrictions: {container.restrictions || "None specified"}
                </p>

                <button
                  type="button"
                  onClick={() => handleDelete(container.id)}
                  style={{
                    backgroundColor: "#DC3545",
                    color: "white",
                    border: "none",
                    padding: "10px 18px",
                    borderRadius: "8px",
                    fontWeight: "bold",
                    cursor: "pointer",
                    marginTop: "12px"
                  }}
                >
                  Delete Listing
                </button>

              </div>
            ))
          )}
        </section>

        {/* Booking Requests */}
        <section className="provider-bookings">
          <h2>Booking Requests</h2>

          <p>You don't have any booking requests yet.</p>
          <p>New exporter requests will appear here.</p>
        </section>

        {/* Dashboard tabs */}
        <div className="provider-tabs">
          {[
            "Overview",
            "My Containers",
            "Booking Requests",
            "Earnings"
          ].map((tab) => (
            <button
              key={tab}
              type="button"
              className={
                activeTab === tab
                  ? "provider-tab active"
                  : "provider-tab"
              }
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* OVERVIEW */}
        {activeTab === "Overview" && (
          <>
            <section className="provider-stats">

              <div className="provider-stat-card">
                <h3>Total Containers</h3>
                <h2>{containers.length}</h2>
                <p>Published container listings</p>
              </div>

              <div className="provider-stat-card">
                <h3>Available Capacity</h3>
                <h2>{totalAvailableVolume} CBM</h2>
                <p>{totalAvailableWeight} KG available</p>
              </div>

              <div className="provider-stat-card">
                <h3>Booking Requests</h3>
                <h2>{pendingRequests}</h2>
                <p>Pending requests</p>
              </div>

            </section>

            <section className="provider-actions">

              <div className="provider-action-card">
                <h2>Publish Container Space</h2>
                <p>
                  List your unused container capacity and
                  connect with exporters.
                </p>

                <button
                  type="button"
                  className="add-container-listing-btn"
                  onClick={() => setShowContainerForm(true)}
                >
                  Add Container Listing
                </button>
              </div>

              <div className="provider-action-card">
                <h2>Manage Containers</h2>
                <p>
                  View your published containers and update
                  their available capacity.
                </p>

                <button
                  type="button"
                  onClick={() => setActiveTab("My Containers")}
                >
                  View My Containers
                </button>
              </div>

              <div className="provider-action-card">
                <h2>Booking Requests</h2>
                <p>
                  Review incoming booking requests and respond
                  to exporters.
                </p>

                <button
                  type="button"
                  onClick={() => setActiveTab("Booking Requests")}
                >
                  View Requests
                </button>
              </div>

              <div className="provider-action-card">
                <h2>View Earnings</h2>
                <p>
                  Review your existing demo payment and
                  transaction information.
                </p>

                <button
                  type="button"
                  onClick={() => setActiveTab("Earnings")}
                >
                  View Earnings
                </button>
              </div>

            </section>
          </>
        )}

        {/* MY CONTAINERS */}
        {activeTab === "My Containers" && (
          <section className="provider-bookings">
            <h2>My Published Containers</h2>

            <button
              type="button"
              className="add-container-listing-btn"
              onClick={() => setShowContainerForm(true)}
            >
              + Add Container Listing
            </button>

            {loadingContainers ? (
              <p>Loading your containers...</p>
            ) : containers.length === 0 ? (
              <p>No containers published yet.</p>
            ) : (
              containers.map((container) => (
                <div
                  key={container.id}
                  className="listing-card"
                >
                  <h3>
                    {container.origin} → {container.destination}
                  </h3>

                  <span className="container-status">
                    ● {container.status || "Available"}
                  </span>

                  <p>Departure: {container.departureDate}</p>
                  <p>Total Capacity: {container.totalCapacity} CBM</p>
                  <p>Available Volume: {container.availableVolume} CBM</p>
                  <p>Available Weight: {container.availableWeight} KG</p>
                  <p>Estimated Price: {formatCurrency(container.price)}</p>
                  <p>
                    Restrictions: {container.restrictions || "None specified"}
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedContainer(container);
                      setShowEditForm(true);
                    }}
                  >
                    Edit Listing
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteContainer(container.id)}
                  >
                    Delete Listing
                  </button>
                </div>
              ))
            )}
          </section>
        )}

        {/* FIRESTORE BOOKING REQUESTS */}
        {activeTab === "Booking Requests" && (
          <section className="provider-bookings">
            <h2>Booking Requests</h2>

            {loadingRequests ? (
              <p>Loading booking requests...</p>
            ) : bookingRequests.length === 0 ? (
              <p>You don't have any booking requests yet.</p>
            ) : (
              bookingRequests.map((request) => (
                <div
                  key={request.id}
                  className="listing-card"
                >
                  <h3>
                    {request.origin} → {request.destination}
                  </h3>

                  <p>Exporter ID: {request.exporterId}</p>
                  <p>Departure: {request.departureDate || "Not specified"}</p>
                  <p>Requested Volume: {request.volume} CBM</p>
                  <p>Requested Weight: {request.weight} KG</p>
                  <p>Agreed Price: {formatCurrency(request.price)}</p>

                  <p>
                    Booking Status: <strong>{request.status}</strong>
                  </p>

                  {request.status === "Pending" && (
                    <>
                      <button
                        type="button"
                        className="booking-accept-btn"
                        onClick={() =>
                          handleBookingStatus(request.id, "Accepted")
                        }
                      >
                        Accept
                      </button>

                      <button
                        type="button"
                        className="booking-reject-btn"
                        onClick={() =>
                          handleBookingStatus(request.id, "Rejected")
                        }
                      >
                        Reject
                      </button>
                    </>
                  )}
                </div>
              ))
            )}

            {/* Legacy local feedback is kept separate from Firestore requests */}
            <div className="earnings-history">
              <h2>Demo Booking Messages</h2>
              <p>
                These messages belong to the older local demo booking
                workflow, not the Firestore booking requests above.
              </p>

              {bookings.length === 0 ? (
                <p>No local demo bookings available.</p>
              ) : (
                bookings.map((booking) => (
                  <div
                    className="listing-card"
                    key={booking.id}
                  >
                    <h3>
                      {booking.origin} → {booking.destination}
                    </h3>

                    {feedbackMessages
                      .filter(
                        (message) =>
                          message.bookingId === booking.id &&
                          message.receiver === "Provider"
                      )
                      .map((message) => (
                        <p key={message.id}>
                          <strong>Exporter:</strong> {message.message}
                          <br />
                          <small>{message.date}</small>
                        </p>
                      ))}

                    <textarea
                      value={feedbackDrafts[booking.id] || ""}
                      onChange={(event) =>
                        setFeedbackDrafts((previous) => ({
                          ...previous,
                          [booking.id]: event.target.value
                        }))
                      }
                      placeholder="Write a reply to the exporter..."
                      rows={3}
                    />

                    <button
                      type="button"
                      disabled={
                        !(feedbackDrafts[booking.id] || "").trim()
                      }
                      onClick={() => handleSendFeedback(booking.id)}
                    >
                      Send Reply
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>
        )}

        {/* EARNINGS */}
        {activeTab === "Earnings" && (
          <section className="provider-earnings">
            <h2>My Earnings</h2>
            <p>
              These figures use the existing local demo payment data.
              They are not yet calculated from Firestore booking requests.
            </p>

            <div className="provider-stats">

              <div className="provider-stat-card">
                <h3>Total Earnings</h3>
                <h2>{formatCurrency(totalEarnings)}</h2>
                <p>Total paid demo bookings</p>
              </div>

              <div className="provider-stat-card">
                <h3>Paid Bookings</h3>
                <h2>{paidBookings.length}</h2>
                <p>Successfully paid demo bookings</p>
              </div>

              <div className="provider-stat-card">
                <h3>Pending Payments</h3>
                <h2>{formatCurrency(totalPendingAmount)}</h2>
                <p>{pendingPayments.length} accepted demo bookings</p>
              </div>

            </div>

            <div className="earnings-history">
              <h2>Transaction History</h2>

              {paidBookings.length === 0 ? (
                <p>No completed demo payments yet.</p>
              ) : (
                paidBookings.map((booking) => (
                  <div
                    className="earnings-transaction"
                    key={booking.id}
                  >
                    <div>
                      <h3>
                        {booking.origin} → {booking.destination}
                      </h3>
                      <p>Booking ID: {booking.id}</p>
                      <p>
                        Transaction ID:{" "}
                        {booking.transactionId || "Demo transaction"}
                      </p>
                      <p>
                        Payment Date:{" "}
                        {booking.paymentDate || "Not available"}
                      </p>
                    </div>

                    <div>
                      <h3>{formatCurrency(booking.agreedPrice)}</h3>
                      <span className="payment-paid">Paid</span>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="earnings-history">
              <h2>Pending Payments</h2>

              {pendingPayments.length === 0 ? (
                <p>No pending demo payments.</p>
              ) : (
                pendingPayments.map((booking) => (
                  <div
                    className="earnings-transaction"
                    key={booking.id}
                  >
                    <div>
                      <h3>
                        {booking.origin} → {booking.destination}
                      </h3>
                      <p>Booking ID: {booking.id}</p>
                      <p>Payment Status: Unpaid</p>
                    </div>

                    <h3>{formatCurrency(booking.agreedPrice)}</h3>
                  </div>
                ))
              )}
            </div>
          </section>
        )}

        {/* ADD CONTAINER FORM */}
        {showContainerForm && (
          <ContainerForm
            onClose={() => setShowContainerForm(false)}
            onPublish={handlePublishContainer}
          />
        )}

        {/* EDIT CONTAINER FORM */}
        {showEditForm && selectedContainer && (
          <ContainerForm
            initialData={selectedContainer}
            submitLabel="Update Container"
            onPublish={handleUpdateContainer}
            onClose={() => {
              setShowEditForm(false);
              setSelectedContainer(null);
            }}
          />
        )}


      </main>
    </div>
  );
}

export default ProviderDashboard;
