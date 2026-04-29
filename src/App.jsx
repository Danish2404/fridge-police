import { useEffect, useState } from "react";

const roommates = ["Alex", "Jordan", "Casey", "Sam"];

const starterItems = [
  {
    id: crypto.randomUUID(),
    name: "Pizza",
    owner: "Alex",
    quantity: 25,
    locked: false,
    status: "available"
  },
  {
    id: crypto.randomUUID(),
    name: "Pasta",
    owner: "Jordan",
    quantity: 100,
    locked: false,
    status: "available"
  },
  {
    id: crypto.randomUUID(),
    name: "Heinz Ketchup",
    owner: "Casey",
    quantity: 100,
    locked: false,
    status: "available"
  },
  {
    id: crypto.randomUUID(),
    name: "Heinz Ketchup",
    owner: "Sam",
    quantity: 100,
    locked: false,
    status: "available"
  }
];

export default function App() {
  const [items, setItems] = useState(() => {
    const saved = localStorage.getItem("fridge-items");
    return saved ? JSON.parse(saved) : starterItems;
  });

  const [requests, setRequests] = useState(() => {
    const saved = localStorage.getItem("fridge-requests");
    return saved ? JSON.parse(saved) : [];
  });

  const [foodName, setFoodName] = useState("");
  const [owner, setOwner] = useState("Alex");
  const [quantity, setQuantity] = useState("");

  useEffect(() => {
    localStorage.setItem("fridge-items", JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    localStorage.setItem("fridge-requests", JSON.stringify(requests));
  }, [requests]);

  useEffect(() => {
    const timer = setInterval(() => {
      setRequests((prev) =>
        prev.map((r) => {
          if (
            r.status === "approved" &&
            Date.now() - r.approvedAt > 15000
          ) {
            return { ...r, status: "expired" };
          }
          return r;
        })
      );
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const addFood = () => {
    if (!foodName || !quantity) return;

    const newItem = {
      id: crypto.randomUUID(),
      name: foodName,
      owner,
      quantity: Number(quantity),
      locked: false,
      status: "available"
    };

    setItems([...items, newItem]);
    setFoodName("");
    setQuantity("");
  };

  const requestPortion = (itemId, requester, amount) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== itemId) return item;

        if (item.locked || item.quantity < amount) {
          alert("Request failed. Portion unavailable.");
          return item;
        }

        const request = {
          id: crypto.randomUUID(),
          itemId,
          requester,
          amount,
          status: "pending"
        };

        setRequests((r) => [...r, request]);

        return { ...item, locked: true };
      })
    );
  };

  const approveRequest = (requestId) => {
    const req = requests.find((r) => r.id === requestId);
    if (!req) return;

    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== req.itemId) return item;
        return { ...item, locked: false };
      })
    );

    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? {
              ...r,
              status: "approved",
              approvedAt: Date.now()
            }
          : r
      )
    );
  };

  const consumeRequest = (requestId) => {
    const req = requests.find((r) => r.id === requestId);
    if (!req) return;

    setItems((prev) =>
      prev
        .map((item) => {
          if (item.id !== req.itemId) return item;

          return {
            ...item,
            quantity: Math.max(0, item.quantity - req.amount)
          };
        })
        .filter((item) => item.quantity > 0)
    );

    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId ? { ...r, status: "consumed" } : r
      )
    );
  };

  const markMissing = (id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const resetDemo = () => {
    localStorage.clear();
    window.location.reload();
  };

  return (
    <div className="container">
      <h1>🍕 FridgePolice</h1>
      <p>Shared fridge inventory tracker</p>

      <div className="card">
        <h2>Add Food</h2>

        <input
          placeholder="Food name"
          value={foodName}
          onChange={(e) => setFoodName(e.target.value)}
        />

        <select
          value={owner}
          onChange={(e) => setOwner(e.target.value)}
        >
          {roommates.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>

        <input
          type="number"
          placeholder="Quantity %"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
        />

        <button onClick={addFood}>Add Item</button>
      </div>

      <div className="grid">
        <div className="card">
          <h2>Inventory</h2>

          {items.map((item) => (
            <div className="item" key={item.id}>
              <b>{item.name}</b>
              <p>Owner: {item.owner}</p>
              <p>Quantity: {item.quantity}%</p>
              <small>ID: {item.id.slice(0, 8)}</small>

              <div className="actions">
                <button
                  onClick={() =>
                    requestPortion(item.id, "Jordan", 25)
                  }
                >
                  Jordan Requests 25%
                </button>

                <button
                  className="danger"
                  onClick={() => markMissing(item.id)}
                >
                  Mark Missing
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="card">
          <h2>Requests</h2>

          {requests.length === 0 && <p>No requests yet</p>}

          {requests.map((req) => (
            <div className="item" key={req.id}>
              <p>
                {req.requester} requested {req.amount}%
              </p>

              <b>Status: {req.status}</b>

              {req.status === "pending" && (
                <button
                  onClick={() => approveRequest(req.id)}
                >
                  Approve
                </button>
              )}

              {req.status === "approved" && (
                <button
                  onClick={() => consumeRequest(req.id)}
                >
                  Mark Consumed
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      <button className="reset" onClick={resetDemo}>
        Reset Demo
      </button>
    </div>
  );
}