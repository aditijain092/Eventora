const Event = require('../Models/EventDb');

const getAllEvents = async (req, res) => {
    try {
        const filters = {};
        if(req.query.category){
            filters.category = req.query.category;
        }
        if(req.query.location){
            filters.location = req.query.location;
        }
        if(req.query.ticketPrice){
            filters.ticketPrice = req.query.ticketPrice;
        }
        if(req.query.search){
            filters.title = { $regex: req.query.search, $options: 'i' }; // case-insensitive search
        }
        const events = await Event.find(filters)
        res.json(events)
    }catch(error){
        res.status(500).json({error: error.message});
    }
};

const getEventById = async (req, res) => {
    try{
        const event = await Event.findById(req.params.id)
        if(!event){
            return res.status(404).json({error: 'Event not found'})
        }
        res.json(event)
    }catch(error){
        res.status(500).json({error: error.message});
    }
};

const createEvent = async (req, res) => {
    const { title, description, date, location, category, totalSeats, availableSeats, ticketPrice, imageUrl } = req.body;
    try{
        const event = new Event({
            title,
            description,
            date,
            location,
            category,
            totalSeats,
            availableSeats,
            ticketPrice,
            imageUrl,
            createdBy: req.user._id
        });
        await event.save();
        res.status(201).json(event);
    }catch(error){
        res.status(500).json({error: error.message});
    }
};

const updateEvent = async (req, res) => {
    const { title, description, date, location, category, totalSeats, availableSeats, ticketPrice, imageUrl } = req.body;
    try {
        const event = await Event.findByIdAndUpdate(req.params.id, {
            title,
            description,
            date,
            location,
            category,
            totalSeats,
            availableSeats,
            ticketPrice,
            imageUrl
        }, { new: true });
        if (!event) {
            return res.status(404).json({ error: 'Event not found' });
        }
        res.json(event);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const deleteEvent = async (req, res) => {
    try {
        const event = await Event.findByIdAndDelete(req.params.id);
        if(!event){
            return res.status(404).json({error: 'Event not found'})
        }
        res.json({message: 'Event deleted successfully'});

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = {getAllEvents, getEventById, createEvent, updateEvent, deleteEvent};