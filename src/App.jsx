import { useEffect, useMemo, useRef, useState } from "react";
import JsBarcode from "jsbarcode";
import "./App.css";

const INITIAL_PRODUCTS = [
  { barcode: "8901234560012", name: "Milk 1L", price: 1.5, stock: 30 },
  { barcode: "8901234560029", name: "Bread", price: 1.1, stock: 25 },
  { barcode: "8901234560036", name: "Eggs 12pcs", price: 2.6, stock: 20 },
  { barcode: "8901234560043", name: "Rice 1kg", price: 3.4, stock: 15 },
  { barcode: "8901234560050", name: "Soap", price: 0.9, stock: 40 },
];

function formatMoney(value) {
  return `$${value.toFixed(2)}`;
}

function safeFileName(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

function BarcodePreview({ barcode, name }) {
  const svgRef = useRef(null);

  useEffect(() => {
    if (!svgRef.current) return;

    JsBarcode(svgRef.current, barcode, {
      format: "CODE128",
      lineColor: "#111827",
      width: 1.5,
      height: 38,
      margin: 0,
      displayValue: false,
    });
  }, [barcode]);

  const handleDownload = () => {
    if (!svgRef.current) return;

    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svgRef.current);
    const blob = new Blob([source], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${safeFileName(name)}-${barcode}.svg`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="barcode-cell">
      <svg ref={svgRef} className="barcode-svg" />
      <button type="button" className="download-btn" onClick={handleDownload}>
        Download
      </button>
    </div>
  );
}

function App() {
  const [products, setProducts] = useState(INITIAL_PRODUCTS.map((p) => ({ ...p })));
  const [cart, setCart] = useState([]);
  const [barcodeInput, setBarcodeInput] = useState("");
  const [status, setStatus] = useState({ message: "Ready", type: "" });

  const totals = useMemo(() => {
    const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
    const grandTotal = cart.reduce((sum, item) => sum + item.qty * item.price, 0);
    return { totalItems, grandTotal };
  }, [cart]);

  const addToCartByBarcode = (rawCode) => {
    const barcode = rawCode.trim();
    if (!barcode) {
      setStatus({ message: "Please enter a barcode.", type: "error" });
      return;
    }

    const product = products.find((p) => p.barcode === barcode);
    if (!product) {
      setStatus({ message: `Product not found for barcode: ${barcode}`, type: "error" });
      return;
    }

    if (product.stock <= 0) {
      setStatus({ message: `${product.name} is out of stock.`, type: "error" });
      return;
    }

    setProducts((prev) =>
      prev.map((p) => (p.barcode === barcode ? { ...p, stock: p.stock - 1 } : p))
    );

    setCart((prev) => {
      const existing = prev.find((item) => item.barcode === barcode);
      if (existing) {
        return prev.map((item) =>
          item.barcode === barcode ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [
        ...prev,
        {
          barcode: product.barcode,
          name: product.name,
          price: product.price,
          qty: 1,
        },
      ];
    });

    setStatus({ message: `${product.name} added to cart.`, type: "ok" });
  };

  const removeFromCart = (index) => {
    const item = cart[index];
    if (!item) return;

    setProducts((prev) =>
      prev.map((p) => (p.barcode === item.barcode ? { ...p, stock: p.stock + item.qty } : p))
    );
    setCart((prev) => prev.filter((_, idx) => idx !== index));
    setStatus({ message: `${item.name} removed from cart.`, type: "ok" });
  };

  const clearCart = () => {
    if (cart.length === 0) {
      setStatus({ message: "Cart is already empty.", type: "error" });
      return;
    }

    setProducts((prev) =>
      prev.map((product) => {
        const item = cart.find((c) => c.barcode === product.barcode);
        return item ? { ...product, stock: product.stock + item.qty } : product;
      })
    );
    setCart([]);
    setStatus({ message: "Cart cleared.", type: "ok" });
  };

  const checkout = () => {
    if (cart.length === 0) {
      setStatus({ message: "Cart is empty. Scan products first.", type: "error" });
      return;
    }

    const saleItems = cart.reduce((sum, item) => sum + item.qty, 0);
    const saleTotal = cart.reduce((sum, item) => sum + item.qty * item.price, 0);
    setCart([]);
    setStatus({
      message: `Sale complete: ${saleItems} items, total ${formatMoney(saleTotal)}.`,
      type: "ok",
    });
  };

  const onEnterAdd = (event) => {
    if (event.key === "Enter") {
      addToCartByBarcode(barcodeInput);
      setBarcodeInput("");
    }
  };

  return (
    <main className="container">
      <header>
        <h1>Barcode POS </h1>
        <p>Scanner na thakle barcode likhe Enter press kore test korte parben.</p>
      </header>

      <section className="scan-panel">
        <input
          type="text"
          value={barcodeInput}
          onChange={(event) => setBarcodeInput(event.target.value)}
          onKeyDown={onEnterAdd}
          placeholder="Scan barcode here..."
          autoFocus
        />
        <button
          type="button"
          onClick={() => {
            addToCartByBarcode(barcodeInput);
            setBarcodeInput("");
          }}
        >
          Add Product
        </button>
        <button type="button" className="secondary" onClick={clearCart}>
          Clear Cart
        </button>
      </section>

      <section className={`status ${status.type}`.trim()}>{status.message}</section>

      <section className="layout">
        <div className="card">
          <h2>Products (Demo DB)</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Barcode</th>
                  <th>Image</th>
                  <th>Name</th>
                  <th>Price</th>
                  <th>Stock</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.barcode}>
                    <td>{p.barcode}</td>
                    <td>
                      <BarcodePreview barcode={p.barcode} name={p.name} />
                    </td>
                    <td>{p.name}</td>
                    <td>{formatMoney(p.price)}</td>
                    <td>{p.stock}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <h2>Cart / Sales</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Qty</th>
                  <th>Unit</th>
                  <th>Subtotal</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {cart.length === 0 ? (
                  <tr>
                    <td colSpan="5">No products in cart.</td>
                  </tr>
                ) : (
                  cart.map((item, index) => (
                    <tr key={`${item.barcode}-${index}`}>
                      <td>{item.name}</td>
                      <td>{item.qty}</td>
                      <td>{formatMoney(item.price)}</td>
                      <td>{formatMoney(item.qty * item.price)}</td>
                      <td>
                        <button
                          type="button"
                          className="remove-btn"
                          onClick={() => removeFromCart(index)}
                          title="Remove"
                        >
                          x
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="totals">
            <div>
              <span>Total Items:</span> <strong>{totals.totalItems}</strong>
            </div>
            <div>
              <span>Grand Total:</span> <strong>{formatMoney(totals.grandTotal)}</strong>
            </div>
          </div>

          <button type="button" className="checkout" onClick={checkout}>
            Checkout
          </button>
        </div>
      </section>
    </main>
  );
}

export default App;
