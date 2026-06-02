require("dotenv").config({
  path: require("path").join(__dirname, "../../.env"),
});
const mongoose = require("mongoose");

const run = async () => {
  await mongoose.connect(process.env.MONGODB_URI, { dbName: "drukbazaar" });
  const db = mongoose.connection.db;

  console.log("\n========================================");
  console.log("AGGREGATION 1: Monthly Revenue Report");
  console.log("========================================");

  const monthlyRevenue = await db
    .collection("orders")
    .aggregate([
      { $match: { paymentStatus: "paid" } },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          totalRevenue: { $sum: "$total" },
          totalOrders: { $sum: 1 },
          avgOrderValue: { $avg: "$total" },
        },
      },
      { $sort: { "_id.year": -1, "_id.month": -1 } },
      {
        $project: {
          _id: 0,
          year: "$_id.year",
          month: "$_id.month",
          totalRevenue: { $round: ["$totalRevenue", 2] },
          totalOrders: 1,
          avgOrderValue: { $round: ["$avgOrderValue", 2] },
        },
      },
    ])
    .toArray();

  console.log("Monthly Revenue:");
  monthlyRevenue.forEach((r) => {
    console.log(
      `  ${r.year}-${String(r.month).padStart(2, "0")}: Nu ${r.totalRevenue} | Orders: ${r.totalOrders} | Avg: Nu ${r.avgOrderValue}`,
    );
  });

  console.log("\n========================================");
  console.log("AGGREGATION 2: Top 10 Products by Orders");
  console.log("========================================");

  const topProducts = await db
    .collection("orders")
    .aggregate([
      { $match: { status: { $ne: "cancelled" } } },
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.product",
          productName: { $first: "$items.name" },
          totalQuantitySold: { $sum: "$items.quantity" },
          totalRevenue: {
            $sum: { $multiply: ["$items.price", "$items.quantity"] },
          },
          orderCount: { $sum: 1 },
        },
      },
      { $sort: { totalQuantitySold: -1 } },
      { $limit: 10 },
      {
        $project: {
          _id: 0,
          productName: 1,
          totalQuantitySold: 1,
          totalRevenue: { $round: ["$totalRevenue", 2] },
          orderCount: 1,
        },
      },
    ])
    .toArray();

  console.log("Top Products:");
  topProducts.forEach((p, i) => {
    console.log(
      `  ${i + 1}. ${p.productName} | Qty: ${p.totalQuantitySold} | Revenue: Nu ${p.totalRevenue}`,
    );
  });

  console.log("\n========================================");
  console.log("AGGREGATION 3: Low Stock Alert Report");
  console.log("========================================");

  const lowStock = await db
    .collection("inventories")
    .aggregate([
      {
        $match: {
          $expr: { $lte: ["$quantity", "$lowStockThreshold"] },
        },
      },
      {
        $lookup: {
          from: "products",
          localField: "product",
          foreignField: "_id",
          as: "productInfo",
        },
      },
      { $unwind: "$productInfo" },
      {
        $project: {
          _id: 0,
          productName: "$productInfo.name",
          currentStock: "$quantity",
          threshold: "$lowStockThreshold",
          status: {
            $cond: {
              if: { $eq: ["$quantity", 0] },
              then: "OUT OF STOCK",
              else: "LOW STOCK",
            },
          },
        },
      },
      { $sort: { currentStock: 1 } },
    ])
    .toArray();

  if (lowStock.length === 0) {
    console.log("  No low stock items currently.");
  } else {
    lowStock.forEach((item) => {
      console.log(
        `  [${item.status}] ${item.productName}: ${item.currentStock} remaining`,
      );
    });
  }

  console.log("\nAll aggregations completed.");
  process.exit(0);
};

run().catch((err) => {
  console.error("Error:", err.message);
  process.exit(1);
});
