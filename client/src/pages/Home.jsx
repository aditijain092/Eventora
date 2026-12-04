import React, { useState, useEffect, useRef } from "react";
import { Link } from 'react-router-dom';
import api from "../utils/axios";
import { FaCalendarAlt, FaMapMarkerAlt, FaRegClock, FaRegStar, FaShieldAlt, FaTicketAlt } from 'react-icons/fa';

const Home = () => {
    const [search, setSearch] = useState('');
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);

    const eventsRef = useRef(null);
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            fetchEvents();
        }, 400);     //400ms delay(debounce) before making the API call
        return () => clearTimeout(timeoutId)
    }, [search]);

    const fetchEvents = async () => {
        try {
            const { data } = await api.get(`/events?search=${search}`);
            setEvents(data);
        } catch (error) {
            console.log('Error fetching events', error);
        } finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        if (search){
            eventsRef.current?.scrollIntoView({ behavior: 'smooth' });
        }
    }, [search]);


    return (
        <div className="flex flex-col min-h-screen p-4 sm:p-7">
            <div div className="relative bg-black text-white rounded-3xl overflow-hidden mb-12 shadow-2xl" >
                <div className="absolute inset-0 opacity-40 bg-cover bg-center" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1507525428034-b723cf961d3e?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80')" }}>
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-transparent"></div>
                <div className="relative z-10 p-8 sm:p-16 lg:p-24 text-center">
                    <div className="inline-flex bg-[#3a3a3a] border border-white/10 text-white/60 text-[10px] text-n tracking-[0.2em] px-5 py-2 rounded-full mb-8 uppercase">
                        Welcome to Eventora
                    </div>
                    <h1 className="text-5xl sm:text-7xl font-black mb-6 leading-tight tracking-tight drop-shadow-lg ">
                        Find your next <br /><span className="text text-transparent bg-clip-text bg-gradient-to-r from-gray-200 to-gray-500">Unforgettable </span>Experience
                    </h1>
                    <p>Discover the best tech conferences, late-night music festivals, and hands-on
                        workshops happening directly in your area. Secure your spot today.
                    </p>
                    <div className="bg-white w-full max-w-xl rounded-full mt-10 p-2 flex shadow-lg items-center justify-center mx-auto">
                        <input
                            type="text"
                            placeholder="Search events by title..."
                            className="flex-1 px-6 py-1 outline-none text-gray-600 text-sm bg-transparent"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <br />
                </div>
            </div >


            {/*Why Choose Us/ Features row */}
            <div div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mb-16 px-4" >
                <div className="bg-white p-8 rounded-lg shadow-sm border border-gray-100 flex flex-col items-center text-center hover:-translate-y-1 transition-transform duration-300">
                    <div className="w-16 h-16 bg-gray-900 text-white rounded-2xl flex items-center justify-center text-2xl mb-6 shadow-md shadow-gray-200/50">
                        <FaRegClock />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-3">Fast Booking</h3>
                    <p className="text-gray-500">Secure your tickets instantly with our fast streamlined booking infrastructure built for speed.</p>
                </div>
                <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center text-center hover:-translate-y-1 transition-transform duration-300">
                    <div className="w-16 h-16 bg-gray-900 text-white rounded-2xl flex items-center justify-center text-2xl mb-6 shadow-md shadow-gray-200/50">
                        <FaRegStar />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-3">Top Rated</h3>
                    <p className="text-gray-500">Experience the best events, curated by our team of experts who know what you like.</p>
                </div>
                <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center text-center hover:-translate-y-1 transition-transform duration-300">
                    <div className="w-16 h-16 bg-gray-900 text-white rounded-2xl flex items-center justify-center text-2xl mb-6 shadow-md shadow-gray-200/50">
                        <FaShieldAlt />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-3">Secure Platform</h3>
                    <p className="text-gray-500">All transactions and registrations are bounded by cutting-edge security and 2FA OTP tech.</p>
                </div>
            </div >

            <div className="flex items-center justify-between mb-8 px-2 border-b border-gray-200 pb-4">
                <h2 className="text-3xl font-extrabold text-gray-900">
                    Upcoming Events
                </h2>
                <div>
                    {events.length} results found
                </div>
            </div>

            {loading ? (
                <div className="text-center py-20 text-xl font-semibold text-gray-600">
                    Loading events...
                </div>
            ) : events.length === 0 ? (
                <div className="text-center py-20 text-xl font-semibold text-gray-600">
                    No events found.</div>
            ) : (
                <div ref={eventsRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {events.map((event) => (
                        <div key={event._id} className="bg-white rounded-xl shadow-md
                         overflow-hidden hover:shadow-xl transition flex flex-col">
                            <div className="h-48 bg-gray-200 overflow-hidden relative">
                                {event.imageUrl ? (
                                    <img src={event.imageUrl} alt={event.title} className="w-full h-48 object-cover" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center bg-gray-200 text-gray-600 text-2xl font-bold">
                                        {event.category || 'Event'}
                                    </div>
                                )}
                                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-bold shadow-sm">
                                    {event.ticketPrice === 0 ? <span
                                        className="text-green-600">FREE</span> : <span
                                            className="text-gray-900">${event.ticketPrice}
                                    </span>}
                                </div>
                            </div>
                            <div className="p-6 flex-grow flex flex-col">
                                <div className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                                    {event.category}
                                </div>
                                <h2 className="text-xl font-bold text-gray-800 mb-3">{event.title}</h2>
                                <div className="flex flex-col gap-2 mb-4 text-gray-600 text-sm">
                                    <div className="flex items-center gap-2">
                                        <FaCalendarAlt className="text-gray-400" />
                                        <span>{new Date(event.date).toLocaleDateString
                                            (undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <FaMapMarkerAlt className="text-gray-400"/>
                                        <span>{event.location}</span>
                                    </div>
                                </div>
                                <div className="mt-auto">
                                    <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                                        <div className="bg-gray-700 h-2 rounded-full" style={{width: `${(event.availableSeats / event.totalSeats) *100}%`}}></div>
                                    </div>
                                    <p className="text-xs text-gray-500 mb-4">{event.availableSeats}of{event.totalSeats} seats remaining</p>
                                    <Link to={`/event/${event._id}`} className="block w-full text-center bg-gray-100 hover:bg-gray-200 text-gray-900 font-semibold py-2 rounded-lg transition">
                                    View Details</Link>
                                </div>
                            </div>

                        </div>
                    ))}
                </div>
            )}

            {/*Footer Section*/}
            <footer className="bg-gray-900 text-white py-2 mt-auto text-center">
                <div className="flex justify-center items-center gap-2 mb-4">
                    <FaTicketAlt className="text-white-800 text-2xl" /> 
                    <span className="text-xl font-bold text-white-900"> Eventora </span>
                </div>
                <div className="text-xs text-gray-400 font-medium uppercase tracking-wider">
                    {new Date().getFullYear()} Eventora platform. All rights reserved.
                </div>
            </footer>
        </div >
    )
}

export default Home;