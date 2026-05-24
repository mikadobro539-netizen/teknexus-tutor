// =========================================================================
// ☁️ TEKNEXUS BACKEND NODE SERVER (server.js)
// =========================================================================
const express = require("express");
const cors = require("cors");

const app = express();

// Middlewares - Matching The Well's configuration exactly
app.use(express.json());
app.use(cors({ origin: true }));

// --- 📡 TEKNEXUS TUTOR SUBACCOUNT GATEWAY ---
app.post("/register-subaccount", async (req, res) => {
    const { business_name, settlement_bank, account_number, percentage_charge } = req.body;

    if (!business_name || !settlement_bank || !account_number) {
        return res.status(400).json({ error: "Missing essential payload configurations." });
    }

    // Pulling the secret key from your Render Environmental Variables
    const paystackSecretKey = process.env.PAYSTACK_SECRET_KEY;

    if (!paystackSecretKey) {
        return res.status(500).json({ error: "Server Error: Paystack Secret Key is missing from environment layout." });
    }

    // ⚡ FIX: Normalize the settlement_bank string input
    // This safely strips trailing spaces and forces uppercase strings like "MTN", "VOD", or "ATL"
    // precisely the way Paystack Ghana's mobile money clearing route demands it.
    const cleanBankCode = settlement_bank.trim().toUpperCase();

    try {
        console.log(`Forwarding subaccount creation request to Paystack for TekNexus Tutor: ${business_name} using Bank Code: ${cleanBankCode}`);
        
        const response = await fetch("https://api.paystack.co/subaccount", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${paystackSecretKey}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ 
                business_name, 
                settlement_bank: cleanBankCode, // ✅ Passes the cleaned variable securely
                account_number, 
                percentage_charge: Number(percentage_charge) 
            })
        });

        const resultData = await response.json();

        if (!response.ok || !resultData.status) {
            console.error("Paystack core API error response:", resultData);
            return res.status(400).json({ error: resultData.message || "Paystack integration configuration failed." });
        }

        console.log("✅ TekNexus Subaccount successfully provisioned:", resultData.data.subaccount_code);
        return res.json({ subaccount_code: resultData.data.subaccount_code });

    } catch (error) {
        console.error("Internal processing channel failure:", error);
        return res.status(500).json({ error: "Internal background system gateway error." });
    }
});

// Root route checker
app.get('/', (req, res) => res.send("📡 TekNexus Tutor Gateway Server Is Online."));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 TekNexus server engine running smoothly on port ${PORT}`));