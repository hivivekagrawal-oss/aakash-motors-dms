const express = require("express");
const cron = require("node-cron");
const axios = require("axios");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const WA_PHONE_NUMBER_ID = process.env.WA_PHONE_NUMBER_ID;
const WA_ACCESS_TOKEN = process.env.WA_ACCESS_TOKEN;
const OWNER_PHONE = process.env.OWNER_PHONE;

const EMPLOYEES = [
  { id:"AM-S001", name:"Rajesh Kumar", dept:"Sales", phone:"919876543210" },
  { id:"AM-S002", name:"Priya Sharma", dept:"Sales", phone:"919876543211" },
  { id:"AM-SV01", name:"Suresh Meher", dept:"Service", phone:"919876543213" },
  { id:"AM-SV02", name:"Amit Patel", dept:"Service", phone:"919876543214" },
  { id:"AM-AC01", name:"Monika Sahu", dept:"Accounts", phone:"919876543217" },
  { id:"AM-SP01", name:"Bikash Das", dept:"Spares", phone:"919876543218" },
];

async function sendWA(phone, message) {
  try {
    await axios.post(
      "https://graph.facebook.com/v18.0/" + WA_PHONE_NUMBER_ID + "/messages",
      { messaging_product:"whatsapp", to:phone, type:"text", text:{ body:message } },
      { headers:{ Authorization:"Bearer " + WA_ACCESS_TOKEN, "Content-Type":"application/json" } }
    );
    console.log("Sent to " + phone);
    return true;
  } catch(e) {
    console.error("Failed " + phone, e.message);
    return false;
  }
}

async function sendToAll(dept, msg) {
  const targets = dept === "All" ? EMPLOYEES : EMPLOYEES.filter(e => e.dept === dept);
  for (const emp of targets) {
    await sendWA(emp.phone, msg);
    await new Promise(r => setTimeout(r, 500));
  }
}

cron.schedule("0 9 * * 1-6", async () => {
  const lines = EMPLOYEES.map(e => e.id + " | " + e.name + " | " + e.dept).join("\n");
  const msg = "Aakash Motors Daily ID Report\n" + new Date().toDateString() + "\n\n" + lines + "\n\nAakash Motors Automated System";
  await sendWA(OWNER_PHONE, msg);
}, { timezone:"Asia/Kolkata" });

cron.schedule("30 8 * * 1-6", () => sendToAll("All", "Good morning. Please log in to DMS and start your daily tasks. Aakash Motors Automated System."), { timezone:"Asia/Kolkata" });
cron.schedule("0 10 * * 1-6", () => sendToAll("Sales", "Reminder: Follow up with all pending enquiries and update DMS. Aakash Motors Automated System."), { timezone:"Asia/Kolkata" });
cron.schedule("0 11 * * 1-6", () => sendToAll("Service", "Reminder: Update all job cards and call customers for vehicle pickup. Aakash Motors Automated System."), { timezone:"Asia/Kolkata" });
cron.schedule("0 14 * * 1-6", () => sendToAll("Spares", "Reminder: Check parts inventory and process pending requisitions. Aakash Motors Automated System."), { timezone:"Asia/Kolkata" });
cron.schedule("0 17 * * 1-6", () => sendToAll("All", "Reminder: Update DMS and submit your daily MIS report before leaving. Aakash Motors Automated System."), { timezone:"Asia/Kolkata" });
cron.schedule("0 18 * * 1-6", () => sendToAll("Accounts", "Reminder: Complete day-end cash reconciliation and file vouchers. Aakash Motors Automated System."), { timezone:"Asia/Kolkata" });

app.post("/api/send", async (req, res) => {
  const { phones, message } = req.body;
  let sent = 0;
  for (const phone of phones) {
    const ok = await sendWA(phone, message);
    if (ok) sent++;
    await new Promise(r => setTimeout(r, 500));
  }
  res.json({ success:true, sent });
});

app.get("/health", (req, res) => res.json({ status:"running", time: new Date().toLocaleString("en-IN", { timeZone:"Asia/Kolkata" }) }));

app.listen(3001, () => console.log("Aakash Motors Server running on port 3001"));
