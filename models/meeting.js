import mongoose from "mongoose";

const meetingSchema = new mongoose.Schema({
    titre : {
        type : String,
        required : true
    },
    date : {
        type : Date,
        required : true
    },
    code : {
        type : String,
        unique : true
    }
});

const Meeting = mongoose.model("Meeting", meetingSchema);

export default Meeting;