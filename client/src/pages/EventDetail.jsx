import React, { useContext, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext';
import api from '../utils/axios';
import { FaMoneyBillWave, FaMapMarkerAlt, FaChair, FaCalendarAlt } from 'react-icons/fa';

const EventDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useContext(AuthContext);
    const [event, setEvent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [bookingLoading, setBookingLoading] = useState(false);
    const [otp, setOtp] = useState('');
    const [showOTP, setShowOTP] = useState(false);
    const [error, setError] = useState('');
    const [successMsg, setSuccessMsg] = useState('');

    useEffect(() => {
        const fetchEvent = async () => {
            try {
                const { data } = await api.get(`/events/${id}`)
                setEvent(data);
            } catch (err) {
                setError('Failed to load event details.');
            } finally {
                setLoading(false);
            }
        }
        fetchEvent();
    }, [id]);

    const handleBooking = async () => {
        if (!user) {
            navigate('/login');
            return;
        }
        setBookingLoading(true);
        setError('');
        setSuccessMsg('');

        try {
            if (!showOTP) {
                await api.post('/bookings/send-otp', { eventId: event._id, otp });
                setShowOTP(true);
                setSuccessMsg('OTP sent to your email. Please verify to confirm your booking.')
            } else {
                await api.post('/bookings', { eventId: event._id, otp });
                setSuccessMsg('Booking requested! Awaiting admin confirmation.');
                setShowOTP(false);
                //Update local seats count dynamically after booking
                setEvent({ ...event, availableSeats: event.availableSeats - 1 });
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Booking failed');
        } finally {
            setBookingLoading(false);
        }
    };

    if (loading) return <div className='text-center py-20 text-xl font-semibold'>Loading..</div>
    if (error && !event) return <div className='text-center py-20 text-xl text-red-500'>{error || 'Event not found'}</div>

    const isSoldOut = event.availableSeats <= 0;

    return (
        <div className='max-w-4xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden mt-8'>
            {event.imageUrl ? (
                <img src={event.imageUrl} alt={event.title} className='w-full h-80 object-cover'></img>
            ) : (
                <div className='w-full h-64 bg-gray-900 flex items-center justify-center text-white/50 text-6xl font-black uppercase tracking-widest'>
                    {event.category}
                </div>
            )}

            <div className='p-8 md:p-12'>
                <div className='flex flex-col md:flex-row justify-between items-start mb-8 gap-6'>
                    <div>
                        <div className='inline-block bg-gray-200 text-gray-800 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide mb-3'>
                            {event.category}
                        </div>
                        <h1 className='text-4xl font-extrabold text-gray-900 mb-4'>{event.title}</h1>
                        <p className='text-gray-600 text-lg leading-relaxed mb-6'>{event.description}</p>
                    </div>
                    <div className='bg-gray-50 p-6 rounded-xl border border-gray-100 min-w-[320px] md:w-[380px]'>
                        <h3 className='font-bold text-gray-900 text-lg mb-6'>Booking Details</h3>

                        <div className='space-y-4 mb-8'>
                            <div className='flex items-center gap-4 text-gray-600'>
                                <div className='w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-900 shrink-0'>
                                    <FaMoneyBillWave />
                                </div>
                                <div>
                                    <p className='text-sm font-semibold text-gray-400 uppercase'>Ticket Price</p>
                                    <p className='font-bold text-green-500'>{event.ticketPrice > 0 ? `₹${event.ticketPrice}` : 'Free'} </p>
                                </div>
                            </div>
                            <div className='flex items-center gap-4 text-gray-600'>
                                <div className='w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-900 shrink-0'>
                                    <FaChair />
                                </div>
                                <div>
                                    <p className='text-sm font-semibold text-gray-400 uppercase'>Availability</p>
                                    <p className='font-bold text-gray-800'>{event.availableSeats} / {event.totalSeats}</p>
                                </div>
                            </div>
                            <div className='flex items-center gap-4 text-gray-600'>
                                <div className='w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-900 shrink-0'>
                                    <FaCalendarAlt />
                                </div>
                                <div>
                                    <p className='text-sm font-semibold text-gray-400 uppercase'>Date</p>
                                    <p className='font-bold text-gray-800'>{new Date(event.date).toLocaleDateString("en-IN")}</p>
                                </div>
                            </div>
                            <div className='flex items-center gap-4 text-gray-600'>
                                <div className='w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-900 shrink-0'>
                                    <FaMapMarkerAlt />
                                </div>
                                <div>
                                    <p className='text-sm font-semibold text-gray-400 uppercase'>Location</p>
                                    <p className='font-bold text-gray-800'>{event.location}</p>
                                </div>
                            </div>
                        </div>

                        {(showOTP && (
                        <div className='mb-4'>
                            <label className='block text-sm font-semibold text-gray-700 mb-2'>
                                Enter OTP to Confirm
                            </label>
                            <input
                                type="text"
                                required
                                placeholder='6-digit code'
                                className='w-full px-4 py-3 rounded-lg border border-gray-200 focus:ring-gray-700 transition shadow-sm font-bold tracking-widest text-center text-lg'
                                value={otp}
                                onChange={(e) => setOtp(e.target.value)}
                                maxLength="6">
                            </input>
                        </div>
                        ))}

                        <button onClick={handleBooking}
                            disabled={isSoldOut || bookingLoading}
                            className='w-full bg-gray-900 hover:bg-black text-white font-bold py-3.5 rounded-xl transition disabled:bg-gray-400'>
                            {isSoldOut ? 'Sold Out' : bookingLoading ? 'Processing...' : 'Confirm Registration'}
                        </button>
                        {error && <p className='text-red-500 text-sm mt-3 text-center'>{error}</p>}
                        {successMsg && <p className='text-green-600 text-sm mt-4 text-center font-medium p-2 rounded'>{successMsg}</p>}
                    </div>
                </div>
            </div>
        </div>
    )
};

export default EventDetail
