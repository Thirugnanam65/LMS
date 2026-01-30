const mongoose = require('mongoose');

const userCourseSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    courseId: {
        type: String,
        required: true
    },
    paymentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Payment',
        default: null
    }
}, {
    timestamps: true
});

userCourseSchema.index({ userId: 1, courseId: 1 }, { unique: true });

module.exports = mongoose.model('UserCourse', userCourseSchema);