require("dotenv").config({
  path: require("path").join(__dirname, "../../.env"),
});
const mongoose = require("mongoose");
const Order = require("../models/Order");
const Inventory = require("../models/Inventory");
const Product = require("../models/Product");
const User = require("../models/User");

const run = async () => {
  await mongoose.connect(process.env.MONGODB_URI, { dbName: "drukbazaar" });
  console.log("Connected to MongoDB Replica Set");

  const session = await mongoose.startSession();

  try {
    // ── Get test data ──────────────────────────────────
    const customer = await User.findOne({ role: "customer" });
    const product = await Product.findOne({ name: "Bhutanese Red Rice" });
    const inventory = await Inventory.findOne({ product: product._id });

    console.log("\n========================================");
    console.log("TRANSACTION DEMO: Place Order");
    console.log("========================================");
    console.log(`Customer: ${customer.name}`);
    console.log(`Product: ${product.name} (Price: Nu ${product.price})`);
    console.log(`Stock before transaction: ${inventory.quantity}`);

    const orderQty = 2;

    // ── Start transaction ──────────────────────────────
    session.startTransaction({
      readConcern: { level: "snapshot" },
      writeConcern: { w: "majority" },
    });
    console.log("\n[1] Transaction STARTED");
    console.log("    readConcern: snapshot | writeConcern: majority");

    // ── Step 1: Check stock ────────────────────────────
    const freshInventory = await Inventory.findOne(
      { product: product._id },
      null,
      { session },
    );

    if (freshInventory.quantity < orderQty) {
      throw new Error(
        `Insufficient stock. Available: ${freshInventory.quantity}`,
      );
    }
    console.log(
      `[2] Stock check PASSED — ${freshInventory.quantity} available, need ${orderQty}`,
    );

    // ── Step 2: Decrement inventory ────────────────────
    await Inventory.findOneAndUpdate(
      { product: product._id },
      { $inc: { quantity: -orderQty } },
      { session, new: true },
    );
    console.log(`[3] Inventory DECREMENTED by ${orderQty}`);

    // ── Step 3: Create order ───────────────────────────
    const subtotal = product.price * orderQty;
    const newOrder = await Order.create(
      [
        {
          user: customer._id,
          items: [
            {
              product: product._id,
              name: product.name,
              price: product.price,
              quantity: orderQty,
              image: product.images[0],
            },
          ],
          shippingAddress: customer.addresses[0],
          paymentMethod: "card",
          paymentStatus: "paid",
          status: "placed",
          subtotal,
          shippingCost: 150,
          total: subtotal + 150,
        },
      ],
      { session },
    );
    console.log(`[4] Order CREATED — ID: ${newOrder[0]._id}`);

    // ── Commit ─────────────────────────────────────────
    await session.commitTransaction();
    console.log("[5] Transaction COMMITTED successfully");

    // ── Verify ────────────────────────────────────────
    const updatedInventory = await Inventory.findOne({ product: product._id });
    console.log(`\nStock after transaction: ${updatedInventory.quantity}`);
    console.log(
      `Stock reduced by: ${inventory.quantity - updatedInventory.quantity}`,
    );
  } catch (err) {
    await session.abortTransaction();
    console.log("\n[ERROR] Transaction ABORTED:", err.message);
  } finally {
    session.endSession();
  }

  // ── Now demo a FAILED transaction ─────────────────────
  console.log("\n========================================");
  console.log("TRANSACTION DEMO: Insufficient Stock (should abort)");
  console.log("========================================");

  const session2 = await mongoose.startSession();
  try {
    session2.startTransaction({ writeConcern: { w: "majority" } });
    console.log("[1] Transaction STARTED");

    const product2 = await Product.findOne({ name: "Bhutanese Red Rice" });
    const inv2 = await Inventory.findOne({ product: product2._id }, null, {
      session: session2,
    });

    const requestedQty = 9999;
    console.log(
      `[2] Requesting qty: ${requestedQty}, available: ${inv2.quantity}`,
    );

    if (inv2.quantity < requestedQty) {
      throw new Error(
        `Insufficient stock. Available: ${inv2.quantity}, Requested: ${requestedQty}`,
      );
    }

    await session2.commitTransaction();
  } catch (err) {
    await session2.abortTransaction();
    console.log(`[3] Transaction ABORTED — ${err.message}`);
    console.log("    Inventory unchanged — atomicity preserved");
  } finally {
    session2.endSession();
  }

  console.log("\nTransaction demo completed.");
  process.exit(0);
};

run().catch((err) => {
  console.error("Fatal error:", err.message);
  process.exit(1);
});
