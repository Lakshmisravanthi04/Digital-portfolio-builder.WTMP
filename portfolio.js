
const mongoose = require('mongoose');

const portfolioSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true
    },

    email: {
        type: String,
        required: true,
        lowercase: true
    },

    title: {
        type: String,
        default: ""
    },

    about: {
        type: String,
        default: ""
    },

    personal: {
        type: mongoose.Schema.Types.Mixed,
        default: {}
    },

    education: {
        type: [mongoose.Schema.Types.Mixed],
        default: []
    },

    skills: {
        type: [String],
        default: []
    },

    projects: {
        type: [mongoose.Schema.Types.Mixed],
        default: []
    },

    certificates: {
        type: [mongoose.Schema.Types.Mixed],
        default: []
    }

}, {
    timestamps: true
});

const Portfolio = mongoose.model('Portfolio', portfolioSchema);

module.exports = Portfolio;
