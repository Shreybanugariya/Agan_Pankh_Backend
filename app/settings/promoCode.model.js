const mongoose = require('mongoose');

// Promocodes created by the admin. Codes are stored in CAPS with only letters and digits.
const promoCodeSchema = new mongoose.Schema({
    code: { type: String, required: true, unique: true, match: /^[A-Z0-9]{3,20}$/ },
}, { timestamps: true });

const PromoCode = mongoose.model('PromoCode', promoCodeSchema);

PromoCode.normalize = (code) => String(code || '').trim().toUpperCase()

PromoCode.isValid = async (code) => !!(await PromoCode.exists({ code: PromoCode.normalize(code) }))

module.exports = PromoCode;
