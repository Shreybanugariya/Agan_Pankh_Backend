const User = require('../users/model')
const Settings = require('../settings/model')
const PromoCode = require('../settings/promoCode.model')
const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET
const SECRET_KEY = process.env.SECRET_KEY || 'Agan_pankh'
const crypto = require('crypto')

const Razorpay = require('razorpay')

const controllers = {}
controllers.createOrder = async (req, res) => {

    const { hasPreminum, city, contactNo, email } = req.user
    if (hasPreminum) return res.reply(message.no_prefix('You already have hasPreminum'))
    if (!city || !contactNo) return res.reply(message.no_prefix('City or Contact No not provided. Please update user details'))

    const razorpay = new Razorpay({
        key_id: RAZORPAY_KEY_ID,
        key_secret: RAZORPAY_KEY_SECRET,
    })

    try {
        const { premiumPrice } = await Settings.getPricing()
        // const { _id, email, username, contactNo, googleId } = req.user
        const options = {
            amount: premiumPrice * 100, // Razorpay takes paise
            currency: 'INR',
            receipt: `123`, //Receipt no that corresponds to this Order,
            payment_capture: true,
            notes: {
             orderType: "Preminum",
             user: email,
             userEmail: email
            }
        }
        const response = await razorpay.orders.create(options)
        console.log('response', response)
        return res.status(200).json({ message: 'Payment Success', order_id: response.id, currency: response.currency, amount: response.amount })
    } catch (err) {
       res.status(400).send('Not able to create order. Please try again!');
    }
}

controllers.paymentCapture = async (req, res) => {
    try {
        const data = crypto.createHmac('sha256', SECRET_KEY)
        data.update(JSON.stringify(req.body))
        const digest = data.digest('hex')
        const { payload } = req.body
        const obj = payload.payment.entity
        if (!payload.payment.entity.captured) return res.json({status: 'ok'})
        else if (payload.payment.entity.captured && payload.payment.entity.status === 'captured') {
            if (digest === req.headers['x-razorpay-signature']) {
                const googleId = obj.notes.googleId
                await User.updateOne({ googleId }, { hasPreminum: true })
                res.json({status: 'ok'})
            }
        } else {
            res.status(400).send('Invalid signature');
        }
    } catch (error) {
        console.log(error)
        return res.status(400).send('Not able to capture payment');
     }

}

controllers.createUPILink = async (req, res) => {
    try {
        const { _id, hasPreminum, city, contactNo, username, email, googleId } = req.user
        const { promoCode } = req.body
        if (hasPreminum) return res.reply(message.no_prefix('You already have hasPreminum'))
        if (!city || !contactNo) return res.reply(message.no_prefix('City or Contact No not provided. Please update user details'))

        const razorpay = new Razorpay({
            key_id: RAZORPAY_KEY_ID,
            key_secret: RAZORPAY_KEY_SECRET,
        })
        const { premiumPrice, promoPrice } = await Settings.getPricing()
        let amount = premiumPrice * 100 // Razorpay takes paise

        if (promoCode) {
            if (!(await PromoCode.isValid(promoCode))) return res.status(400).json({ message: 'Invalid Promo Code' })
            await User.updateOne({ _id }, { promoCode: PromoCode.normalize(promoCode) })
            amount = promoPrice * 100
        }
        const upiLinkOptions = {
            amount,
            currency: "INR",
            accept_partial: false,
            description: "Get Preminum for the bright future",
            customer: {
                name: username || '',
                email,
                contact: `${contactNo}`,
            },
            notify: {
                sms: false,
                email: false
            },
            reminder_enable: true,
            notes: {
                googleId: `${googleId}`,
            },
            callback_url: 'https://agan-pankh-frontend.vercel.app/'
        }

        const data = await razorpay.paymentLink.create(upiLinkOptions)
        if (data.short_url) return res.reply(message.success('Payment Link Fetched'),  data)
    } catch (error) {
        console.log(error)
        res.status(400).send('Not able to generate payment link. Please try again!');
     }
}

controllers.checkPromo = async (req, res) => {
    try {
        const { promoCode } = req.body
        if (!promoCode) return res.reply(message.required_field('Promo Code'));
        if (await PromoCode.isValid(promoCode)) {
            const { promoPrice } = await Settings.getPricing()
            return res.status(200).json({ message: 'Applied Success', code: { promoCode: PromoCode.normalize(promoCode), price: promoPrice } })
        }
        return res.status(400).json({ message: 'Invalid Promo Code' })
    } catch (error) {
        console.log(error)
        res.status(400).send('Not able to verify promo code. Please try again!');
     }
}

module.exports = controllers
