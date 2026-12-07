const Settings = require('./model')
const PromoCode = require('./promoCode.model')

const controllers = {}

controllers.getPricing = async (req, res) => {
    try {
        const pricing = await Settings.getPricing()
        return res.status(200).json({ message: 'Pricing Fetch', data: pricing })
    } catch (error) {
        console.error(error);
        return res.status(400).json({ success: false, error: 'Something Went Wrong' });
    }
}

controllers.updatePricing = async (req, res) => {
    try {
        const premiumPrice = Number(req.body.premiumPrice)
        const promoPrice = Number(req.body.promoPrice)
        if (!Number.isInteger(premiumPrice) || premiumPrice < 1) return res.status(400).json({ message: 'Price must be a whole number of at least Rs. 1' })
        if (!Number.isInteger(promoPrice) || promoPrice < 1) return res.status(400).json({ message: 'Promocode price must be a whole number of at least Rs. 1' })
        if (promoPrice > premiumPrice) return res.status(400).json({ message: 'Promocode price cannot be more than the price' })
        const settings = await Settings.findOneAndUpdate({}, { premiumPrice, promoPrice }, { upsert: true, new: true }).lean()
        return res.status(200).json({ message: 'Pricing Updated', data: { premiumPrice: settings.premiumPrice, promoPrice: settings.promoPrice } })
    } catch (error) {
        console.error(error);
        return res.status(400).json({ success: false, error: 'Something Went Wrong' });
    }
}

controllers.listPromoCodes = async (req, res) => {
    try {
        const codes = await PromoCode.find({}, { code: 1, createdAt: 1 }).sort({ createdAt: -1 }).lean()
        return res.status(200).json({ message: 'Promocodes Fetch', data: codes })
    } catch (error) {
        console.error(error);
        return res.status(400).json({ success: false, error: 'Something Went Wrong' });
    }
}

controllers.addPromoCode = async (req, res) => {
    try {
        const code = PromoCode.normalize(req.body.code)
        if (!/^[A-Z0-9]{3,20}$/.test(code)) return res.status(400).json({ message: 'Promocode must be 3 to 20 letters or digits, without spaces or special characters' })
        if (await PromoCode.exists({ code })) return res.status(400).json({ message: `Promocode ${code} already exists` })
        const promoCode = await PromoCode.create({ code })
        return res.status(200).json({ message: 'Promocode Added', data: promoCode })
    } catch (error) {
        console.error(error);
        return res.status(400).json({ success: false, error: 'Something Went Wrong' });
    }
}

controllers.deletePromoCode = async (req, res) => {
    try {
        await PromoCode.deleteOne({ _id: req.params.id })
        return res.status(200).json({ message: 'Promocode Deleted' })
    } catch (error) {
        console.error(error);
        return res.status(400).json({ success: false, error: 'Something Went Wrong' });
    }
}

module.exports = controllers
