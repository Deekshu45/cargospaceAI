
import {
  createContext,
  useContext,
  useState,
  useEffect
} from "react";

const ShipmentContext = createContext();

export function ShipmentProvider({ children }) {
  const [shipments, setShipments] = useState(() => {
    return JSON.parse(localStorage.getItem("shipments") || "[]");
  });

  const [containers, setContainers] = useState(() => {
    return JSON.parse(localStorage.getItem("containers") || "[]");
  });

  // Save shipments whenever they change
  useEffect(() => {
    localStorage.setItem("shipments", JSON.stringify(shipments));
  }, [shipments]);

  // Save containers whenever they change
  useEffect(() => {
    localStorage.setItem("containers", JSON.stringify(containers));
  }, [containers]);

  const addShipment = (shipment) => {
    const newShipment = {
      ...shipment,
      id: Date.now().toString(),
      status: "Submitted"
    };

    setShipments((prev) => [...prev, newShipment]);
  };

  const addContainer = (container) => {
    const newContainer = {
      ...container,
      id: Date.now().toString()
    };

    setContainers((prev) => [...prev, newContainer]);
  };

  const deleteContainer = (id) => {
    setContainers((prev) =>
      prev.filter((container) => container.id !== id)
    );
  };

  return (
    <ShipmentContext.Provider
      value={{
        shipments,
        addShipment,
        containers,
        addContainer,
        deleteContainer
      }}
    >
      {children}
    </ShipmentContext.Provider>
  );
}

export function useShipments() {
  const context = useContext(ShipmentContext);

  if (!context) {
    throw new Error(
      "useShipments must be used inside ShipmentProvider"
    );
  }

  return context;
}
