const mongoose = require('mongoose');

// Single document holding app-wide settings that the admin can change. Prices are in Rupees.
const settingsSchema = new mongoose.Schema({
    premiumPrice: { type: Number, required: true, min: 1, max: 999 },
    promoPrice: { type: Number, required: true, min: 1, max: 999 },
}, { timestamps: true });

const Settings = mongoose.model('Settings', settingsSchema);

Settings.getPricing = async () => {
    const settings = await Settings.findOne({}).lean()
    return {
        // Until the admin saves prices, keep the old fixed ones (the PREMINUM_AMOUNT/DISCOUNT_AMOUNT env vars were never used)
        premiumPrice: settings?.premiumPrice ?? 99,
        promoPrice: settings?.promoPrice ?? 49,
    }
}

module.exports = Settings;
