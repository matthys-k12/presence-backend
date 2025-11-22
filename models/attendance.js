import mongoose from "mongoose";
import meeting from "./meeting.js";

const attendanceSchema = new mongoose.Schema({
    userId : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "User",
        required : true
    },
    meetingId : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "Meeting",
        required : true 
    },
    presenceAt : {
        type : Date,
        default: Date.now
    }
});

const Attendance = mongoose.model("Attendance", attendanceSchema);
export default Attendance;