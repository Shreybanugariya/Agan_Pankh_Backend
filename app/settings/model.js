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
        premiumPrice: settings?.premiumPrice ?? Number(process.env.PREMINUM_AMOUNT || 9900) / 100,
        promoPrice: settings?.promoPrice ?? Number(process.env.DISCOUNT_AMOUNT || 4900) / 100,
    }
}

module.exports = Settings;
